import { useEffect, useState, useSyncExternalStore } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { saveCloseNotice } from "@/lib/predict-close-notices.functions";
import { closeNoticeTitle, type CloseNoticeInput } from "@/lib/predict-close-notices";
import { ShieldCheck } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useBovedaSession, type BovedaSession } from "@/hooks/use-boveda-session";
import { useT } from "@/lib/i18n";
import { notify } from "@/lib/notify";
import type { PredictPosition } from "@/lib/predict";
import { executePredict, preparePredictSell } from "@/lib/predict.functions";
import { annotateRecord } from "@/lib/predict-history";
import { buildSwap, JUPUSD_MINT, quoteSwap, readTokenBalance } from "@/lib/wallet-actions";
import { GUARD, guardConfirms, guardDecision, guardEligible, guardLevels, guardTrailFloor, guardRound, readGuard, subscribeGuard, writeGuard, type GuardAction, type GuardState } from "@/lib/predict-guard";

const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toB64 = (b: Uint8Array) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join(""));
const usd = (micro: bigint) => (Number(micro) / 1e6).toFixed(2);
const OFF: GuardState = { on: false, plays: {} };

/** Round length in seconds from the title ("1:15PM-1:30PM ET" → 900). */
function titleSeconds(title: string): number | null {
  const m = /(\d{1,2})(?::(\d{2}))?(AM|PM)-(\d{1,2})(?::(\d{2}))?(AM|PM)/i.exec(title);
  if (!m) return null;
  const min = (h: string, mm: string | undefined, ap: string) => ((Number(h) % 12) + (ap.toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(mm ?? 0);
  let d = min(m[4]!, m[5], m[6]!) - min(m[1]!, m[2], m[3]!); if (d <= 0) d += 1440;
  return d * 60;
}

const canGuard = (s: BovedaSession) => s.authenticated && !!s.walletAddress && !s.externalWallet && !!s.signOnly && guardEligible(s.security?.email);
function useGuard(wallet: string | null) { return useSyncExternalStore(subscribeGuard, () => readGuard(wallet), () => OFF); }

// One close at a time per play, across every screen that lists it.
const working = new Set<string>();

async function autoClose(session: BovedaSession, wallet: string, p: PredictPosition, action: GuardAction, floor: bigint | null, onSent: (notice: CloseNoticeInput) => void): Promise<bigint | null> {
  const r = await preparePredictSell({ data: { wallet, position: p.pubkey } });
  if (!r.success) throw new Error(r.error);
  const est = r.estimateMicro ? BigInt(r.estimateMicro) : null;
  if (!guardConfirms(action, BigInt(p.costMicro), est, floor) || est === null) return null;
  const before = await readTokenBalance(wallet, JUPUSD_MINT).catch(() => 0n);
  const signed = await session.signOnly!(fromB64(r.transaction));
  const x = await executePredict({ data: { wallet, signed: toB64(signed), context: r.context } });
  if (!x.success) throw new Error(x.error);
  if (action === "trail" || action === "stop") onSent({ wallet, position: p.pubkey, signature: x.signature, reason: action, title: p.title, costMicro: p.costMicro, estimateMicro: est.toString() });
  annotateRecord(wallet, p.pubkey, { soldMicro: est.toString(), sellSig: x.signature });
  // Same free step as a manual close: pass only what this sale paid to available dollars.
  try {
    let got = 0n;
    for (let i = 0; i < 4 && got <= 0n; i++) { await new Promise((res) => setTimeout(res, 2000)); got = (await readTokenBalance(wallet, JUPUSD_MINT)) - before; }
    if (got > 0n) await session.signAndSend(await buildSwap(wallet, await quoteSwap("JupUSD", "USDC", got, { feeUsdc: 0n })));
  } catch { /* Billetera converts the remainder on its next visit */ }
  return est;
}

/** Private test: watches the wallet's open 5/15-minute plays while a screen listing them is open and closes them by rule. */
export function usePredictGuard(session: BovedaSession, open: readonly PredictPosition[], refresh: () => Promise<void>) {
  const t = useT();
  const wallet = session.walletAddress;
  const allowed = canGuard(session);
  const state = useGuard(allowed ? wallet : null);
  const client = useQueryClient();
  const save = useServerFn(saveCloseNotice);
  const { mutate } = useMutation({ mutationFn: (vars: { data: CloseNoticeInput }) => save(vars), retry: 4, retryDelay: 3000, onSuccess: (_r, vars) => {
    writeGuard(vars.data.wallet, (s) => s.plays[vars.data.position] ? { ...s, plays: { ...s.plays, [vars.data.position]: { ...s.plays[vars.data.position]!, noticeSaved: true } } } : s);
    void client.invalidateQueries({ queryKey: ["predict-close-notices"] });
  } });
  const pendingKey = Object.values(state.plays).filter((p) => p.closeNotice && !p.noticeSaved).map((p) => p.closeNotice!.signature).join("|");
  useEffect(() => {
    if (!allowed || !wallet) return;
    for (const p of Object.values(state.plays)) if (p.closeNotice && !p.noticeSaved) mutate({ data: p.closeNotice });
  // Retries are managed by the mutation, not the 3-second trading tick.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed, wallet, pendingKey, mutate]);
  const active = allowed && state.on && open.length > 0;
  const [tick, setTick] = useState(0);
  const seen = open.map((p) => `${p.pubkey}:${p.valueMicro}:${p.status}`).join("|");
  useEffect(() => { if (!active) return; const id = setInterval(() => setTick((n) => n + 1), 3000); return () => clearInterval(id); }, [active]);
  useEffect(() => {
    if (!active || !wallet) return;
    const now = Date.now();
    for (const p of open) {
      const seconds = titleSeconds(p.title);
      if (p.status !== "open" || !guardRound(seconds) || !/^\d+$/.test(p.costMicro)) continue;
      const play = readGuard(wallet).plays[p.pubkey];
      if (!play) { writeGuard(wallet, (s) => ({ ...s, plays: { ...s.plays, [p.pubkey]: { armedAt: now, shielded: false } } })); continue; }
      if (play.done || working.has(p.pubkey) || (play.lockUntil ?? 0) > now || (play.attempts ?? 0) >= GUARD.maxAttempts) continue;
      const cost = BigInt(p.costMicro);
      const d = guardDecision({ cost, value: p.valueMicro && /^\d+$/.test(p.valueMicro) ? BigInt(p.valueMicro) : null, shielded: play.shielded, peak: play.peakMicro && /^\d+$/.test(play.peakMicro) ? BigInt(play.peakMicro) : 0n, armedAt: play.armedAt, now, closeTime: p.closeTime, seconds });
      const patch = (v: Partial<typeof play>) => writeGuard(wallet, (s) => s.plays[p.pubkey] ? { ...s, plays: { ...s.plays, [p.pubkey]: { ...s.plays[p.pubkey]!, ...v } } } : s);
      if (d.shielded !== play.shielded || d.peak.toString() !== play.peakMicro) patch({ shielded: d.shielded, peakMicro: d.peak.toString() });
      if (!d.action) continue;
      const action = d.action;
      working.add(p.pubkey);
      // The lock is stored before any request so a second tab or screen cannot send the same close.
      patch({ lockUntil: now + 45_000 });
      void autoClose(session, wallet, p, action, d.floor, (notice) => {
        patch({ done: action, soldMicro: notice.estimateMicro, closeNotice: notice });
        notify(action === "stop" ? "info" : "success", t(closeNoticeTitle(notice.reason)), t("Recibes aprox. ${v}", { v: usd(BigInt(notice.estimateMicro)) }));
      }).then((sold) => {
        if (sold === null) { patch({ lockUntil: Date.now() + GUARD.retryMs }); return; }
        patch({ done: action, soldMicro: sold.toString() });
        setTimeout(() => void refresh(), 3000);
      }).catch(() => {
        const attempts = (readGuard(wallet).plays[p.pubkey]?.attempts ?? 0) + 1;
        patch({ attempts, lockUntil: Date.now() + GUARD.retryMs });
        if (attempts >= GUARD.maxAttempts) notify("info", t("No se pudo cerrar la jugada automáticamente"), t("Sigue abierta. Puedes cerrarla tú desde su tarjeta."));
      }).finally(() => { working.delete(p.pubkey); });
    }
  // The reported value of each play and the 3-second tick drive the check.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, wallet, tick, seen]);
}

/** Switch and dollar levels on an open play's card; renders nothing outside the test accounts or other round lengths. */
export function PredictGuardRow({ p }: { p: PredictPosition }) {
  if (p.status !== "open") return null;
  return <PredictGuardControl costMicro={p.costMicro} seconds={titleSeconds(p.title)} position={p.pubkey} />;
}

/** The same opt-in before entry and on an open play; it never submits a buy. */
export function PredictGuardControl({ costMicro, seconds, position, disabled = false }: { costMicro: string; seconds: number | null; position?: string; disabled?: boolean }) {
  const t = useT();
  const session = useBovedaSession();
  const wallet = session.walletAddress;
  const allowed = canGuard(session);
  const state = useGuard(allowed ? wallet : null);
  if (!allowed || !wallet || !guardRound(seconds) || !/^\d+$/.test(costMicro) || BigInt(costMicro) <= 0n) return null;
  const l = guardLevels(BigInt(costMicro));
  const play = position ? state.plays[position] : undefined;
  const floor = guardTrailFloor(BigInt(costMicro), play?.peakMicro && /^\d+$/.test(play.peakMicro) ? BigInt(play.peakMicro) : 0n);
  const Cell = ({ k, v, tone }: { k: string; v: string; tone: string }) => <div><p className="text-[10px] uppercase tracking-wide text-muted-foreground">{k}</p><p className={`font-display text-sm font-semibold tabular-nums ${tone}`}>${v}</p></div>;
  return <div className="mt-3 rounded-xl border border-border bg-background/40 p-3">
    <label className="flex items-center justify-between gap-3">
      <span className="flex min-w-0 items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} className="shrink-0 text-primary" aria-hidden />{t("Protección equilibrada")}<span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t("En prueba")}</span></span>
      <Switch checked={state.on} disabled={disabled} onCheckedChange={(on) => writeGuard(wallet, (s) => ({ ...s, on }))} aria-label={t("Protección equilibrada")} />
    </label>
    {state.on && <>
      <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
        <Cell k={t("Protege desde")} v={usd(l.shield)} tone="text-success" />
        <div><p className="text-[10px] uppercase tracking-wide text-muted-foreground">{t("Ganancia retenida")}</p><p className="font-display text-sm font-semibold">60%</p></div>
        <Cell k={t("Límite")} v={usd(floor ?? l.stop)} tone={floor !== null ? "text-foreground" : "text-destructive"} />
      </div>
      <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{play?.done ? t("Cerrada automáticamente por ≈ ${v}.", { v: usd(BigInt(play.soldMicro ?? "0")) }) : t("Desde +20%, protege el 60% de tu mayor ganancia, sin meta fija. Límite de pérdida: −35%. Solo con esta pantalla abierta; se pausa en los últimos 30 s de 5 min y 2 min de 15 min. Si la oferta cae por debajo del límite, puede seguir abierta; no garantiza el precio final.")}</p>
    </>}
  </div>;
}
