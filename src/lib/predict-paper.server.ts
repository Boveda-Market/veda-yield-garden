import { paperEligible } from "./predict-paper";
import type { PaperPlay } from "./predict-paper";
import { paperSavePlay, type PaperSaveInput } from "./predict-paper-save";
import { PAPER_AUTO, paperAutoBudget, paperAutoWindowNet } from "./predict-paper-auto";
import { paperStats, paperStatsGroups, type PaperStatRow, type PaperStats, type PaperStatsGroup } from "./predict-paper-stats";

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
    // Only the server's own plays carry the strategy profile that opened them; it scopes the pretend budget.
    profile: auto && typeof play.profile === "string" && /^[a-z0-9-]{1,40}$/.test(play.profile) ? play.profile : null,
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
  if (d.play.window === "4h" || d.play.id.startsWith("auto:") || !(await writePaperRow(privyUserId, d.wallet, d.play as PaperPlay, d.final, false))) throw new Error("No se pudo guardar la prueba.");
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
  /** Pretend wallet since the last budget reset: finished plays, their estimated venue costs and what is left. */
  budget: {
    budgetMicro: string; balanceMicro: string; feesMicro: string; pnlMicro: string; plays: number; paused: boolean;
    /** Result after estimated venue costs since the budget reset, in total and per round length. */
    netMicro: string; windows: { window: string; plays: number; netMicro: string }[];
    /** Every time the pretend budget was started or restarted, to compare what was put in against the result. */
    fundings: { times: number; totalMicro: string; lastAt: number | null; lastMicro: string | null };
    /** Yield and risk of the same plays the budget counts, after estimated venue costs: all together and per round length and profile. */
    stats?: { total: PaperStats; groups: PaperStatsGroup[] };
  };
  plays: { id: string; asset: string; window: string; side: "up" | "down"; entryPrice: number; costMicro: string; valueMicro: string; state: "open" | "take" | "stop" | "ended" | "trail"; at: number; openedAt: number; closedAt: number | null; roundCloseAt: number; profile?: string | null; peakMicro?: string; floorMicro?: string | null; events?: PaperPlay["events"] }[];
};

type Db = Awaited<ReturnType<typeof own>>;
const STAT_PAGE = 1000, STAT_MAX = 20_000;
/** Every play the pretend budget counts since its last reset, read in pages so a long test is never cut short. */
async function readPaperStatRows(db: Db, privyUserId: string, since: string): Promise<PaperStatRow[]> {
  const rows: PaperStatRow[] = [];
  while (rows.length < STAT_MAX) {
    const { data, error, count } = await db.from("predict_paper_plays").select("round_window, profile, cost_micro, final_micro, outcome, closed_at", { count: "exact" })
      .eq("privy_user_id", privyUserId).eq("auto", true).not("profile", "is", null).gt("opened_at", since)
      .order("closed_at", { ascending: true }).order("play_id", { ascending: true }).range(rows.length, rows.length + STAT_PAGE - 1);
    if (error) throw new Error("No se pudo leer el modo automático.");
    for (const r of data ?? []) rows.push({ window: r.round_window, profile: r.profile ?? "", costMicro: Number(r.cost_micro), finalMicro: Number(r.final_micro), sold: r.outcome !== "ended", closedAt: new Date(r.closed_at).getTime() });
    if (!data?.length || rows.length >= (count ?? 0)) break;
  }
  return rows;
}

