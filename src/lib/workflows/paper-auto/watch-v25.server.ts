import { PAPER_AUTO, paperAutoBudget, paperAutoTick, type PaperBudgetTotals } from "@/lib/predict-paper-auto-v25";
import type { PaperPlay } from "@/lib/predict-paper";
import { observeRounds, type RoundLog, type RoundPoint } from "@/lib/predict-round-log";
import { observeBtcContext, type BtcContext } from "@/lib/predict-btc-context";
import { readBtcContext } from "@/lib/predict-btc-context.server";
import { readBtcFlow } from "@/lib/predict-btc-flow.server";
import type { BtcFlow } from "@/lib/predict-btc-flow";
import { readBtcVolume } from "@/lib/predict-btc-volume.server";
import type { BtcVolume } from "@/lib/predict-btc-volume";
import { paperLastThree, paperConsensus, type PriorPaperRound } from "@/lib/predict-paper-consensus";
import type { PredictSide } from "@/lib/predict";

const WATCH_MS = 55_000, GIVE_UP_MS = 3_600_000;
/** One run covers about 14 of the 15 minutes between starts, so it has ended before the next start (an open run skips it). */
const RUN_MS = 840_000, BLOCKS = 16;
type Account = { id: string; wallet: string; enabled: boolean; plays: PaperPlay[]; dirty: boolean; budgetMicro: bigint; resetAt: string; alerted: boolean; totals: PaperBudgetTotals | null };
const isPlay = (p: unknown): p is PaperPlay => !!p && typeof p === "object" && typeof (p as PaperPlay).id === "string" && Array.isArray((p as PaperPlay).events);
const usd = (micro: bigint) => `${micro < 0n ? "−" : ""}$${(Number(micro < 0n ? -micro : micro) / 1e6).toFixed(2)}`;

/**
 * Watches the real rounds for about a minute for every account with the automatic test on (or with a test still
 * open), reading the odds every 5 s. Pretend plays and a pretend budget only: it never quotes, signs, sends or
 * reads a balance. Entries stop when the pretend budget runs out, with one Telegram notice per budget.
 * While any account has the switch on, the odds path of every watched round is also stored for analysis (no play).
 * `until` is the run's deadline: a block watches for at most the time left, and past it makes a single pass.
 */
