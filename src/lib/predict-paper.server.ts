import { paperEligible } from "./predict-paper";
import type { PaperPlay } from "./predict-paper";
import { paperSavePlay, type PaperSaveInput } from "./predict-paper-save";

const APP_ID = "cmw6ftcf900ge0hl0jyw3rc75";
const allowed = new Map<string, number>();

/** Same allowlist as the card, re-checked against the account's verified email so no other account can write rows. */
async function assertPaperAccount(privyUserId: string): Promise<void> {
  const hit = allowed.get(privyUserId);
  if (hit && Date.now() - hit < 5 * 60_000) return;
  const secret = process.env["PRIVY_APP_SECRET"];
  if (!secret) throw new Error("No se pudo guardar la prueba.");
  const res = await fetch(`https://api.privy.io/v1/users/${encodeURIComponent(privyUserId)}`, {
    headers: { Authorization: `Basic ${btoa(`${APP_ID}:${secret}`)}`, "privy-app-id": APP_ID },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error("No se pudo guardar la prueba.");
  const body = (await res.json()) as { linked_accounts?: { type?: string; address?: string; email?: string }[] };
  const ok = (body.linked_accounts ?? []).some((a) => paperEligible(a.type === "email" ? a.address : a.type === "google_oauth" ? a.email : undefined));
  if (!ok) throw new Error("La prueba sin dinero no está disponible para esta cuenta.");
  allowed.set(privyUserId, Date.now());
}

/** Analysis record only: pretend amounts, never a balance, order or receipt. `auto` marks plays the server opened by itself. */
export async function writePaperRow(privyUserId: string, wallet: string, play: PaperPlay, final: boolean, auto: boolean): Promise<boolean> {
  const p = paperSavePlay(play);
  if (!p) return false;
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const row = {
    privy_user_id: privyUserId, play_id: p.id, wallet, asset: p.asset, round_window: p.window, seconds: p.seconds, side: p.side, round_id: p.roundId,
    opened_at: new Date(p.armedAt).toISOString(), round_close_at: new Date(p.closeTime * 1000).toISOString(), closed_at: new Date(p.done.at).toISOString(),
    outcome: p.done.kind, cost_micro: Number(p.costMicro), contracts_micro: Number(p.contractsMicro), entry_price: p.entryPrice,
    peak_micro: Number(p.peakMicro), final_micro: Number(p.done.valueMicro), shielded: p.shielded, round_complete: final, auto,
    events: p.events, price_path: p.path, updated_at: new Date().toISOString(),
  };
  // The first save never replaces a later, complete one: only the final save overwrites.
  const { error } = await db.from("predict_paper_plays").upsert(row, { onConflict: "privy_user_id,play_id", ignoreDuplicates: !final });
  return !error;
}

export async function saveOwnPaperPlay(privyUserId: string, d: PaperSaveInput) {
  await assertPaperAccount(privyUserId);
  const { assertReadableWallet } = await import("./trade-guard.server");
  await assertReadableWallet(privyUserId, d.wallet);
  // Ids starting with "auto:" belong to the server's own plays; the browser can never write or replace one.
  if (d.play.id.startsWith("auto:") || !(await writePaperRow(privyUserId, d.wallet, d.play as PaperPlay, d.final, false))) throw new Error("No se pudo guardar la prueba.");
  return { success: true };
}

async function own(privyUserId: string, wallet: string) {
  await assertPaperAccount(privyUserId);
  const { assertReadableWallet } = await import("./trade-guard.server");
  await assertReadableWallet(privyUserId, wallet);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export type PaperAutoState = {
  enabled: boolean; closes: number; pnlMicro: string;
  plays: { id: string; window: string; side: "up" | "down"; entryPrice: number; costMicro: string; valueMicro: string; state: "open" | "take" | "stop" | "ended" | "trail"; at: number }[];
};

/** The automatic test's switch, its accumulated result since the last reset and its latest pretend plays. */
export async function readPaperAuto(privyUserId: string, wallet: string): Promise<PaperAutoState> {
  const db = await own(privyUserId, wallet);
  const { data: row, error } = await db.from("predict_paper_auto").select("enabled, open_plays, total_reset_at").eq("privy_user_id", privyUserId).maybeSingle();
  if (error) throw new Error("No se pudo leer el modo automático.");
  const since = row?.total_reset_at ?? new Date(0).toISOString();
  const [sum, recent] = await Promise.all([
    db.rpc("predict_paper_auto_summary", { p_user: privyUserId, p_since: since }),
    db.from("predict_paper_plays").select("play_id, round_window, side, entry_price, cost_micro, final_micro, outcome, closed_at").eq("privy_user_id", privyUserId).eq("auto", true).order("opened_at", { ascending: false }).limit(6),
  ]);
  if (sum.error || recent.error) throw new Error("No se pudo leer el modo automático.");
  const total = sum.data?.[0];
  const tracked = (Array.isArray(row?.open_plays) ? (row.open_plays as unknown as PaperPlay[]) : []).filter((p) => p && typeof p.id === "string" && !p.done);
  const plays: PaperAutoState["plays"] = [
    ...tracked.map((p) => ({ id: p.id, window: p.window, side: p.side, entryPrice: p.entryPrice, costMicro: String(p.costMicro), valueMicro: String(p.lastMicro), state: "open" as const, at: p.armedAt })).reverse(),
    ...(recent.data ?? []).map((r) => ({ id: r.play_id, window: r.round_window, side: r.side as "up" | "down", entryPrice: Number(r.entry_price), costMicro: String(r.cost_micro), valueMicro: String(r.final_micro), state: r.outcome as PaperAutoState["plays"][number]["state"], at: new Date(r.closed_at).getTime() })),
  ].slice(0, 6);
  return { enabled: !!row?.enabled, closes: Number(total?.plays ?? 0), pnlMicro: String(total?.pnl_micro ?? 0), plays };
}

/** Turns the automatic test on or off. Tests already open keep being watched until their round ends. */
export async function setOwnPaperAuto(privyUserId: string, wallet: string, enabled: boolean) {
  const db = await own(privyUserId, wallet);
  const { error } = await db.from("predict_paper_auto").upsert({ privy_user_id: privyUserId, wallet, enabled, updated_at: new Date().toISOString() }, { onConflict: "privy_user_id" });
  if (error) throw new Error("No se pudo cambiar el modo automático.");
  return { success: true };
}

/** Restarts the automatic accumulated result at zero; saved plays stay for analysis. */
export async function resetOwnPaperAuto(privyUserId: string, wallet: string) {
  const db = await own(privyUserId, wallet);
  const at = new Date().toISOString();
  const { error } = await db.from("predict_paper_auto").upsert({ privy_user_id: privyUserId, wallet, total_reset_at: at, updated_at: at }, { onConflict: "privy_user_id" });
  if (error) throw new Error("No se pudo reiniciar el resultado.");
  return { success: true };
}
