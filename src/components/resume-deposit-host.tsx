import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { lazyWithReload } from "@/lib/lazy-reload";
import type { ResumePlay } from "@/lib/resume-deposit";
import { useNavigate } from "@tanstack/react-router";
import { ChevronRight, Headset, RefreshCw } from "lucide-react";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { FundedDepositProgress } from "@/components/deposit-progress";
import { findVault, type Vault } from "@/lib/vaults";
import { isOperableVault } from "@/lib/solana-data";
import { clearResumeDeposit, clearResumePlay, clearPendingDeposit, peekPendingDeposit, peekResumeDeposit, peekResumePlay, newFundsArrived, resumeStep, depositPausedInTab, pauseDepositInTab, resumeDepositInTab, discardCompletedDeposit } from "@/lib/resume-deposit";
import { DepositSimulation } from "@/components/deposit-simulation";
import { StrategyDeposit } from "@/components/strategy-deposit";
import { STRATEGY_ID } from "@/lib/strategies";
import { readStrategyJournal } from "@/lib/strategy-flow";
import { canContinueCoinbaseDeposit } from "@/lib/deposit-funding";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { clearWalletJourney } from "@/lib/wallet-journey";
import { CoinbaseDelayNotice } from "@/components/coinbase-delay-notice";
import { minimizeDepositWait, restoreDepositWait, depositWaitMinimized, hideFundingWait, fundingWaitHidden } from "@/lib/resume-deposit";

const STRATEGY_PAUSED = { id: STRATEGY_ID, name: "Bitcoin + TRUMP" };
const FirstPlayFunding = lazyWithReload(() => import("./first-play-journey").then((m) => ({ default: m.FirstPlayFunding })));

/**
 * Return from Coinbase (lands on Billetera): the deposit or Doble o Nada play chosen before paying waits here until
 * the NEW dollars arrive (more than the wallet held before the purchase). Then the deposit reopens on its normal card with
 * a live quote, or the person is taken back to Doble o Nada where the same play reopens with a fresh quote for the open round.
 */