/** The automatic test's switch, its accumulated result since the last reset and its latest pretend plays. */
export async function readPaperAuto(privyUserId: string, wallet: string): Promise<PaperAutoState> {
  const db = await own(privyUserId, wallet);
  const { data: row, error } = await db.from("predict_paper_auto").select("enabled, open_plays, total_reset_at, budget_micro, budget_reset_at, budget_alerted_at").eq("privy_user_id", privyUserId).maybeSingle();
  if (error) throw new Error("No se pudo leer el modo automático.");
  const since = row?.total_reset_at ?? new Date(0).toISOString();
  const budgetSince = row?.budget_reset_at ?? new Date().toISOString();
  const [sum, spent, byWindow, funded, statRows] = await Promise.all([
    db.rpc("predict_paper_auto_summary", { p_user: privyUserId, p_since: since }),
    db.rpc("predict_paper_auto_budget", { p_user: privyUserId, p_since: budgetSince }),
    db.rpc("predict_paper_auto_budget_windows", { p_user: privyUserId, p_since: budgetSince }),
    db.rpc("predict_paper_budget_fundings_summary", { p_user: privyUserId }),
    readPaperStatRows(db, privyUserId, budgetSince),
  ]);
  if (sum.error || spent.error || byWindow.error || funded.error) throw new Error("No se pudo leer el modo automático.");
  const total = sum.data?.[0];
  const tracked = (Array.isArray(row?.open_plays) ? (row.open_plays as unknown as PaperPlay[]) : []).filter((p) => p && typeof p.id === "string" && !p.done);
  const plays: PaperAutoState["plays"] = [
    ...tracked.map((p) => ({ id: p.id, asset: p.asset, window: p.window, side: p.side, entryPrice: p.entryPrice, costMicro: String(p.costMicro), valueMicro: String(p.lastMicro), state: "open" as const, at: p.armedAt, openedAt: p.armedAt, closedAt: null, roundCloseAt: p.closeTime * 1000, peakMicro: p.peakMicro, floorMicro: p.shielded ? p.loggedFloorMicro : null, events: p.events, profile: p.profile ?? null })).reverse(),
  ];
  const budgetMicro = row ? BigInt(Math.trunc(Number(row.budget_micro))) : PAPER_AUTO.budgetMicro;
  const totals = { plays: Number(spent.data?.[0]?.plays ?? 0), sales: Number(spent.data?.[0]?.sales ?? 0), pnlMicro: BigInt(Math.trunc(Number(spent.data?.[0]?.pnl_micro ?? 0))) };
  const b = paperAutoBudget(budgetMicro, totals, tracked.filter((p) => p.profile).length);
  const windows = paperAutoWindowNet((byWindow.data ?? []).map((r) => ({ window: r.round_window, plays: Number(r.plays), sales: Number(r.sales), pnlMicro: BigInt(Math.trunc(Number(r.pnl_micro))) })));
  const f = funded.data?.[0];
  const fundings = { times: Number(f?.times ?? 0), totalMicro: String(BigInt(Math.trunc(Number(f?.total_micro ?? 0)))), lastAt: f?.last_at ? new Date(f.last_at).getTime() : null, lastMicro: f?.last_micro == null ? null : String(BigInt(Math.trunc(Number(f.last_micro)))) };
  const budget = {
    budgetMicro: budgetMicro.toString(), balanceMicro: b.balanceMicro.toString(), feesMicro: b.feesMicro.toString(), pnlMicro: totals.pnlMicro.toString(), plays: totals.plays, paused: !!row?.budget_alerted_at || b.exhausted,
    netMicro: (totals.pnlMicro - b.feesMicro).toString(), windows: windows.map((w) => ({ window: w.window, plays: w.plays, netMicro: w.netMicro.toString() })), fundings,
    stats: { total: paperStats(statRows), groups: paperStatsGroups(statRows) },
  };
  return { enabled: !!row?.enabled, closes: Number(total?.plays ?? 0), pnlMicro: String(total?.pnl_micro ?? 0), budget, plays };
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

/** Sets the pretend budget and starts it over: later plays count from here, and a paused automatic test resumes. The database records each start as one funding. */
export async function setOwnPaperBudget(privyUserId: string, wallet: string, budgetMicro: bigint) {
  if (budgetMicro < PAPER_AUTO.minBudgetMicro || budgetMicro > PAPER_AUTO.maxBudgetMicro) throw new Error("El presupuesto no es válido.");
  const db = await own(privyUserId, wallet);
  const at = new Date().toISOString();
  const { error } = await db.from("predict_paper_auto").upsert({ privy_user_id: privyUserId, wallet, budget_micro: Number(budgetMicro), budget_reset_at: at, budget_alerted_at: null, updated_at: at }, { onConflict: "privy_user_id" });
  if (error) throw new Error("No se pudo reiniciar el presupuesto.");
  return { success: true };
}

export type PaperHistoryCursor = { at: string; id: string };
/** Keyset pagination: every undismissed result remains reachable, not just the latest six. */
export async function readOwnPaperHistory(privyUserId: string, wallet: string, cursor: PaperHistoryCursor | null, window: "5m" | "15m" | "4h" | null = null) {
  const db = await own(privyUserId, wallet);
  let q = db.from("predict_paper_plays").select("play_id, asset, round_window, side, entry_price, cost_micro, final_micro, outcome, opened_at, closed_at, round_close_at, peak_micro, events, profile", { count: "exact" }).eq("privy_user_id", privyUserId).eq("wallet", wallet).eq("auto", true).is("dismissed_at", null).order("opened_at", { ascending: false }).order("play_id", { ascending: false }).limit(20);
  if (window) q = q.eq("round_window", window);
  if (cursor) q = q.or(`opened_at.lt.${cursor.at},and(opened_at.eq.${cursor.at},play_id.lt.${cursor.id})`);
  const { data, error, count } = await q;
  if (error) throw new Error("No se pudo leer el desglose.");
  const plays: PaperAutoState["plays"] = (data ?? []).map((r) => {
    const events = Array.isArray(r.events) ? r.events as unknown as PaperPlay["events"] : [];
    return { id: r.play_id, asset: r.asset, window: r.round_window, side: r.side as "up" | "down", entryPrice: Number(r.entry_price), costMicro: String(r.cost_micro), valueMicro: String(r.final_micro), state: r.outcome as PaperAutoState["plays"][number]["state"], at: new Date(r.closed_at).getTime(), openedAt: new Date(r.opened_at).getTime(), closedAt: new Date(r.closed_at).getTime(), roundCloseAt: new Date(r.round_close_at).getTime(), peakMicro: String(r.peak_micro), floorMicro: [...events].reverse().find((e) => ["shield", "raise"].includes(e.kind))?.floorMicro ?? null, events, profile: r.profile };
  });
  const last = data?.at(-1);
  return { plays, count: count ?? 0, next: last ? { at: last.opened_at, id: last.play_id } : null };
}

/** Dismiss only a recorded result belonging to this verified account; never stop a running play. */
export async function dismissOwnPaperCard(privyUserId: string, wallet: string, id: string) {
  const db = await own(privyUserId, wallet);
  const { data, error } = await db.from("predict_paper_plays").update({ dismissed_at: new Date().toISOString() }).eq("privy_user_id", privyUserId).eq("wallet", wallet).eq("play_id", id).eq("auto", true).select("play_id");
  if (error || !data?.length) throw new Error("No se pudo cerrar la tarjeta. Inténtalo de nuevo.");
  return { success: true };
}

/** One account-scoped update covers every page and duration; analysis and running plays are untouched. */
export async function dismissAllOwnPaperCards(privyUserId: string, wallet: string) {
  const db = await own(privyUserId, wallet);
  const at = new Date().toISOString();
  const { error } = await db.from("predict_paper_plays").update({ dismissed_at: at })
    .eq("privy_user_id", privyUserId).eq("wallet", wallet).eq("auto", true)
    .is("dismissed_at", null).lte("closed_at", at);
  if (error) throw new Error("No se pudieron limpiar las tarjetas. Inténtalo de nuevo.");
  return { success: true };
}
