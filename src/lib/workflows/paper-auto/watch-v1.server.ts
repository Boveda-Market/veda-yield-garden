import { PAPER_AUTO, paperAutoTick } from "@/lib/predict-paper-auto-v1";
import type { PaperPlay } from "@/lib/predict-paper";

const WATCH_MS = 55_000, GIVE_UP_MS = 3_600_000;
type Account = { id: string; wallet: string; enabled: boolean; plays: PaperPlay[]; dirty: boolean };
const isPlay = (p: unknown): p is PaperPlay => !!p && typeof p === "object" && typeof (p as PaperPlay).id === "string" && Array.isArray((p as PaperPlay).events);

/**
 * Watches the real rounds for about a minute for every account with the automatic test on (or with a test still
 * open), reading the odds every 10 s. Pretend plays only: it never quotes, signs, sends or reads a balance.
 */
export async function watchPaperAuto(): Promise<{ accounts: number; opened: number; closed: number }> {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { listRounds } = await import("@/lib/predict.server");
  const { writePaperRow } = await import("@/lib/predict-paper.server");
  const { data, error } = await db.from("predict_paper_auto").select("privy_user_id, wallet, enabled, open_plays").order("privy_user_id").limit(5);
  if (error) throw new Error("Paper test settings unavailable");
  const accounts: Account[] = (data ?? []).map((r) => ({ id: r.privy_user_id, wallet: r.wallet, enabled: r.enabled, plays: Array.isArray(r.open_plays) ? (r.open_plays as unknown[]).filter(isPlay) : [], dirty: false }))
    .filter((a) => a.enabled || a.plays.length > 0);
  let opened = 0, closed = 0;
  if (!accounts.length) return { accounts: 0, opened, closed };
  const store = async (a: Account) => {
    // Only the tracked plays are written: the switch and the reset date belong to the account's own requests.
    const { error: e } = await db.from("predict_paper_auto").update({ open_plays: JSON.parse(JSON.stringify(a.plays)), updated_at: new Date().toISOString() }).eq("privy_user_id", a.id);
    if (!e) a.dirty = false;
  };
  const start = Date.now();
  for (;;) {
    const rounds = await listRounds().catch(() => null);
    const now = Date.now();
    for (const a of accounts) {
      const before = a.plays.length;
      const tick = paperAutoTick(a.plays, rounds, now, a.enabled);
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
    }
    if (Date.now() - start >= WATCH_MS) break;
    await new Promise((r) => setTimeout(r, PAPER_AUTO.pollMs));
  }
  for (const a of accounts) if (a.dirty) await store(a);
  return { accounts: accounts.length, opened, closed };
}