export function ResumeDepositHost({ wallet, usdc, checkedAt, depositRequest = 0, vaultIds = [], positionsComplete, onClose, onPoll, idle, onPending }: { wallet: string; usdc: bigint | undefined; checkedAt: number; /** Recheck the intent after the wallet's explicit activation tap. */ depositRequest?: number; vaultIds?: readonly string[]; positionsComplete?: boolean; onClose: () => void; onPoll?: () => void; /** Shown only while no deposit is pending, so a loose activation card never competes with it. */ idle?: ReactNode; /** True while a deposit is waiting, open or paused, so Billetera can hide promotions. */ onPending?: (pending: boolean) => void }) {
  const t = useT();
  const session = useBovedaSession();
  const navigate = useNavigate();
  const [deposit, setDeposit] = useState<{ vault: Vault; amount: string; position?: string; migrate?: boolean; autoContinue?: boolean; fresh?: boolean } | null>(null);
  const [waitingFor, setWaitingFor] = useState<string | null>(null);
  const [waitMinimized, setWaitMinimized] = useState(false);
  const [waitingAdding, setWaitingAdding] = useState(false);
  const [waitPlay, setWaitPlay] = useState(false);
  const [playReturn, setPlayReturn] = useState<ResumePlay | null>(null);
  const [strategy, setStrategy] = useState<string | null>(null);
  // Closed without cancelling: the deposit stays pending behind a visible reminder; a reload reopens it.
  const [paused, setPaused] = useState<Pick<Vault, "id" | "name"> | null>(null);
  const handledRequest = useRef(0);
  useEffect(() => {
    if (!session.authenticated || session.ready === false) return;
    if (playReturn) return;
    // An explicit activation opens the new amount form, even with dust or a stale in-memory reminder.
    // Never replace a card already preparing/signing or a durable strategy operation.
    if (depositRequest > handledRequest.current && positionsComplete !== false && usdc != null) {
      handledRequest.current = depositRequest;
      if (deposit || strategy || readStrategyJournal(wallet, localStorage)) return;
      const fresh = peekPendingDeposit();
      const freshVault = fresh ? findVault(fresh.vaultId) : undefined;
      if (fresh && freshVault && isOperableVault(freshVault.id) && !vaultIds.includes(freshVault.id)) {
        setPaused(null); setWaitingFor(null); setWaitPlay(false);
        setDeposit({ vault: freshVault, amount: fresh.amount, fresh: true });
        return;
      }
    }
    // Reconcile before opening a stale first-deposit draft. Never interrupt a card already signing.
    if (!deposit && !strategy && discardCompletedDeposit(vaultIds, positionsComplete === true)) { setPaused(null); setWaitingFor(null); return; }
    const fundingDraft = peekResumePlay() ?? peekResumeDeposit();
    const fundingKey = fundingDraft ? `${wallet}:${"market" in fundingDraft ? "play" : fundingDraft.vaultId}:${fundingDraft.at}` : null;
    if (!deposit && !strategy && fundingKey && fundingWaitHidden(fundingKey)) { setWaitingFor(null); return; }
    // A Doble o Nada play only needs the new dollars: it never waits for the vault reading to finish.
    const playBack = !deposit && !strategy && !readStrategyJournal(wallet, localStorage) ? peekResumePlay() : null;
    if (playBack) {
      if (newFundsArrived(usdc, playBack.baseline)) { setWaitingFor(null); setPlayReturn(playBack); }
      else { setWaitPlay(true); setWaitingAdding(false); setWaitingFor(t("tu jugada")); }
      return;
    }
    if (deposit || strategy || paused || positionsComplete === false) return;
    if (readStrategyJournal(wallet, localStorage)) { setStrategy("20"); return; }
    let dep = peekResumeDeposit();
    const v = dep ? findVault(dep?.vaultId) : undefined;
    if (dep && dep.vaultId !== STRATEGY_ID && (!v || !isOperableVault(v.id))) { clearResumeDeposit(); dep = null; }
    const play = peekResumePlay();
    // Sign-in can land here too; no funds/authorization assumed from a visitor's saved intent.
    const pending = !dep && !play ? peekPendingDeposit() : null;
    const pendingVault = pending ? findVault(pending.vaultId) : undefined;
    if (pending?.vaultId === STRATEGY_ID) { setWaitingFor(null); if (depositPausedInTab(STRATEGY_ID)) setPaused(STRATEGY_PAUSED); else setStrategy(pending.amount); return; }
    if (pending && pendingVault && isOperableVault(pendingVault.id)) {
      if (usdc == null) return;
      setWaitingFor(null); if (depositPausedInTab(pendingVault.id) || (usdc != null && usdc > 0n && usdc < 500_000n)) setPaused(pendingVault); else setDeposit({ vault: pendingVault, amount: pending.amount }); return;
    }
    const step = resumeStep(play, dep, usdc);
    if (step.kind === "deposit" && step.vaultId === STRATEGY_ID) { setWaitingFor(null); if (depositPausedInTab(STRATEGY_ID)) setPaused(STRATEGY_PAUSED); else setStrategy(step.amount); return; }
    if (step.kind === "wait") { setWaitPlay(step.for === "play"); setWaitMinimized(step.for === "deposit" && !!dep && depositWaitMinimized(dep.vaultId)); setWaitingAdding(Boolean(dep?.position)); setWaitingFor(step.for === "play" ? t("tu jugada") : t(v?.name ?? "tu bóveda")); return; }
    setWaitingFor(null);
    if (step.kind === "deposit") { restoreDepositWait(); setWaitMinimized(false); }
    // The play itself reopens on Doble o Nada, which takes the entry once its ticket is open.
    if (step.kind === "play") { void navigate({ to: "/mercados" }); return; }
    if (step.kind === "deposit" && v && (depositPausedInTab(v.id) || (usdc != null && usdc < 500_000n))) { setPaused(v); return; }
    if (step.kind === "deposit" && v) { const autoContinue = !!dep && session.authenticated && !session.externalWallet && canContinueCoinbaseDeposit(session.userId, wallet, v.id, dep.amount); setDeposit({ vault: v, amount: autoContinue && dep ? dep.amount : step.amount, autoContinue, ...(step.position ? { position: step.position } : {}), ...(step.migrate ? { migrate: true } : {}) }); }
  }, [wallet, usdc, checkedAt, depositRequest, positionsComplete, vaultIds, deposit, strategy, paused, playReturn, session.authenticated, session.ready, session.userId, session.externalWallet]); // eslint-disable-line react-hooks/exhaustive-deps
  // The purchase may have been abandoned at Coinbase: the wait must never be a dead end.
  const discardWait = () => {
    restoreDepositWait(); setWaitMinimized(false);
    if (waitPlay) clearResumePlay(); else { clearResumeDeposit(); clearPendingDeposit(); clearWalletJourney(); }
    setWaitingFor(null); onClose();
  };
  const cancelWait = () => {
    const draft = waitPlay ? peekResumePlay() : peekResumeDeposit();
    if (draft) hideFundingWait(`${wallet}:${"market" in draft ? "play" : draft.vaultId}:${draft.at}`);
    restoreDepositWait(); setWaitMinimized(false); setWaitingFor(null); onClose();
  };
  /** Reopens the normal card with a live quote; nothing is paid or signed here. */
  const retryWait = () => {
    restoreDepositWait(); setWaitMinimized(false);
    const dep = peekResumeDeposit();
    if (!dep) { setWaitingFor(null); return; }
    const vault = findVault(dep.vaultId);
    if (dep.vaultId === STRATEGY_ID) setStrategy(dep.amount);
    else if (vault) setDeposit({ vault, amount: dep.amount, ...(dep.position ? { position: dep.position } : {}), ...(dep.migrate ? { migrate: true } : {}) });
    setWaitingFor(null);
  };
  const minimizeWait = () => {
    const draft = peekResumeDeposit();
    if (!draft) return;
    minimizeDepositWait(draft.vaultId); setWaitMinimized(true);
  };
  const pendingNow = Boolean(deposit || paused || strategy || waitingFor || playReturn);
  useEffect(() => { onPending?.(pendingNow); }, [pendingNow]); // eslint-disable-line react-hooks/exhaustive-deps
  // While waiting, check the balance every 4 s instead of the normal 20 s.
  useEffect(() => { if (!waitingFor || waitMinimized || !onPoll) return; const id = setInterval(onPoll, 4_000); return () => clearInterval(id); }, [waitingFor, waitMinimized, onPoll]);
  return <>
    {playReturn && <Suspense fallback={null}><FirstPlayFunding draft={playReturn} returned onClose={() => { setPlayReturn(null); onClose(); }} /></Suspense>}
    {strategy && <StrategyDeposit wallet={wallet} initialAmount={strategy} onPause={() => { setPaused(STRATEGY_PAUSED); setStrategy(null); onClose(); }} onClose={() => { clearResumeDeposit(); clearPendingDeposit(); setStrategy(null); onClose(); }} />}
    {waitingFor && !deposit && !waitPlay && !waitMinimized && <Dialog open onOpenChange={(open) => { if (!open) minimizeWait(); }}><ActionSheetContent closeLabel={t("Minimizar")}>
      <DialogTitle className="sr-only">{waitingFor}</DialogTitle>
      <DialogDescription className="sr-only">{t("Esperando tus USDC para {v}. Cuando lleguen, seguimos donde ibas.", { v: waitingFor })}</DialogDescription>
      <FundedDepositProgress stage={1} adding={waitingAdding} text={t("Esperando tus USDC para {v}. Cuando lleguen, seguimos donde ibas.", { v: waitingFor })} />
      <CoinbaseDelayNotice />
      <p className="text-xs leading-5 text-muted-foreground">{t("No repitas una compra pendiente. Cancelar oculta el aviso hasta que recargues la página.")}</p>
      <div data-sheet-actions className="sticky bottom-0 grid grid-cols-2 gap-2 bg-background pt-2">
        <Button type="button" variant="outline" onClick={cancelWait}>{t("Cancelar")}</Button>
        <Button type="button" onClick={retryWait}>{t("Volver a intentar")}</Button>
      </div>
      <Button type="button" variant="ghost" onClick={minimizeWait}>{t("Seguir explorando")}</Button>
      <Button type="button" variant="ghost" onClick={discardWait}>{t("Descartar espera")}</Button>
    </ActionSheetContent></Dialog>}
    {waitingFor && !deposit && !waitPlay && waitMinimized && <div className="grid gap-2 rounded-2xl border border-border bg-muted/40 p-3" data-testid="minimized-deposit-wait">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2"><RefreshCw size={16} className="animate-spin text-sofia-text motion-reduce:animate-none" aria-hidden /><p role="status" className="min-w-0 text-sm font-medium">{t("Esperando tus USDC para {v}.", { v: waitingFor })}</p></div>
      <CoinbaseDelayNotice />
      <div className="grid grid-cols-2 gap-2"><Button type="button" variant="outline" onClick={() => { restoreDepositWait(); setWaitMinimized(false); }}>{t("Ver progreso")}</Button><Button type="button" variant="ghost" onClick={cancelWait}>{t("Cancelar")}</Button></div>
      <Button type="button" variant="ghost" onClick={discardWait}>{t("Descartar espera")}</Button>
    </div>}
    {waitingFor && !deposit && waitPlay && <div className="grid gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4">
      <p role="status" className="flex items-center gap-2 text-sm font-medium"><RefreshCw size={16} className="shrink-0 animate-spin text-primary motion-reduce:animate-none" />{t("Esperando tus USDC para {v}. Cuando lleguen, seguimos donde ibas.", { v: waitingFor })}</p>
      <CoinbaseDelayNotice />
      <p className="text-xs leading-5 text-muted-foreground">{t("No repitas una compra pendiente. Cancelar oculta el aviso hasta que recargues la página.")}</p>
      <div className={waitPlay ? "grid" : "grid grid-cols-2 gap-2"}>
        <Button type="button" variant="outline" onClick={cancelWait}>{t("Cancelar")}</Button>
        {!waitPlay && <Button type="button" onClick={retryWait}>{t("Volver a intentar")}</Button>}
      </div>
      <Button type="button" variant="ghost" onClick={discardWait}>{t("Descartar espera")}</Button>
    </div>}
    {deposit && <DepositSimulation key={`${deposit.vault.id}-${deposit.position ?? "new"}`} vault={deposit.vault} wallet={wallet} {...(deposit.position ? { position: deposit.position } : {})} initialAmount={deposit.amount} autoContinue={deposit.autoContinue === true} migrate={Boolean(deposit.migrate)} resumed={!deposit.fresh} onPause={() => { pauseDepositInTab(deposit.vault.id); setPaused(deposit.vault); setDeposit(null); onClose(); }} onClose={() => { clearWalletJourney(); clearResumeDeposit(); clearPendingDeposit(); setDeposit(null); onClose(); }} />}
    {paused && !deposit && <button type="button" onClick={() => {
      resumeDepositInTab();
      const intent = peekResumeDeposit() ?? peekPendingDeposit();
      if (intent?.vaultId === STRATEGY_ID) setStrategy(intent.amount);
      else if (intent?.vaultId === paused.id) {
        const vault = findVault(paused.id);
        if (vault) setDeposit({ vault, amount: intent.amount, ...(intent.position ? { position: intent.position } : {}), ...(intent.migrate ? { migrate: true } : {}) });
      }
      setPaused(null);
    }} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-left"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-background text-sofia-text"><Headset size={20} aria-hidden /></span><span className="min-w-0"><span className="block text-sm font-semibold">{t("Sigamos donde te quedaste")}</span><span className="block text-xs leading-5 text-muted-foreground">{usdc != null && usdc >= 500_000n ? t("Tu dinero sigue en Billetera. Solo falta autorizar tu depósito en {v}.", { v: t(paused.name) }) : t("Tu depósito en {v} quedó pendiente.", { v: t(paused.name) })}</span></span><span className="inline-flex shrink-0 items-center gap-0.5 text-sm font-bold text-primary">{t("Continuar")}<ChevronRight size={16} aria-hidden /></span></button>}
    {!deposit && !paused && !strategy && !waitingFor && !playReturn && idle}
  </>;
}
