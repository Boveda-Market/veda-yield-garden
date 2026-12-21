import { z } from "zod";
import { supabaseAdmin as db } from "@/integrations/supabase/client.server";
import { OPERATOR_PRIVY_IDS } from "@/lib/operators";
import { USDC_MINT } from "@/lib/solana-data";
import { unitDollars } from "@/lib/stablecoin-withdraw";
import { MONEYGRAM_DEVNET_RPC, MONEYGRAM_DEVNET_USDC, moneygramAllowed, moneygramCashout, moneygramNotice, moneygramPayable, moneygramWidgetUrl, usdcUnits, type MoneygramFlow, type MoneygramSign } from "@/lib/moneygram";
import { tgCard, tgRow, NO_ACTION_LINE } from "@/lib/telegram-format";

type Row = { id: string; privy_user_id: string; wallet: string; flow: string; sandbox: boolean; gross_units: number; net_units: number; ramps_id: string | null; mgi_id: string | null; status: string; prepared_at: string | null; signature: string | null; notified: string | null; updated_at: string };
const UNAVAILABLE = "El efectivo con MoneyGram no está disponible ahora.";
const PREPARE_LOCK_MS = 120_000;

/** The secret key stays on the server; its prefix decides test (playground, devnet) or live (mainnet). */
function config() {
  const key = process.env["MONEYGRAM_SECRET_KEY"];
  if (!key) return null;
  if (key.startsWith("ramps_sk_sbox_")) return { key, sandbox: true, base: "https://playground.xramps.moneygram.com/api" };
  if (key.startsWith("ramps_sk_prod_")) return { key, sandbox: false, base: "https://xramps.moneygram.com/api" };
  return null;
}
function access(user: string) {
  const c = config();
  return c && moneygramAllowed(c.sandbox, OPERATOR_PRIVY_IDS.includes(user)) ? c : null;
}
async function api(c: NonNullable<ReturnType<typeof config>>, path: string, body?: unknown): Promise<unknown> {
  let r: Response;
  try { r = await fetch(`${c.base}${path}`, { method: body ? "POST" : "GET", headers: { "content-type": "application/json", "x-api-key": c.key }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(8_000) }); }
  catch { throw new Error(UNAVAILABLE); }
  if (!r.ok) { console.error(`MoneyGram ${path.split("?")[0]?.replace(/[0-9a-f-]{16,}/gi, ":id")} failed [${r.status}]`); throw new Error(UNAVAILABLE); }
  return r.json();
}
const sessionSchema = z.object({ sessionToken: z.string().min(20).max(4000), sessionId: z.string().min(4).max(100), widgetUrl: z.string().url() });
const statusSchema = z.object({ status: z.string().min(1).max(60), depositAddress: z.string().optional(), walletAddress: z.string().optional(), sendAmount: z.union([z.string(), z.number()]).optional(), depositSubmitted: z.boolean().optional() }).passthrough();
async function readStatus(c: NonNullable<ReturnType<typeof config>>, rampsId: string) {
  const json = await api(c, `/v1/transactions/${encodeURIComponent(rampsId)}/status?sync=true`) as { transaction?: unknown; data?: unknown } | null;
  return statusSchema.parse(json?.transaction ?? json?.data ?? json);
}
async function ownRow(user: string, id: string) {
  const { data } = await db.from("moneygram_transactions").select("*").eq("id", id).eq("privy_user_id", user).maybeSingle();
  if (!data) throw new Error("No se encontró esta operación en tu cuenta.");
  return data as Row;
}

