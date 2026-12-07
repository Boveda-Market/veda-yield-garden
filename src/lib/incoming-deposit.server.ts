import { getRequestHeader } from "@tanstack/react-start/server";
import { PublicKey } from "@solana/web3.js";
import { z } from "zod";
import { supabaseAdmin as db } from "@/integrations/supabase/client.server";
import { heliusConnection } from "./helius.server";
import { USDC_MINT } from "./solana-data";
import { INCOMING_PAIR, incomingCredit, isPyusdSource, type IncomingSource } from "./incoming-deposit";
import { providerAmountAllowed, quoteFresh } from "./stablecoin-withdraw";
import { solanaAddressSchema } from "./solana-data";
import { sideshiftAuth } from "./sideshift-auth.server";
import { tgCard } from "./telegram-format";

const decimal = z.string().regex(/^\d+(\.\d+)?$/);
const quoteSchema = z.object({ id: z.string().uuid(), depositAmount: decimal, settleAmount: decimal, expiresAt: z.string() });
const shiftSchema = z.object({ id: z.string(), depositCoin: z.string(), depositNetwork: z.string(), settleCoin: z.string(), settleNetwork: z.string(), depositAddress: solanaAddressSchema, settleAddress: solanaAddressSchema, refundAddress: solanaAddressSchema, depositAmount: decimal, settleAmount: decimal, expiresAt: z.string(), status: z.string(), settleHash: z.string().nullable().optional() });
// Open-amount (variable) orders: amounts exist only after the provider sees the deposit.
const variableShiftSchema = shiftSchema.extend({ depositAmount: decimal.nullable().optional(), settleAmount: decimal.nullable().optional(), depositMin: decimal.optional(), depositMax: decimal.optional() });
const pairMatches = (s: { depositCoin: string; depositNetwork: string; settleCoin: string; settleNetwork: string; settleAddress: string; refundAddress: string }, wallet: string) => s.depositCoin.toLowerCase() === "pyusd" && s.depositNetwork === "solana" && s.settleCoin.toLowerCase() === "usdc" && s.settleNetwork === "solana" && s.settleAddress === wallet && s.refundAddress === wallet;
function affiliate() { const id = process.env["SIDESHIFT_ACCOUNT_ID"]; if (!id || !process.env["SIDESHIFT_SECRET"]) throw new Error("La recepción no está disponible ahora."); return id; }
async function call(path: string, body?: unknown) {
  affiliate();
  const ip = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
  const method = body ? "POST" : "GET", serialized = body ? JSON.stringify(body) : "";
  const auth = sideshiftAuth(process.env["SIDESHIFT_SECRET"] ?? "", method, `/api/v2${path}`, serialized);
  const r = await fetch(`https://sideshift.ai/api/v2${path}`, { method, headers: { "content-type": "application/json", ...auth, ...(ip ? { "x-user-ip": ip } : {}) }, ...(body ? { body: serialized } : {}), signal: AbortSignal.timeout(15_000) });
  if (!r.ok) { console.error("incoming provider", r.status); throw new Error("El proveedor no pudo preparar la recepción. Comprueba la disponibilidad en tu región."); }
  return r.json() as Promise<unknown>;
}
function connection() { const key = process.env["HELIUS_API_KEY"]; if (!key) throw new Error("No se pudo comprobar la recepción."); return heliusConnection(key); }
async function dollars(wallet: string) {
  const r = await connection().getParsedTokenAccountsByOwner(new PublicKey(wallet), { mint: new PublicKey(USDC_MINT) }, "finalized");
  let total = 0n;
  for (const a of r.value) {
    const info = z.object({ mint: z.literal(USDC_MINT), owner: z.literal(wallet), tokenAmount: z.object({ amount: z.string().regex(/^\d+$/), decimals: z.literal(6) }) }).parse(a.account.data.parsed.info);
    total += BigInt(info.tokenAmount.amount);
  }
  return total;
}
export async function quoteIncoming(source: IncomingSource, amount: string) {
  if (!isPyusdSource(source)) throw new Error("Esta recepción no necesita conversión.");
  const p = z.object({ min: decimal, max: decimal }).parse(await call("/pair/pyusd-solana/usdc-solana"));
  if (!providerAmountAllowed(amount, p.min, p.max)) throw new Error("La cantidad no alcanza el mínimo del proveedor o supera su límite. Prueba otra cantidad.");
  const q = quoteSchema.parse(await call("/quotes", { ...INCOMING_PAIR, depositAmount: amount, affiliateId: affiliate() }));
  if (Number(q.depositAmount) !== Number(amount) || Number(q.settleAmount) <= 0 || !quoteFresh(q.expiresAt, Date.now())) throw new Error("La cotización no es válida. Inténtalo de nuevo.");
  return q;
}
export async function activeIncoming(user: string, wallet: string, source: IncomingSource) {
  const { data, error } = await db.from("incoming_deposits").select("*").eq("privy_user_id", user).eq("wallet", wallet).eq("source", source).eq("closed", false).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error("No se pudo comprobar la recepción.");
  return data;
}
export async function activeIncomingList(user: string, wallet: string) {
  const { data, error } = await db.from("incoming_deposits").select("*").eq("privy_user_id", user).eq("wallet", wallet).eq("closed", false).order("created_at", { ascending: false }).limit(8);
  if (error) throw new Error("No se pudo comprobar la recepción.");
  return data;
}
// Discard only the app's unsent intent, never claim to revoke a provider address or transfer.
export async function cancelIncoming(id: string, user: string) {
  const row = await followIncoming(id, user);
  if (row.credited || (row.mode === "pyusd" && !row.closed && row.status !== "waiting" && !(row.status === "creating" && !row.shift_id && !row.deposit_address))) throw new Error("La transferencia ya está en proceso o no se pudo confirmar que siga sin envío. Sigue su estado; no repitas el envío.");
  if (row.closed) return { cancelled: true };
  const { data, error } = await db.from("incoming_deposits").update({ closed: true, updated_at: new Date().toISOString() }).eq("id", id).eq("privy_user_id", user).eq("closed", false).eq("credited", false).eq("status", row.status).select("id").maybeSingle();
  if (error || !data) throw new Error("No se pudo descartar la cotización. Comprueba el estado antes de intentarlo de nuevo.");
  return { cancelled: true };
}
export async function beginIncoming(user: string, wallet: string, source: IncomingSource, amount?: string) {
  const existing = await activeIncoming(user, wallet, source);
  if (existing) return followIncoming(existing.id, user);
  const mode = isPyusdSource(source) ? "pyusd" : "direct";
  const q = mode === "pyusd" && amount ? await quoteIncoming(source, amount) : null;
  const baseline = mode === "direct" ? await dollars(wallet) : null;
  const { data: row, error } = await db.from("incoming_deposits").insert({ privy_user_id: user, wallet, source, mode, quote_id: q?.id ?? null, deposit_amount: q?.depositAmount ?? null, settle_amount: q?.settleAmount ?? null, baseline_micro: baseline?.toString() ?? null, deposit_address: mode === "direct" ? wallet : null, status: mode === "direct" ? "waiting" : "creating", expires_at: q?.expiresAt ?? new Date(Date.now() + 30 * 60_000).toISOString() }).select("*").single();
  if (error || !row) { const current = await activeIncoming(user, wallet, source); if (current) return followIncoming(current.id, user); throw new Error("No se pudo guardar la recepción. No envíes dinero todavía."); }
  if (mode === "direct") return { ...row, deposit_min: null };
  if (!q) {
    // Open amount: the person types any amount inside PayPal/Venmo; the provider enforces its own min/max.
    // A draft that never received an address cannot be paid, so discard it on failure instead of blocking the method.
    const discard = () => db.from("incoming_deposits").update({ closed: true, status: "failed", updated_at: new Date().toISOString() }).eq("id", row.id).eq("status", "creating").is("deposit_address", null);
    let raw: unknown;
    try { raw = await call("/shifts/variable", { ...INCOMING_PAIR, settleAddress: wallet, refundAddress: wallet, affiliateId: affiliate() }); } catch (e) { await discard(); throw e; }
    const parsed = variableShiftSchema.safeParse(raw);
    if (!parsed.success) { await discard(); throw new Error("El proveedor no pudo preparar la recepción. No envíes dinero todavía."); }
    const v = parsed.data;
    if (!pairMatches(v, wallet) || !quoteFresh(v.expiresAt, Date.now())) { await discard(); throw new Error("La orden no coincide. No envíes dinero."); }
    const { data: saved, error: saveError } = await db.from("incoming_deposits").update({ shift_id: v.id, deposit_address: v.depositAddress, status: v.status, expires_at: v.expiresAt }).eq("id", row.id).select("*").single();
    if (saveError || !saved) throw new Error("No se pudo guardar la recepción. No envíes dinero todavía.");
    return { ...saved, deposit_min: v.depositMin ?? null };
  }
  // No retry after an ambiguous create: the durable creating row prevents duplicate orders.
  const s = shiftSchema.parse(await call("/shifts/fixed", { quoteId: q.id, settleAddress: wallet, refundAddress: wallet, affiliateId: affiliate() }));
  if (s.depositCoin.toLowerCase() !== "pyusd" || s.depositNetwork !== "solana" || s.settleCoin.toLowerCase() !== "usdc" || s.settleNetwork !== "solana" || s.settleAddress !== wallet || s.refundAddress !== wallet || Number(s.depositAmount) !== Number(q.depositAmount) || Number(s.settleAmount) !== Number(q.settleAmount) || !quoteFresh(s.expiresAt, Date.now())) throw new Error("La orden no coincide. No envíes dinero.");
  const { data: saved, error: saveError } = await db.from("incoming_deposits").update({ shift_id: s.id, deposit_address: s.depositAddress, status: s.status, expires_at: s.expiresAt }).eq("id", row.id).select("*").single();
  if (saveError || !saved) throw new Error("No se pudo guardar la recepción. No envíes dinero todavía.");
  return { ...saved, deposit_min: null };
}
export async function followIncoming(id: string, user?: string) {
  let query = db.from("incoming_deposits").select("*").eq("id", id);
  if (user) query = query.eq("privy_user_id", user);
  const { data: row, error } = await query.single();
  if (error || !row) throw new Error("No se encontró esta recepción en tu cuenta.");
  if (row.credited && row.notified) return { ...row, deposit_min: null as string | null };
  let depositMin: string | null = null, depositAmount = row.deposit_amount, settleAmount = row.settle_amount;
  let status = row.status, credited = row.credited, received = row.received_micro, hash = row.settle_hash, closed = row.closed;
  if (!credited && row.mode === "direct" && !closed) {
    const balance = await dollars(row.wallet), base = BigInt(row.baseline_micro ?? "0");
    if (balance > base) { credited = true; received = (balance - base).toString(); status = "credited"; closed = true; }
    else if (Date.now() >= Date.parse(row.expires_at)) { closed = true; status = "expired"; }
  } else if (!credited && row.shift_id) {
    const fixed = row.quote_id != null;
    const s = (fixed ? shiftSchema : variableShiftSchema).parse(await call(`/shifts/${encodeURIComponent(row.shift_id)}`));
    if (s.id !== row.shift_id || s.depositAddress !== row.deposit_address || !pairMatches(s, row.wallet) || (fixed && (Number(s.depositAmount) !== Number(row.deposit_amount) || Number(s.settleAmount) !== Number(row.settle_amount)))) throw new Error("La orden no coincide. No envíes dinero.");
    if (!fixed) { depositMin = "depositMin" in s ? s.depositMin ?? null : null; depositAmount = s.depositAmount ?? null; settleAmount = s.settleAmount ?? null; }
    status = s.status; hash = s.settleHash ?? null;
    if (status === "settled" && hash && /^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(hash)) {
      const tx = await connection().getParsedTransaction(hash, { commitment: "finalized", maxSupportedTransactionVersion: 1 });
      if (tx?.meta && tx.meta.err === null) {
        const credit = incomingCredit(tx.meta.preTokenBalances ?? [], tx.meta.postTokenBalances ?? [], row.wallet, USDC_MINT, settleAmount ?? "0");
        if (credit) { credited = true; received = credit.toString(); closed = true; }
      }
    }
    if (status === "refunded" || status === "expired") closed = true;
  } else if (row.status === "creating" && Date.now() >= Date.parse(row.expires_at)) { closed = true; status = "expired"; }
  const { data: saved, error: updateError } = await db.from("incoming_deposits").update({ status, credited, received_micro: received, settle_hash: hash, closed, deposit_amount: depositAmount, settle_amount: settleAmount, updated_at: new Date().toISOString() }).eq("id", id).eq("credited", row.credited).eq("closed", row.closed).select("*").maybeSingle();
  if (updateError) throw new Error("No se pudo comprobar la recepción.");
  // Another poll may have finalized first: never overwrite credited/closed with a stale read.
  if (!saved) {
    const { data: current, error: readError } = await db.from("incoming_deposits").select("*").eq("id", id).single();
    if (readError || !current) throw new Error("No se pudo comprobar la recepción.");
    return { ...current, deposit_min: depositMin };
  }
  if (!saved.notified && (credited || status === "refunded")) {
    const now = new Date().toISOString();
    const { data: lock } = await db.from("incoming_deposits").update({ notification_lock_until: new Date(Date.now() + 300_000).toISOString() }).eq("id", id).eq("notified", false).or(`notification_lock_until.is.null,notification_lock_until.lt.${now}`).select("id");
    if (lock?.length) try {
      const { userAlert } = await import("./telegram.server");
      const text = credited ? tgCard("✅", "Tus dólares ya están disponibles", [`Billetera recibió $${(Number(received) / 1e6).toFixed(2)}. Puedes abrir tu bóveda en Bóveda Market.`, "https://bovedamarket.app/wallet"]) : tgCard("↩️", "Transferencia entrante devuelta", ["El proveedor confirmó una devolución en PYUSD a tu billetera personal. No son dólares disponibles todavía; consulta a Sofía antes de hacer otro movimiento."]);
      if (await userAlert(saved.privy_user_id, text, "deposit")) await db.from("incoming_deposits").update({ notified: true }).eq("id", id);
    } finally { await db.from("incoming_deposits").update({ notification_lock_until: null }).eq("id", id); }
  }
  return { ...saved, deposit_min: depositMin };
}
