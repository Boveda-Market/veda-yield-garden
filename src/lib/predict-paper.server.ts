import { paperEligible } from "./predict-paper";
import type { PaperSaveInput } from "./predict-paper-save";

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

/** Analysis record only: pretend amounts from the browser's test, never a balance, order or receipt. */
export async function saveOwnPaperPlay(privyUserId: string, d: PaperSaveInput) {
  await assertPaperAccount(privyUserId);
  const { assertReadableWallet } = await import("./trade-guard.server");
  await assertReadableWallet(privyUserId, d.wallet);
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const p = d.play;
  const row = {
    privy_user_id: privyUserId, play_id: p.id, wallet: d.wallet, asset: p.asset, round_window: p.window, seconds: p.seconds, side: p.side, round_id: p.roundId,
    opened_at: new Date(p.armedAt).toISOString(), round_close_at: new Date(p.closeTime * 1000).toISOString(), closed_at: new Date(p.done.at).toISOString(),
    outcome: p.done.kind, cost_micro: Number(p.costMicro), contracts_micro: Number(p.contractsMicro), entry_price: p.entryPrice,
    peak_micro: Number(p.peakMicro), final_micro: Number(p.done.valueMicro), shielded: p.shielded, round_complete: d.final,
    events: p.events, price_path: p.path, updated_at: new Date().toISOString(),
  };
  // The first save never replaces a later, complete one: only the final save overwrites.
  const { error } = await db.from("predict_paper_plays").upsert(row, { onConflict: "privy_user_id,play_id", ignoreDuplicates: !d.final });
  if (error) throw new Error("No se pudo guardar la prueba.");
  return { success: true };
}