export async function moneygramAccess(user: string, wallet: string) {
  const c = access(user);
  if (!c) return { available: false, sandbox: false, last: null };
  const { data } = await db.from("moneygram_transactions").select("id, flow, status").eq("privy_user_id", user).eq("wallet", wallet).eq("sandbox", c.sandbox).not("ramps_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return { available: true, sandbox: c.sandbox, last: data ? { id: data.id, flow: data.flow as MoneygramFlow, status: data.status } : null };
}

/** A fresh one-hour session per opening, always bound to the caller's own verified wallet. */
export async function startMoneygram(user: string, input: { wallet: string; flow: MoneygramFlow; amount?: string | undefined; view?: string | undefined }) {
  const c = access(user);
  if (!c) throw new Error(UNAVAILABLE);
  let row: Row | null = null, amounts: ReturnType<typeof moneygramCashout> = null;
  if (input.view) {
    row = await ownRow(user, input.view);
    if (!row.ramps_id || row.wallet !== input.wallet || row.sandbox !== c.sandbox) throw new Error("No se encontró esta operación en tu cuenta.");
    const { data: claimed } = await db.from("moneygram_transactions").update({ updated_at: new Date().toISOString() }).eq("id", row.id).lt("updated_at", new Date(Date.now() - 5_000).toISOString()).select("id");
    if (!claimed?.length) throw new Error("Espera unos segundos e inténtalo de nuevo.");
  } else {
    if (input.flow === "cash-out") { amounts = moneygramCashout(input.amount ?? "", c.sandbox); if (!amounts) throw new Error("Usa una cantidad de $10 o más y hasta $5,000."); }
    const { count } = await db.from("moneygram_transactions").select("id", { count: "exact", head: true }).eq("privy_user_id", user).gt("created_at", new Date(Date.now() - 3_600_000).toISOString());
    if ((count ?? 0) >= 15) throw new Error("Abriste MoneyGram muchas veces seguidas. Inténtalo más tarde.");
  }
  const session = sessionSchema.parse(await api(c, "/v1/sessions", { walletAddress: input.wallet, chain: "solana" }));
  const widgetUrl = moneygramWidgetUrl(session.widgetUrl, input.view ? "view" : input.flow === "cash-in" ? "on-ramp" : "off-ramp");
  if (!widgetUrl) throw new Error(UNAVAILABLE);
  if (!row) {
    const { data, error } = await db.from("moneygram_transactions").insert({ privy_user_id: user, wallet: input.wallet, flow: input.flow, sandbox: c.sandbox, session_id: session.sessionId, gross_units: Number(amounts?.gross ?? 0n), net_units: Number(amounts?.net ?? 0n) }).select("*").single();
    if (error || !data) throw new Error("No se pudo iniciar la operación. No se ha movido dinero.");
    row = data as Row;
  }
  return { id: row.id, flow: row.flow as MoneygramFlow, sessionToken: session.sessionToken, widgetUrl, sandbox: c.sandbox, net: row.flow === "cash-out" ? unitDollars(BigInt(row.net_units)) : null, view: input.view ? row.ramps_id : null };
}

/** MoneyGram's ids are stored once, as soon as its window validates the operation, so notices and reopening can find it. */
export async function recordMoneygramCreated(user: string, id: string, rampsId: string, mgiId: string | null) {
  const row = await ownRow(user, id);
  if (row.ramps_id) { if (row.ramps_id !== rampsId) throw new Error("La operación no coincide."); return { ok: true }; }
  const { error } = await db.from("moneygram_transactions").update({ ramps_id: rampsId, mgi_id: mgiId, status: "created", updated_at: new Date().toISOString() }).eq("id", id).eq("privy_user_id", user).is("ramps_id", null);
  if (error) throw new Error("La operación no coincide.");
  return { ok: true };
}

/** Returns signable bytes only after MoneyGram itself confirms the deposit account, the amount and that it still awaits dollars. */
export async function prepareMoneygramCashout(user: string, id: string, sign: MoneygramSign) {
  const c = access(user);
  if (!c) throw new Error(UNAVAILABLE);
  const row = await ownRow(user, id);
  const amount = usdcUnits(sign.amount);
  if (row.flow !== "cash-out" || row.sandbox !== c.sandbox || !row.ramps_id || row.signature || row.net_units <= 0) throw new Error("Esta operación ya no se puede pagar. Abre una nueva.");
  if (sign.requiredNetwork !== (c.sandbox ? "testnet" : "mainnet") || sign.tokenAddress !== (c.sandbox ? MONEYGRAM_DEVNET_USDC : USDC_MINT) || amount === null || amount !== BigInt(row.net_units)) throw new Error("La cantidad o la moneda no coinciden con lo que revisaste. No se ha movido dinero.");
  const status = await readStatus(c, row.ramps_id);
  const reported = status.sendAmount === undefined ? null : usdcUnits(String(status.sendAmount));
  if (!moneygramPayable(status.status) || status.depositSubmitted || status.depositAddress !== sign.to || (status.walletAddress !== undefined && status.walletAddress !== row.wallet) || (status.sendAmount !== undefined && reported !== amount)) throw new Error("MoneyGram no confirmó este envío. No se ha movido dinero.");
  const { assertTradingWallet } = await import("./trade-guard.server");
  await assertTradingWallet(user, row.wallet);
  // One live set of bytes per operation: a second request waits until the first can no longer land.
  const now = new Date();
  const { data: claimed } = await db.from("moneygram_transactions").update({ prepared_at: now.toISOString(), status: status.status, updated_at: now.toISOString() }).eq("id", id).is("signature", null).or(`prepared_at.is.null,prepared_at.lt.${new Date(now.getTime() - PREPARE_LOCK_MS).toISOString()}`).select("id");
  if (!claimed?.length) throw new Error("Ya preparamos este envío. Espera dos minutos antes de intentarlo otra vez.");
  try {
    const { prepareMoneygramTransfer } = await import("./moneygram-transfer.server");
    let connection;
    if (c.sandbox) { const { Connection } = await import("@solana/web3.js"); connection = new Connection(MONEYGRAM_DEVNET_RPC, "confirmed"); }
    else { const key = process.env["HELIUS_API_KEY"]; if (!key) throw new Error("rpc"); const { heliusConnection } = await import("./helius.server"); connection = heliusConnection(key); }
    const fee = BigInt(row.gross_units) - BigInt(row.net_units);
    const transaction = await prepareMoneygramTransfer(connection, { owner: row.wallet, to: sign.to, mint: sign.tokenAddress, amount, fee, sandbox: c.sandbox });
    return { transaction: Array.from(transaction), fee: fee.toString() };
  } catch {
    await db.from("moneygram_transactions").update({ prepared_at: null }).eq("id", id).is("signature", null);
    throw new Error("No se pudo verificar el envío. Comprueba tu saldo y la reserva de operaciones. No se ha movido dinero.");
  }
}

export async function recordMoneygramSignature(user: string, id: string, signature: string) {
  await ownRow(user, id);
  await db.from("moneygram_transactions").update({ signature, updated_at: new Date().toISOString() }).eq("id", id).eq("privy_user_id", user).is("signature", null);
  return { ok: true };
}

const NOTICE: Record<NonNullable<ReturnType<typeof moneygramNotice>>, { icon: string; title: string; line: string; kind: "withdraw" | "deposit" }> = {
  cash_ready: { icon: "💵", title: "Tu efectivo está listo en MoneyGram", line: "Abre Bóveda Market → Retirar → MoneyGram para ver tu número de referencia. Lleva una identificación con foto a la tienda.", kind: "withdraw" },
  cash_collected: { icon: "✅", title: "Efectivo recogido en MoneyGram", line: NO_ACTION_LINE, kind: "withdraw" },
  refunded: { icon: "↩️", title: "Retiro en efectivo devuelto", line: "MoneyGram devolvió tus dólares a tu billetera.", kind: "withdraw" },
  failed: { icon: "⚠️", title: "MoneyGram no completó la operación", line: "Abre Bóveda Market para ver el estado en la ventana de MoneyGram.", kind: "withdraw" },
  cash_received: { icon: "🏪", title: "MoneyGram recibió tu efectivo", line: "Tus dólares están en camino a tu billetera.", kind: "deposit" },
  dollars_arrived: { icon: "✅", title: "Tu depósito en efectivo llegó", line: "Tus dólares ya están disponibles en Billetera.", kind: "deposit" },
};

/** A verified notice only says "look now": the state acted on is re-read from MoneyGram, and each outcome alerts once. */
export async function followMoneygram(mgiId: string, sandbox: boolean) {
  const c = config();
  if (!c || c.sandbox !== sandbox) return { found: false };
  const { data } = await db.from("moneygram_transactions").select("*").eq("mgi_id", mgiId).eq("sandbox", sandbox).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const row = data as Row | null;
  if (!row?.ramps_id) return { found: false };
  const status = await readStatus(c, row.ramps_id);
  await db.from("moneygram_transactions").update({ status: status.status, updated_at: new Date().toISOString() }).eq("id", row.id);
  const notice = moneygramNotice(row.flow as MoneygramFlow, status.status);
  if (!notice || row.notified === notice) return { found: true };
  const { data: claimed } = await db.from("moneygram_transactions").update({ notified: notice }).eq("id", row.id).or(`notified.is.null,notified.neq.${notice}`).select("id");
  if (!claimed?.length) return { found: true };
  const n = NOTICE[notice], units = row.flow === "cash-out" ? row.net_units : 0;
  const { userAlert } = await import("./telegram.server");
  await userAlert(row.privy_user_id, tgCard(n.icon, n.title, [units > 0 && tgRow("💵", "Enviado a MoneyGram", `$${(units / 1e6).toFixed(2)}`), n.line]), n.kind);
  return { found: true };
}
