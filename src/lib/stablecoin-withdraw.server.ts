import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { supabaseAdmin as db } from "@/integrations/supabase/client.server";
import { PYUSD_PAIR, compatibleAddress, destinationName, hasProviderDeposit, providerAmountAllowed, quoteFresh, unitDollars, withdrawalAmounts, withdrawalOutcome, type PyusdDestination } from "./stablecoin-withdraw";
import { tgCard, tgRow, NO_ACTION_LINE } from "./telegram-format";

const API = "https://sideshift.ai/api/v2";
function credentials() {
  const affiliateId = process.env["SIDESHIFT_ACCOUNT_ID"], secret = process.env["SIDESHIFT_SECRET"];
  if (!affiliateId || !secret) throw new Error("Este retiro no está disponible ahora.");
  return { affiliateId, secret };
}
async function request(path: string, body?: unknown) {
  credentials();
  const ip = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
  const r = await fetch(`${API}${path}`, { method: body ? "POST" : "GET", headers: { "content-type": "application/json", ...(ip ? { "x-user-ip": ip } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error("El proveedor no pudo preparar el retiro. Comprueba su disponibilidad en tu región e inténtalo más tarde.");
  return r.json() as Promise<unknown>;
}
const amount = z.string().regex(/^\d+(\.\d+)?$/);
const quoteSchema = z.object({ id: z.string().uuid(), depositAmount: amount, settleAmount: amount, expiresAt: z.string() });
const shiftSchema = z.object({ id: z.string(), depositCoin: z.string(), depositNetwork: z.string(), settleCoin: z.string(), settleNetwork: z.string(), depositAddress: z.string(), settleAddress: z.string(), refundAddress: z.string(), depositAmount: amount, settleAmount: amount, expiresAt: z.string(), status: z.string().optional() });

export async function quotePyusd(user: string, wallet: string, destination: PyusdDestination, gross: string) {
  const amounts = withdrawalAmounts(gross), net = unitDollars(amounts.net);
  const pair = z.object({ min: amount, max: amount }).parse(await request("/pair/usdc-solana/pyusd-solana"));
  if (!providerAmountAllowed(net, pair.min, pair.max)) throw new Error("La cantidad no alcanza el mínimo del proveedor o supera su límite. Prueba otra cantidad.");
  const q = quoteSchema.parse(await request("/quotes", { ...PYUSD_PAIR, depositAmount: net, affiliateId: credentials().affiliateId }));
  if (Number(q.depositAmount) !== Number(net) || Number(q.settleAmount) <= 0 || !quoteFresh(q.expiresAt, Date.now())) throw new Error("La cotización no es válida. Inténtalo de nuevo.");
  const { error } = await db.from("stablecoin_withdrawals").insert({ quote_id: q.id, privy_user_id: user, wallet, destination, deposit_amount: q.depositAmount, settle_amount: q.settleAmount, expires_at: q.expiresAt });
  if (error) throw new Error("No se pudo guardar la cotización. No se ha movido dinero.");
  return { quoteId: q.id, depositAmount: q.depositAmount, settleAmount: q.settleAmount, expiresAt: q.expiresAt, fee: unitDollars(amounts.fee), gross };
}
export async function createPyusd(user: string, quoteId: string, address: string) {
  if (!compatibleAddress(address)) throw new Error("Esa dirección no es compatible. Copia la indicada en la guía.");
  const { data: q } = await db.from("stablecoin_withdrawals").select("*").eq("quote_id", quoteId).eq("privy_user_id", user).single();
  if (!q || q.status !== "quoted" || !quoteFresh(q.expires_at, Date.now())) throw new Error("La cotización venció. Revisa una nueva antes de confirmar.");
  const { assertTradingWallet } = await import("./trade-guard.server");
  await assertTradingWallet(user, q.wallet);
  const { data: claimed } = await db.from("stablecoin_withdrawals").update({ status: "creating" }).eq("quote_id", quoteId).eq("status", "quoted").select("quote_id");
  if (!claimed?.length) throw new Error("El retiro ya se está preparando.");
  const s = shiftSchema.parse(await request("/shifts/fixed", { quoteId, settleAddress: address, refundAddress: q.wallet, affiliateId: credentials().affiliateId }));
  if (s.depositCoin.toLowerCase() !== "usdc" || s.depositNetwork !== "solana" || s.settleCoin.toLowerCase() !== "pyusd" || s.settleNetwork !== "solana" || s.settleAddress !== address || s.refundAddress !== q.wallet || !compatibleAddress(s.depositAddress) || Number(s.depositAmount) !== Number(q.deposit_amount) || Number(s.settleAmount) !== Number(q.settle_amount) || !quoteFresh(s.expiresAt, Date.now())) throw new Error("La orden no coincide con lo revisado. No se ha movido dinero.");
  const { error } = await db.from("stablecoin_withdrawals").update({ shift_id: s.id, deposit_address: s.depositAddress, status: "waiting", expires_at: s.expiresAt }).eq("quote_id", quoteId).eq("privy_user_id", user);
  if (error) throw new Error("No se pudo activar el seguimiento. No se ha movido dinero.");
  return { shiftId: s.id, depositAddress: s.depositAddress, depositAmount: s.depositAmount, settleAmount: s.settleAmount, expiresAt: s.expiresAt, wallet: q.wallet };
}
export async function readPyusd(shiftId: string) {
  const s = shiftSchema.extend({ status: z.string() }).parse(await request(`/shifts/${encodeURIComponent(shiftId)}`));
  if (s.id !== shiftId || s.depositCoin.toLowerCase() !== "usdc" || s.depositNetwork !== "solana" || s.settleCoin.toLowerCase() !== "pyusd" || s.settleNetwork !== "solana") throw new Error("La orden no coincide.");
  return s;
}

/** Shared by foreground polling and the existing cron. A timed lease allows retries if Telegram is unavailable. */
export async function followPyusd(shiftId: string, user?: string) {
  let query = db.from("stablecoin_withdrawals").select("*").eq("shift_id", shiftId);
  if (user) query = query.eq("privy_user_id", user);
  const { data: row } = await query.single();
  if (!row) throw new Error("No se encontró este retiro en tu cuenta.");
  const s = await readPyusd(shiftId);
  if (s.depositAddress !== row.deposit_address || s.refundAddress !== row.wallet || Number(s.depositAmount) !== Number(row.deposit_amount) || Number(s.settleAmount) !== Number(row.settle_amount)) throw new Error("La orden no coincide.");
  await db.from("stablecoin_withdrawals").update({ status: s.status, updated_at: new Date().toISOString() }).eq("quote_id", row.quote_id);
  const outcome = withdrawalOutcome(s.status);
  const final = !!outcome;
  if ((!final && (!hasProviderDeposit(s.status) || row.started_notified)) || (final && row.completed_notified)) return { status: s.status };
  const now = new Date().toISOString();
  const flag = final ? "completed_notified" : "started_notified";
  const { data: claim } = await db.from("stablecoin_withdrawals").update({ notification_lock_until: new Date(Date.now() + 300_000).toISOString() }).eq("quote_id", row.quote_id).eq(flag, false).or(`notification_lock_until.is.null,notification_lock_until.lt.${now}`).select("quote_id");
  if (!claim?.length) return { status: s.status };
  try {
    const name = destinationName(row.destination as PyusdDestination);
    const text = outcome === "refunded" ? tgCard("↩️", `Retiro a ${name} devuelto`, ["El proveedor confirmó la devolución de tus dólares a tu billetera.", NO_ACTION_LINE]) : tgCard(final ? "✅" : "🏧", final ? `PYUSD enviados a ${name}` : `Retiro a ${name} en camino`, [tgRow("💵", "Cantidad", `${row.settle_amount} PYUSD`), final ? `${name} puede necesitar tiempo adicional para acreditar el saldo. Comprueba la recepción en su app.` : "El proveedor recibió tus dólares. Puedes cerrar Bóveda Market; te avisaremos aquí cuando complete el envío.", NO_ACTION_LINE]);
    const { userAlert } = await import("./telegram.server");
    const ok = await userAlert(row.privy_user_id, text, "withdraw");
    if (ok) await db.from("stablecoin_withdrawals").update(final ? { completed_notified: true } : { started_notified: true }).eq("quote_id", row.quote_id);
  } finally { await db.from("stablecoin_withdrawals").update({ notification_lock_until: null }).eq("quote_id", row.quote_id); }
  return { status: s.status };
}