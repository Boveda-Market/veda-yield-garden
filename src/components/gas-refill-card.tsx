import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { balanceRefresh } from "@/lib/balance-refresh";
import { FundsKeptCard } from "@/components/funds-kept-card";
import { SignalErrorCard } from "@/components/signal-error";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { HotVaultCard } from "@/components/hot-vault-card";
import { DepositSimulation } from "@/components/deposit-simulation";
import { PoolDetails } from "@/components/pool-details";
import { VAULTS } from "@/lib/vaults";
import { BuyUsdc } from "@/components/buy-usdc";
import type { ResumeDeposit, ResumePlay } from "@/lib/resume-deposit";
import { notify } from "@/lib/notify";
import { CheckCircle2, Fuel, Loader2, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { prepareGasRefill } from "@/lib/gas-refill.functions";
import { activationShortfallMicro, gasIsLow, type RefillTarget } from "@/lib/gas-refill";
import { MIN_USDC_MICRO, decimalToUnits, unitsToDecimal } from "@/lib/onboarding";
import { getRealWallet } from "@/lib/solana.functions";

/** `force` shows the card even above the low mark, for screens whose operation needs more reserve (refilled up to `target`). */
type Props = { sol: bigint | undefined; usdc: bigint | undefined; onDone?: () => void; force?: boolean; target?: RefillTarget };

/** Warns when the network reserve runs low and refills it from USDC in one signature, even at zero. */
export function GasRefillCard({ sol, usdc, onDone, force, target }: Props) {
  const t = useT();
  const client = useQueryClient();
  const session = useBovedaSession();
  const prepare = useServerFn(prepareGasRefill);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // The price is quoted before the tap so the person sees the total they will pay; "error" turns the button into a retry.
  const [quote, setQuote] = useState<bigint | "error" | null>(null);
  const [quoteTry, setQuoteTry] = useState(0);
  const wallet = session.walletAddress;
  const quotable = !!wallet && sol !== undefined && usdc !== undefined && usdc > 0n && (gasIsLow(sol) || !!force);
  useEffect(() => {
    if (!quotable || !wallet) return;
    let live = true; setQuote(null);
    void prepare({ data: { wallet, quoteOnly: true, ...(target ? { target } : {}) } }).then((r) => { if (live) setQuote(r.success ? BigInt(r.chargeMicro) : "error"); }).catch(() => { if (live) setQuote("error"); });
    return () => { live = false; };
  }, [quotable, wallet, target, quoteTry]); // eslint-disable-line react-hooks/exhaustive-deps
  if (sol === undefined || usdc === undefined || (!gasIsLow(sol) && !force && !msg)) return null;
  // No dollars yet (new account): nothing to refill, so no reserve notice at all.
  if (usdc <= 0n && !force && !msg) return null;
  // New and existing wallets low on reserve get the same activation: vault-ready reserve at the refill price, one tap.
  const activation = !force && gasIsLow(sol) && usdc >= MIN_USDC_MICRO;
  async function refill() {
    if (!session.walletAddress) return;
    setBusy(true); setMsg(null);
    try {
      const r = await prepare({ data: { wallet: session.walletAddress, ...(target ? { target } : {}) } });
      if (!r.success) throw new Error(r.error); if (!r.transaction) throw new Error("No se pudo completar la recarga.");
      await session.signAndSend(Uint8Array.from(atob(r.transaction), (c) => c.charCodeAt(0)));
      balanceRefresh(client).refresh(session.walletAddress, true);
      notify("success", t("Reserva lista"), t("Ya puedes hacer movimientos"));
      setMsg({ ok: true, text: t("Listo: tu reserva para operaciones quedó activa (${usdc} de tus dólares). Ya puedes seguir usando tu cuenta con normalidad.", { usdc: unitsToDecimal(BigInt(r.chargeMicro), 6) }) });
      setTimeout(() => onDone?.(), 3000);
    } catch (e) { setMsg({ ok: false, text: e instanceof Error ? t(e.message) : t("No se pudo completar la recarga.") }); }
    finally { setBusy(false); }
  }
  const plain = <section aria-label={t("Reserva para costos de red")} className={`rounded-2xl border p-4 border-primary/20 bg-primary/5`}>
    <p className="flex items-center gap-2 font-semibold"><Fuel size={16} />{t("Activa tu reserva para movimientos")}</p>
    <p className="mt-1 text-sm text-foreground/85">{t("Apartamos una pequeña parte de tus dólares como reserva para que puedas hacer tus movimientos sin interrupciones.")}</p>
    {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-2 text-sm ${msg.ok ? "text-primary" : "text-muted-foreground"}`}>{msg.text}</p>}
    {!msg?.ok && (quote === "error" ? <Button className="mt-3 w-full" variant="outline" disabled={busy} onClick={() => setQuoteTry((n) => n + 1)}>{t("Reintentar")}</Button> : <Button className="mt-3 w-full" disabled={busy || usdc <= 0n || quote === null} onClick={() => void refill()}>{busy ? t("Preparando recarga…") : <>{t("Recargar reserva de operaciones")}{quote !== null && ` (~$${(Number(quote) / 1e6).toFixed(2)})`}</>}</Button>)}
    {quote === "error" && !msg && <p role="alert" className="mt-2 text-xs text-muted-foreground">{t("No pudimos cargar la cotización. Inténtalo de nuevo.")}</p>}
    {usdc <= 0n && <p className="mt-2 text-xs text-muted-foreground">{t("Necesitas tener dólares disponibles para recargar tu reserva.")}</p>}
  </section>;
  if (activation) return <ActivationFlow usdc={usdc} wallet={session.walletAddress} prepare={prepare} signAndSend={session.signAndSend} onDone={onDone} fallback={plain} />;
  return plain;
}

export const PENDING_DEPOSIT_KEY = "boveda:pending-deposit";
const money = (micro: bigint) => `$${(Number(micro) / 1e6).toFixed(2)}`;
export type ActivationStage = { kind: "short"; missingMicro: bigint } | { kind: "ready"; totalMicro: bigint | null; error?: string; refundable?: boolean; reopen?: "vault" | "account" } | { kind: "working" } | { kind: "done" };

/** First-time activation in one card: clean total → GTA6 wait → "Cuenta lista" that opens the GTA6 deposit. */
function ActivationFlow({ usdc, wallet, prepare, signAndSend, onDone, fallback }: { usdc: bigint; wallet: string | null | undefined; prepare: ReturnType<typeof useServerFn<typeof prepareGasRefill>>; signAndSend: (tx: Uint8Array) => Promise<string>; onDone?: (() => void) | undefined; fallback: ReactNode }) {
  const t = useT();
  const client = useQueryClient();
  const [sheet, setSheet] = useState(false);
  const [deposit, setDeposit] = useState(false);
  const [details, setDetails] = useState(false);
  const gta6 = VAULTS.find((v) => v.id === "gta6");
  const [total, setTotal] = useState<bigint | null>(null);
  // Accounts that already opened a vault before are not activated again: they get the plain reserve refill card.
  const [activated, setActivated] = useState(false);
  const [refundable, setRefundable] = useState(false);
  // Real need = live reserve price + $1 first deposit (never a flat $20).
  const missing = total === null ? 0n : activationShortfallMicro(usdc, total + 1_000_000n);
  const [stage, setStage] = useState<"ready" | "working" | "done">("ready");
  const [error, setError] = useState<string | undefined>();
  const [buy, setBuy] = useState(0);
    useEffect(() => {
    if (!wallet) return;
    void prepare({ data: { wallet, activation: true, quoteOnly: true } }).then((r) => { if (r.success) { setTotal(BigInt(r.chargeMicro)); setActivated(r.first === false); setRefundable(!!r.refundable); } }).catch(() => {});
  }, [wallet]); // eslint-disable-line react-hooks/exhaustive-deps
  async function activate() {
    if (!wallet) return;
    setError(undefined); setStage("working");
    try {
      const r = await prepare({ data: { wallet, activation: true } });
      if (!r.success) throw new Error(r.error);
      if (!r.transaction) throw new Error("No se pudo preparar la activación.");
      await signAndSend(Uint8Array.from(atob(r.transaction), (c) => c.charCodeAt(0)));
      balanceRefresh(client).refresh(wallet);
      setStage("done"); onDone?.();
    } catch (e) { setError(e instanceof Error ? t(e.message) : t("No se pudo completar la activación.")); setStage("ready"); }
  }
  const navigate = useNavigate();
  function openGta6() { void navigate({ to: "/app", hash: "open-btc" }); }
  const view: ActivationStage = stage === "done" ? { kind: "done" } : stage === "working" ? { kind: "working" } : missing > 0n ? { kind: "short", missingMicro: missing } : { kind: "ready", totalMicro: total, refundable, ...(error ? { error } : {}) };
  if (activated && stage === "ready") return <>{fallback}</>;
  return <>
    <ActivationCardView stage={view} onActivate={() => void activate()} onAddFunds={() => setBuy((n) => n + 1)} onOpenVault={openGta6} />
    {buy > 0 && <BuyUsdc auto={buy} needMicro={missing} className="mt-2" />}
    {gta6 && <Dialog open={sheet} onOpenChange={setSheet}><ActionSheetContent><DialogTitle className="mb-3 text-lg font-bold">{t("Tu primera bóveda")}</DialogTitle>
      <HotVaultCard vault={gta6} owned={null} ownedLink={null} hasPosition={false} depositDisabled={!wallet} onDeposit={() => { setSheet(false); setDeposit(true); }} onDetails={() => setDetails(true)} />
    </ActionSheetContent></Dialog>}
    {gta6 && deposit && <DepositSimulation vault={gta6} wallet={wallet ?? null} onClose={() => setDeposit(false)} />}
    {gta6 && details && <PoolDetails vault={gta6} onClose={() => setDetails(false)} />}
  </>;
}

/** Pure view of the activation card (also rendered in the admin preview). */
export function ActivationCardView({ stage, onActivate, onAddFunds, onOpenVault, continueMode, play = false }: { play?: boolean; continueMode?: boolean; stage: ActivationStage; onActivate?: (() => void) | undefined; onAddFunds?: (() => void) | undefined; onOpenVault?: (() => void) | undefined }) {
  const t = useT();
  if (stage.kind === "working") return <section aria-label={t("Preparando tu cuenta")} aria-live="polite" className="rounded-2xl border border-primary/40 bg-primary/10 p-5">
    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary"><Loader2 size={14} className="animate-spin motion-reduce:animate-none" />{t("Un momento")}</p>
    <h2 className="mt-2 font-display text-xl font-semibold">{t("Preparando tu cuenta…")}</h2>
    <p className="mt-1 text-sm leading-6 text-foreground/85">{t("Estamos dejando lista tu reserva de operaciones. Esto toma solo unos segundos…")}</p>
    <div className="wait-bar relative mt-4 h-2 overflow-hidden rounded-full bg-primary/30" />
  </section>;
  if (stage.kind === "done") return <section aria-label={t("Cuenta lista")} role="status" className="rounded-2xl border border-primary/40 bg-primary/10 p-5">
    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary"><CheckCircle2 size={14} />{t("Completado")}</p>
    <h2 className="mt-2 font-display text-xl font-semibold">{t("Cuenta lista, ya puedes comenzar")}</h2>
    <p className="mt-1 text-sm leading-6 text-foreground/85">{t(play ? "Tu reserva está lista. Ya puedes continuar con tu jugada." : "Tu reserva de operaciones ya está activa. Tu billetera está 100% lista para generar intereses.")}</p>
    {continueMode ? <p className="mt-4 flex items-center gap-2 text-sm font-bold text-primary"><Loader2 size={14} className="animate-spin motion-reduce:animate-none" />{t("Continuando…")}</p> : <Button className="mt-4 h-12 w-full text-base font-bold" onClick={onOpenVault}>{t("Abrir mi primera bóveda")} →</Button>}
  </section>;
  if (stage.kind === "short") return <section aria-label={t("Estás a un paso de comenzar")} className="rounded-2xl border border-primary/40 bg-primary/10 p-5">
    <h2 className="font-display text-xl font-semibold">{t("Estás a un paso de comenzar")}</h2>
    <p className="mt-1 text-sm leading-6 text-foreground/85">{t(play ? "Te faltan {amount} para tu jugada y la reserva de operaciones." : "Te faltan {amount} para activar tu cuenta y abrir tu primera bóveda.", { amount: money(stage.missingMicro) })}</p>
    <Button className="mt-4 w-full" onClick={onAddFunds}><Sparkles size={16} />{t("Depositar lo que falta ({amount})", { amount: money(stage.missingMicro) })}</Button>
  </section>;
  const total = stage.totalMicro === null ? "…" : `~${money(stage.totalMicro)}`;
  if (stage.reopen) return <section aria-label={t("Reserva de operaciones")} className="rounded-2xl border border-primary/40 bg-primary/10 p-5">
    <h2 className="font-display text-xl font-semibold">{t("Reserva de operaciones")}</h2>
    <p className="mt-1 text-sm leading-6 text-foreground/85">{t(play ? "La reserva permite hacer tu jugada y reclamar el premio; no forma parte de tu apuesta. Solo recargamos lo que falta." : "Tu cuenta ya está activa. Solo recargamos lo que falta de tu reserva de operaciones.")}</p>
    <p className="mt-3 text-sm text-muted-foreground">{t("Total estimado")} <span className="ml-1 font-display text-2xl font-bold text-foreground">{total}</span></p>
    {stage.error && <SignalErrorCard className="mt-2" message={stage.error} />}
    <Button className="mt-4 h-12 w-full text-base font-bold" disabled={stage.totalMicro === null} onClick={onActivate}><Sparkles size={16} />{t("Continuar")} ({total})</Button>
  </section>;
  return <section aria-label={t(play ? "Reserva de operaciones" : "Activa tu cuenta")} className="rounded-2xl border border-primary/40 bg-primary/10 p-5">
    <h2 className="font-display text-xl font-semibold">{t(play ? "Reserva de operaciones" : "Activa tu cuenta")}</h2>
    <p className="mt-1 text-sm leading-6 text-foreground/85">{t(play ? "La reserva permite hacer tu jugada y reclamar el premio; no forma parte de tu apuesta. Solo recargamos lo que falta." : "Preparamos tu billetera para invertir en bóvedas y hacer tus movimientos sin trabas.")}</p>
    <p className="mt-3 text-sm text-muted-foreground">{t("Total estimado")} <span className="ml-1 font-display text-2xl font-bold text-foreground">{total}</span></p>
    {stage.error && <SignalErrorCard className="mt-2" message={stage.error} />}
    <Button className="mt-4 h-12 w-full text-base font-bold" disabled={stage.totalMicro === null} onClick={onActivate}><Sparkles size={16} />{t(play ? "Preparar reserva" : "Activar cuenta")} ({total})</Button>
  </section>;
}

/** Popup used by every deposit and Doble o Nada entry when the account still needs activation or more dollars; on success it closes and the original action continues on its own. */
export function ActivationSheet({ open, usdc, needMicro, depositMicro, autoActivate, resume, resumePlay, onClose, onActivated }: { /** Doble o Nada: the play to reopen after buying dollars. */ resumePlay?: Omit<ResumePlay, "at" | "baseline">; open: boolean; usdc: bigint; needMicro?: bigint; depositMicro?: bigint; autoActivate?: boolean; resume?: Omit<ResumeDeposit, "at">; onClose: () => void; onActivated: (depositMicro?: bigint, charge?: { feeMicro: bigint; reserveMicro: bigint }) => void }) {
  const t = useT();
  const client = useQueryClient();
  const session = useBovedaSession();
  const prepare = useServerFn(prepareGasRefill);
  const readWallet = useServerFn(getRealWallet);
  const wallet = session.walletAddress;
  const [total, setTotal] = useState<bigint | null>(null);
  const [fresh, setFresh] = useState<bigint | null>(null);
  // Always judge against a fresh balance read: a just-finished vault exit may not be reflected yet in the screen's cached balance.
  useEffect(() => {
    if (!open || !wallet) return;
    setFresh(null);
    void readWallet({ data: { wallet } }).then((r) => { if (r.success) setFresh(decimalToUnits(r.data.usdc, 6) ?? 0n); }).catch(() => {});
  }, [open, wallet]); // eslint-disable-line react-hooks/exhaustive-deps
  const balance = fresh ?? usdc;
  // With a known deposit, the need is the deposit plus the real activation charge; Coinbase only appears when available dollars truly fall short.
  // Known deposit: the activation is taken from the same dollars and the deposit shrinks to fit, so Coinbase only appears when the balance cannot even cover the activation plus $1.
  const playStake = resumePlay ? decimalToUnits(resumePlay.amount, 6) : null;
  const need = resumePlay ? (total == null || playStake == null ? null : total + playStake) : depositMicro != null ? (total == null ? null : total + 1_000_000n) : needMicro;
  const fitted = depositMicro != null && total != null && balance - total < depositMicro ? balance - total : undefined;
  const missing = need === null || (depositMicro != null && fresh === null) ? 0n : activationShortfallMicro(balance, need);
  const checking = (depositMicro != null || !!resumePlay) && (fresh === null || total === null);
  const [stage, setStage] = useState<"ready" | "working" | "done">("ready");
  const [error, setError] = useState<string | undefined>();
  const [refundable, setRefundable] = useState(false);
  const [first, setFirst] = useState<boolean | null>(null);
  const [buy, setBuy] = useState(0);
  const [kept, setKept] = useState(false);
  useEffect(() => { if (open) { setStage("ready"); setError(undefined); } }, [open]);
  useEffect(() => {
    if (!open || !wallet) return;
    void prepare({ data: { wallet, activation: true, quoteOnly: true, ...(resumePlay ? { play: true } : {}), ...(resume?.vaultId ? { vault: resume.vaultId } : {}), ...(resume?.migrate ? { migrate: true } : {}) } }).then((r) => { if (r.success) { setTotal(BigInt(r.chargeMicro)); setRefundable(!!r.refundable); setFirst(r.first === true); } else if (r.ready) { setTotal(0n); setFirst(false); } }).catch(() => {});
  }, [open, wallet, !!resumePlay]); // eslint-disable-line react-hooks/exhaustive-deps
  const reopen = first === false ? (resume?.vaultId && !resume.migrate ? "vault" as const : "account" as const) : undefined;
  const chargeParts = total != null ? { feeMicro: 0n, reserveMicro: total } : null;
  const autoDone = useRef(false);
  useEffect(() => { if (!open) autoDone.current = false; }, [open]);
  useEffect(() => { if (open && autoActivate && !checking && missing === 0n && total !== null && stage === "ready" && !error && !autoDone.current) { autoDone.current = true; void activate(); } }); // eslint-disable-line react-hooks/exhaustive-deps
  async function activate() {
    if (!wallet) return;
    setError(undefined); setStage("working");
    try {
      const r = await prepare({ data: { wallet, activation: true, ...(resumePlay ? { play: true } : {}), ...(resume?.vaultId ? { vault: resume.vaultId } : {}), ...(resume?.migrate ? { migrate: true } : {}) } });
      if (!r.success) { if (resumePlay && r.ready) { onActivated(undefined, { feeMicro: 0n, reserveMicro: 0n }); return; } throw new Error(r.error); }
      if (!r.transaction) throw new Error("No se pudo preparar la activación.");
      await session.signAndSend(Uint8Array.from(atob(r.transaction), (c) => c.charCodeAt(0)));
      balanceRefresh(client).refresh(wallet);
      setStage("done");
      setTimeout(() => onActivated(fitted, chargeParts ?? undefined), 1200);
    } catch (e) { setError(e instanceof Error ? t(e.message) : t("No se pudo completar la activación.")); setStage("ready"); }
  }
  const view: ActivationStage = stage === "done" ? { kind: "done" } : stage === "working" || checking ? { kind: "working" } : missing > 0n ? { kind: "short", missingMicro: missing } : { kind: "ready", totalMicro: total, refundable, ...(reopen ? { reopen } : {}), ...(error ? { error } : {}) };
  return <Dialog open={open} onOpenChange={(o) => { if (o || stage === "working") return; if (view.kind === "ready" && !kept) setKept(true); else { setKept(false); onClose(); } }}><ActionSheetContent closeLabel={t("Cerrar")}>
    {kept ? <FundsKeptCard where="wallet" amountMicro={usdc} onDone={() => { setKept(false); onClose(); }} /> : <>
    <DialogTitle className="sr-only">{t(resumePlay ? "Reserva de operaciones" : "Activa tu cuenta")}</DialogTitle>
    <DialogDescription className="sr-only">{t("Prepara tu cuenta y seguimos solos.")}</DialogDescription>
    <ActivationCardView stage={view} play={!!resumePlay} continueMode onActivate={() => void activate()} onAddFunds={() => setBuy((n) => n + 1)} onOpenVault={() => onActivated(fitted, chargeParts ?? undefined)} />
    {buy > 0 && <BuyUsdc auto={buy} needMicro={missing} {...(resumePlay && need != null ? { fundingTotalMicro: need } : {})} className="mt-2" {...(resume ? { resume } : {})} {...(resumePlay ? { resumePlay } : {})} />}
    </>}
  </ActionSheetContent></Dialog>;
}