export async function watchPaperAuto(until: number): Promise<{ accounts: number; opened: number; closed: number; recording: boolean }> {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { listRounds } = await import("@/lib/predict.server");
  const { writePaperRow } = await import("@/lib/predict-paper.server");
  const { data, error } = await db.from("predict_paper_auto").select("privy_user_id, wallet, enabled, open_plays, budget_micro, budget_reset_at, budget_alerted_at").order("privy_user_id").limit(5);
  if (error) throw new Error("Paper test settings unavailable");
  const accounts: Account[] = (data ?? []).map((r) => ({
    id: r.privy_user_id, wallet: r.wallet, enabled: r.enabled, plays: Array.isArray(r.open_plays) ? (r.open_plays as unknown[]).filter(isPlay) : [], dirty: false,
    budgetMicro: BigInt(Math.trunc(Number(r.budget_micro))), resetAt: r.budget_reset_at, alerted: !!r.budget_alerted_at, totals: null,
  })).filter((a) => (a.enabled && !a.alerted) || a.plays.length > 0);
  let opened = 0, closed = 0;
  // Round behaviour is recorded while the switch is on, even with the budget used up or no play open.
  const recording = (data ?? []).some((r) => r.enabled);
  if (!accounts.length && !recording) return { accounts: 0, opened, closed, recording };
  const logs = new Map<string, RoundLog>();
  // Separate full entry evidence from this block's append-only samples. Read only the two current BTC rounds.
  const entryLogs = new Map<string, RoundLog>();
  const loaded = new Set<string>();
  const lastThree = new Map<string, PredictSide | null>();
  const loadEntryPaths = async (rounds: NonNullable<Awaited<ReturnType<typeof listRounds>>>) => {
    const current = rounds.filter((r) => r.asset === "BTC" && ["5m", "15m"].includes(r.window));
    const ids = current.filter((r) => !loaded.has(r.marketId)).map((r) => r.marketId).slice(0, 2);
    if (!ids.length) return;
    const { data: rows, error: readError } = await db.from("predict_round_logs").select("market_id, points").in("market_id", ids).limit(2);
    if (readError) return; // No invented crosses; new observations can still establish the required crossing.
    for (const id of ids) {
      loaded.add(id);
      const r = current.find((x) => x.marketId === id);
      const raw = rows?.find((x) => x.market_id === id)?.points;
      if (!r) continue;
      const points: RoundPoint[] = Array.isArray(raw) ? raw.slice(-2000).filter((p): p is RoundPoint =>
        Array.isArray(p) && p.length === 3 && p.every((n) => typeof n === "number" && Number.isFinite(n))) : [];
      points.sort((a, b) => a[0] - b[0]);
      entryLogs.set(id, { marketId: id, eventId: r.eventId, asset: r.asset, window: r.window, openTime: r.openTime, closeTime: r.closeTime, volume: r.volume, points });
    }
  };
  const contexts = new Map<string, BtcContext>();
  const reference = recording ? await readBtcContext() : null;
  // Read before entry; end-of-block flow must never justify an earlier play.
  const entryFlow = accounts.some((a) => a.enabled && !a.alerted) ? await readBtcFlow().catch(() => null) : null;
  // One 24h volume reference per block, best effort: a missing read only leaves this round without it.
  const volume: BtcVolume | null = recording ? await readBtcVolume() : null;
  let flow: BtcFlow | null = null;
  // Best effort: a failed write only loses this block's samples and never affects the plays.
  const flushLogs = async () => {
    for (const l of logs.values()) {
      const { error: logError } = await db.rpc("predict_round_log_append", {
        p_market: l.marketId, p_event: l.eventId, p_asset: l.asset, p_window: l.window,
        p_open: new Date(l.openTime * 1000).toISOString(), p_close: new Date(l.closeTime * 1000).toISOString(), p_volume: l.volume, p_points: l.points,
      }).then((result) => result, () => ({ error: true }));
      const context = contexts.get(l.marketId);
      if (!logError && context) await db.rpc("predict_round_btc_append", { p_market: l.marketId, p_context: [context] }).then(() => undefined, () => undefined);
      if (!logError && flow && flow.observedAt >= l.openTime && flow.observedAt < l.closeTime)
        await db.rpc("predict_round_flow_append", { p_market: l.marketId, p_flow: [flow] }).then(() => undefined, () => undefined);
      if (!logError && volume) await db.rpc("predict_round_btc_volume_append", { p_market: l.marketId, p_volume: volume }).then(() => undefined, () => undefined);
    }
  };
  const store = async (a: Account) => {
    // Only the tracked plays are written: the switch, the budget and the reset dates belong to the account's own requests.
    const { error: e } = await db.from("predict_paper_auto").update({ open_plays: JSON.parse(JSON.stringify(a.plays)), updated_at: new Date().toISOString() }).eq("privy_user_id", a.id);
    if (!e) a.dirty = false;
  };
  // Without a fresh total the budget is unknown, so nothing new is opened until it can be read again.
  const refresh = async (a: Account) => {
    const { data: rows, error: e } = await db.rpc("predict_paper_auto_budget", { p_user: a.id, p_since: a.resetAt });
    const t = rows?.[0];
    a.totals = e || !t ? null : { plays: Number(t.plays), sales: Number(t.sales), pnlMicro: BigInt(Math.trunc(Number(t.pnl_micro))) };
  };
  const budgetOf = (a: Account) => a.totals ? paperAutoBudget(a.budgetMicro, a.totals, a.plays.filter((p) => !p.done && p.profile).length) : null;
  const notifyExhausted = async (a: Account) => {
    const b = budgetOf(a);
    if (a.alerted || !a.totals || !b?.exhausted) return;
    // Claim the notice first, and only for the budget this run read: a reset in between must not be paused.
    const { data: claimed } = await db.from("predict_paper_auto").update({ budget_alerted_at: new Date().toISOString() }).eq("privy_user_id", a.id).eq("budget_reset_at", a.resetAt).is("budget_alerted_at", null).select("privy_user_id");
    a.alerted = true;
    if (!claimed?.length) return;
    const { userAlert, treasuryAlert } = await import("@/lib/telegram.server");
    const { tgCard, tgRow } = await import("@/lib/telegram-format");
    const html = tgCard("🧪", "Prueba sin dinero: presupuesto agotado", [
      tgRow("💵", "Presupuesto", usd(a.budgetMicro)), tgRow("🎯", "Jugadas", String(a.totals.plays)), tgRow("📈", "Resultado de las jugadas", usd(a.totals.pnlMicro)),
      tgRow("🧾", "Comisiones estimadas", usd(-b.feesMicro)), tgRow("👛", "Saldo simulado", usd(b.balanceMicro)), "",
      "El modo automático quedó en pausa. Reinicia el presupuesto en Doble o Nada para seguir probando.", "<i>Es una prueba: no se movió dinero real.</i>",
    ]);
    if (!(await userAlert(a.id, html, "predict"))) await treasuryAlert(html).catch(() => undefined);
  };
  for (const a of accounts) { await refresh(a); await notifyExhausted(a); }
  const watchMs = Math.min(WATCH_MS, until - Date.now());
  const start = Date.now();
  for (;;) {
    const rounds = await listRounds().catch(() => null);
    const now = Date.now();
    if (recording && rounds) {
      await loadEntryPaths(rounds);
      for (const r of rounds.filter((r) => r.asset === "BTC" && r.window === "15m")) {
        if (lastThree.has(r.marketId) || !accounts.some((a) => a.enabled && !a.alerted)) continue;
        const { data: prior, error: priorError } = await db.from("predict_round_logs").select("open_at, close_at, points")
          .eq("asset", "BTC").eq("round_window", "15m").lte("close_at", new Date(r.openTime * 1000).toISOString()).order("close_at", { ascending: false }).limit(3);
        const rows: PriorPaperRound[] = (prior ?? []).map((row) => ({ openTime: Date.parse(row.open_at) / 1000, closeTime: Date.parse(row.close_at) / 1000,
          points: Array.isArray(row.points) ? row.points.slice(-2000).filter((p): p is RoundPoint => Array.isArray(p) && p.length === 3 && p.every((n) => typeof n === "number" && Number.isFinite(n))) : [] }));
        lastThree.set(r.marketId, priorError ? null : paperLastThree(rows, r.openTime));
      }
      observeRounds(entryLogs, rounds.filter((r) => r.asset === "BTC" && ["5m", "15m"].includes(r.window)), now);
      observeRounds(logs, rounds, now);
      observeBtcContext(contexts, rounds, reference, now);
    }
    for (const a of accounts) {
      const before = a.plays.length;
      const tick = paperAutoTick(a.plays, rounds, now, a.enabled && !a.alerted, budgetOf(a)?.availableMicro ?? 0n, new Map([...entryLogs].map(([id, log]) => [id, log.points])),
        new Map((rounds ?? []).filter((r) => r.window === "15m").map((r) => [r.marketId, paperConsensus(lastThree.get(r.marketId) ?? null, reference, entryFlow, now)])));
      opened += Math.max(0, tick.plays.length - before);
      const drop = new Set<string>();
      for (const s of tick.saves) {
        const ok = await writePaperRow(a.id, a.wallet, s.play, s.final, true).catch(() => false);
        if (!s.final) { closed++; continue; }
        // A finished round leaves the tracked list once its full record is stored, or after an hour of failed tries.
        if (ok || now - s.play.closeTime * 1000 > GIVE_UP_MS) drop.add(s.play.id);
      }
      const plays = tick.plays.filter((p) => !drop.has(p.id));
      if (tick.changed || drop.size > 0 || plays.some((p, i) => p !== a.plays[i])) a.dirty = true;
      a.plays = plays;
      if (tick.changed || drop.size > 0) await store(a);
      if (tick.saves.length > 0 || !a.totals) { await refresh(a); await notifyExhausted(a); }
    }
    if (Date.now() - start >= watchMs) break;
    await new Promise((r) => setTimeout(r, PAPER_AUTO.pollMs));
  }
  for (const a of accounts) if (a.dirty) await store(a);
  // Capture after the trading loop so market-data pagination never delays a floor check.
  if (recording && logs.size > 0) flow = await readBtcFlow().catch(() => null);
  await flushLogs();
  return { accounts: accounts.length, opened, closed, recording };
}

/**
 * First block of a run: fixes the run's deadline and, when an account needs watching, the blocks that follow it.
 * With nobody to watch the run ends here.
 */
export async function startPaperAutoWatch(): Promise<{ accounts: number; until: number; blocks: { id: string }[] }> {
  const until = Date.now() + RUN_MS;
  const { accounts, recording } = await watchPaperAuto(until);
  return { accounts, until, blocks: accounts > 0 || recording ? Array.from({ length: BLOCKS - 1 }, (_, i) => ({ id: String(i + 2) })) : [] };
}
