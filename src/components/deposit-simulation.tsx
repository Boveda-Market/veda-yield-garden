import { useHostedSession } from "@/lib/session-host";
import { isTestAccount } from "@/lib/test-account";
import { isOperatorSession } from "@/lib/operators";
import { canTrack } from "@/lib/consent";
import { readJourneyDraft } from "@/lib/journey-attribution";
import { recordJourneyObservation } from "@/lib/journey-analytics.functions";
import { useNavigate } from "@tanstack/react-router";
import { useT } from "@/lib/i18n";
import { useRealWallet, walletBalances } from "@/hooks/use-real-wallet";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { TapAmount } from "@/components/ui/tap-amount";
import { FundedDepositProgress } from "@/components/deposit-progress";
import { MoveSteps } from "@/components/move-steps";
import { Dialog, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { openVaultPosition, simulationDisplay } from "@/lib/deposit-simulation";
import type { Vault } from "@/lib/vaults";
import { PilotDeposit } from "@/components/pilot-deposit";
import { PendingDepositQuote } from "@/components/pending-deposit-quote";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { clearResumeDeposit, clearPendingDeposit, peekPendingDeposit, peekResumeDeposit, savePendingDeposit, pauseDepositInTab, RESUME_MAX_MS, DEPOSIT_RESUME_MAX_MS } from "@/lib/resume-deposit";
import { notify } from "@/lib/notify";
import { BuyUsdc } from "@/components/buy-usdc";
import { RangeAlertsGate } from "@/components/range-alerts-gate";
import { decimalToUnits } from "@/lib/onboarding";
import { poolYieldOptions } from "@/lib/pool-yield";
import { Wallet } from "lucide-react";
import { HotBanner } from "@/components/hot-vault-card";
import { vaultSkin } from "@/components/vault-skin";
import { isDlmmVault } from "@/lib/solana-data";
import { FundsKeptCard } from "@/components/funds-kept-card";
import { useActivationQuote } from "@/hooks/use-activation-quote";
import { LoginSheet } from "@/components/login-nudge";
import { depositQuote, QUOTE_PRESETS } from "@/lib/deposit-quote";
import { fitToBalance } from "@/lib/deposit-fit";
import { fetchPoolStats, coinLabel } from "@/lib/pool-stats";
import { formatCoinPrice } from "@/lib/format-price";
import { ActivationQuoteWait, FirstDepositSteps, StepDots } from "@/components/first-deposit-steps";
import { OperationsReserveHelp } from "@/components/operations-reserve-help";
import { DepositAutopilot } from "@/components/deposit-autopilot";
import { hasOwnFunds, walletStage } from "@/lib/explore-state";
import { beginCoinbaseDeposit, fundedDeposit, depositPortion } from "@/lib/deposit-funding";
import { FIRST_DEPOSIT_DEFAULT } from "@/lib/first-deposit";
import { clearWalletJourney, readWalletJourney } from "@/lib/wallet-journey";

import { SofiaGuide } from "./sofia-guide";
import { AdvancedActivation, useActivationGate } from "@/components/advanced-activation";
import { DEPOSIT_STEPS } from "@/lib/sofia-guide";

const MAX_MICRO = 5_000_000_000n;
const microToText = (v: bigint) => { const w = v / 1_000_000n; const f = (v % 1_000_000n).toString().padStart(6, "0").replace(/0+$/, ""); return f ? `${w}.${f}` : `${w}`; };

export function DepositSimulation({ vault, wallet, onClose, initialAmount = "", position: givenPosition, migrate = false, resumed = false, autoContinue = false, onPause }: { vault: Vault; wallet: string | null; onClose: () => void; initialAmount?: string; position?: string; migrate?: boolean; resumed?: boolean; autoContinue?: boolean; /** Closing a resumed deposit keeps it pending (only «Ahora no»/«Cancelar» discard it). */ onPause?: () => void }) {
  const t = useT();
  const [amount, setAmount] = useState(initialAmount);
  // One position per vault: a deposit or move into a vault the person already has open adds to that position.
  const real = useRealWallet(wallet);
  const position = givenPosition ?? (real.data?.success ? openVaultPosition(real.data.data.positions, vault.id) : null) ?? undefined;
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [kept, setKept] = useState(false);
  const [login, setLogin] = useState(false);
  const [editPending, setEditPending] = useState(false);
  const [intervention, setIntervention] = useState(false);
  const [pendingPermission, setPendingPermission] = useState(false);
  const [permissionLoading, setPermissionLoading] = useState(true);
  const bovedaSession = useBovedaSession();
  const activation = useActivationGate();
  // Only range vaults mount the permission card that reports back; other vaults must not wait for it.
  const pendingPermissionRequired = bovedaSession.beginnerGuides === true && !!bovedaSession.autopilot && isDlmmVault(vault.id);
  const openedAt = useRef(Date.now());
  const session = useHostedSession();
  useEffect(() => {
    if (!session?.authenticated || !wallet || migrate || isTestAccount(session) || isOperatorSession(session)) return;
    let cancelled = false;
    const record = async () => {
      if (!(await canTrack("analytics"))) return;
      const token = await session.getAccessToken?.(); if (!token || cancelled) return;
      const draft = readJourneyDraft();
      await recordJourneyObservation({ data: { token, moment: "card", source: draft?.source ?? "other", guided: !!draft?.eligible, completed: !!draft?.completed } }).catch(() => {});
    };
    void record(); return () => { cancelled = true; };
  }, [wallet, migrate, session?.userId]);
  useEffect(() => { if (done) { clearWalletJourney(); clearResumeDeposit(); clearPendingDeposit(); } }, [done]);
  useEffect(() => {
    const pending = peekPendingDeposit();
    if (pending?.vaultId === vault.id && amount !== pending.amount) savePendingDeposit({ vaultId: vault.id, amount });
  }, [amount, vault.id]);
  useEffect(() => {
    // Expire only an unsubmitted quote, never an approval in flight or a success receipt.
    if (busy || done || migrate || kept) return;
    const intent = peekResumeDeposit() ?? peekPendingDeposit();
    const own = intent?.vaultId === vault.id;
    const started = own ? intent.at : openedAt.current;
    const maxMs = own ? DEPOSIT_RESUME_MAX_MS : RESUME_MAX_MS;
    const expire = () => {
      if (Date.now() - started < maxMs) return;
      clearPendingDeposit(); clearResumeDeposit(); onClose();
      notify("info", t("La cotización venció"), t("Puedes comenzar una nueva cuando estés listo."));
    };
    const timer = setTimeout(expire, Math.max(0, maxMs - (Date.now() - started)));
    document.addEventListener("visibilitychange", expire);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", expire); };
  }, [busy, done, migrate, kept, login, amount, vault.id, onClose, t]);
  const balances = { ...real, data: walletBalances(real.data), isError: real.isError || real.data?.success === false };
  const activationQ = useActivationQuote(wallet, !migrate && isDlmmVault(vault.id), false, vault.id);
  const activationReserve = activationQ.data?.charge ?? 0n;
  const yieldQ = useQuery(poolYieldOptions(vault.pool));
  const apr = yieldQ.data?.apr;
  const statsQ = useQuery({ queryKey: ["dexscreener-pool-stats", vault.pool], queryFn: ({ signal }) => fetchPoolStats(vault.pool, signal), staleTime: 60_000, retry: 1 });
  const coin = coinLabel(statsQ.data?.baseSymbol ?? yieldQ.data?.symbolX, "la moneda");
  const coinPrice = statsQ.data?.price ?? null;
  let breakdown: ReturnType<typeof simulationDisplay> | null = null;
  try { breakdown = simulationDisplay(amount, migrate); } catch { /* Incomplete input. */ }
  const usdc = balances.data?.usdc;
  const typed = decimalToUnits(amount || "0", 6);
  const overBalance = usdc != null && typed != null && typed > usdc;
  // A gap of a cent or less is not a reason to buy more: the amount drops to the available balance (never above what was typed).
  useEffect(() => {
    if (busy || done || migrate || usdc == null || typed == null || typed <= usdc) return;
    const fit = fitToBalance(typed, usdc);
    if (fit != null && fit !== typed) setAmount(microToText(fit));
  }, [busy, done, migrate, usdc, typed]);
  const pick = (pct: bigint) => { if (usdc == null || (!migrate && isDlmmVault(vault.id) && activationQ.data == null)) return; setAmount(microToText(depositPortion(usdc, activationReserve, pct))); };
  const clean = (v: string) => { const s = v.replace(/,/g, ".").replace(/[^\d.]/g, ""); const [w, ...rest] = s.split("."); return rest.length ? `${w}.${rest.join("").slice(0, 6)}` : (w ?? ""); };

  // Activation on top when the balance covers it; new positions pay the vault market's fee on the swapped half.
  const activationPending = !migrate && isDlmmVault(vault.id) && !!wallet && activationQ.isPending;
  const activationReady = migrate || !isDlmmVault(vault.id) || !wallet || activationQ.data != null;
  const retryActivation = () => { void activationQ.refetch(); };
  // The operations reserve still missing comes from the live server quote (nothing when the wallet already holds it); there is no activation fee.
  const quote = typed != null && typed > 0n ? depositQuote(typed, activationQ.data?.charge ?? null, 0n, { balanceMicro: usdc ?? null, feePct: yieldQ.data?.feePct ?? null, swaps: !position }) : null;
  const usd = (m: bigint) => `$${(Number(m) / 1e6).toFixed(2)}`;
  const navigateTo = useNavigate();
  const hot = Boolean(vault.badge) && !migrate;
  const showBanner = hot && !done;
  const step3 = resumed && !done && usdc != null && usdc > 0n;
  // Wallet with no dollars (new or registered): guided 3 steps instead of a "not enough balance" card.
  const ownFunds = hasOwnFunds(balances.data?.sol);
  const stage = walletStage({ usdcMicro: balances.data?.usdc, solLamports: balances.data?.sol, vaultCount: position ? 1 : 0, vaultsLoading: balances.isPending });
  const [fundingPicker, setFundingPicker] = useState(false);
  useEffect(() => {
    if (!resumed && activationReady && typed != null && typed >= 500_000n && usdc != null) setFundingPicker(typed + activationReserve > usdc);
  }, [resumed, activationReady, typed, activationReserve, usdc]);
  const firstFund = !!wallet && !migrate && !done && !busy && ((!resumed && activationReady && typed != null && typed >= 500_000n && usdc != null && typed + activationReserve > usdc) || (!resumed && fundingPicker && (typed == null || typed < 500_000n)) || stage === "explorer");
  const compactPending = resumed && !migrate && !!wallet && !editPending && !firstFund;
  // Presentation only: never bypass a missing permission, failed read or insufficient funds.
  const automaticPreparing = autoContinue && !editPending && !intervention && !done && !busy
    && bovedaSession.authenticated && bovedaSession.ready && !bovedaSession.externalWallet
    && !balances.isError && !activationQ.isError
    && (!pendingPermissionRequired || permissionLoading || pendingPermission)
    && (usdc == null || !activationReady || (typed != null && fundedDeposit(typed, usdc, activationReserve) != null));
  // A new account's first deposit is remembered from step 1 (vault and amount only), so closing the card or the app returns here.
  useEffect(() => {
    if (!firstFund || !/^\d+(\.\d{1,6})?$/.test(amount) || peekResumeDeposit() || peekPendingDeposit()) return;
    savePendingDeposit({ vaultId: vault.id, amount });
  }, [firstFund, amount, vault.id]);
  // Returning from funding with a little less than chosen: authorize what the card shows (the available balance), never more than chosen.
  // Latched when the attempt starts so the amount stays the same through progress, errors and the receipt.
  const [latched, setLatched] = useState<string | null>(null);
  const payNow = usdc != null && typed != null && usdc >= 500_000n && typed > usdc ? microToText(usdc) : amount;
  const payAmount = autoContinue ? latched ?? amount : compactPending ? latched ?? payNow : amount;
  const payRef = useRef(payNow); payRef.current = autoContinue ? amount : payNow;
  const onBusy = useCallback((next: boolean) => { if (next) setLatched((prev) => prev ?? payRef.current); setBusy(next); }, []);
  const onFit = useCallback((next: string) => { setAmount(next); setLatched((prev) => (prev == null ? prev : next)); }, []);
  const ownIntent = () => (peekResumeDeposit() ?? peekPendingDeposit())?.vaultId === vault.id;
  const toWallet = () => { if (typeof window !== "undefined" && window.location.pathname !== "/wallet" && window.location.pathname !== "/en/wallet") void navigateTo({ to: "/wallet" }); };
  /** The ✕ pauses a pending deposit; only «Cancelar»/«Ahora no» discard it. */
  const pause = () => { pauseDepositInTab(vault.id); onPause?.(); if (firstFund) toWallet(); };
  useEffect(() => { if (firstFund && !amount) setAmount(FIRST_DEPOSIT_DEFAULT); }, [firstFund]); // eslint-disable-line react-hooks/exhaustive-deps
  const closeFirst = () => { onClose(); toWallet(); };
  // Own-wallet accounts activate once (key + email) before any deposit; exits never pass through here.
  if (activation.open && wallet && !busy && !done) return <Dialog open onOpenChange={(open) => { if (open) return; if (onPause && !migrate && (resumed || ownIntent())) pause(); else onClose(); }}><ActionSheetContent closeLabel={t("Cerrar")}><AdvancedActivation onDone={activation.done} onCancel={() => { if (onPause && !migrate && (resumed || ownIntent())) pause(); else onClose(); }} /></ActionSheetContent></Dialog>;
  return <Dialog open onOpenChange={(open) => { if (open || busy) return; if (onPause && !done && !kept && !migrate && (resumed || ownIntent())) pause(); else if (step3 && !kept) { clearResumeDeposit(); setKept(true); } else if (firstFund) closeFirst(); else onClose(); }}><ActionSheetContent closeLabel={t("Cerrar")} className={`${hot && !kept ? `border-hot/40 shadow-[var(--shadow-hot)] ${vaultSkin(vault.id)}` : ""} ${autoContinue ? "data-[state=open]:animate-none" : ""}`}>
    <SofiaGuide className={compactPending ? "grid gap-2" : "space-y-3"} reserveClose steps={DEPOSIT_STEPS.filter((step) => !step.portfolio)} stage={firstFund ? "first-fund" : "deposit"} allowAutoOffer={!wallet || stage === "explorer"} autoStart={stage === "explorer" && vault.id === "btc" && Boolean(wallet) && readWalletJourney() === "deposit"} blocked={busy || done || kept || migrate || firstFund || compactPending}>
    {kept ? <FundsKeptCard amountMicro={usdc} onDone={onClose} /> : firstFund ? <><DialogTitle>{t("Depositar ·")} {t(vault.name)}</DialogTitle><DialogDescription className="sr-only">{t("Elige cuánto quieres depositar y confirma.")}</DialogDescription><FirstDepositSteps vault={vault} amount={amount} setAmount={setAmount} reserve={activationReserve} available={usdc ?? 0n} position={position} quoteState={activationReady ? "ready" : activationPending || activationQ.isFetching ? "loading" : "error"} onRetry={retryActivation} onClose={closeFirst} /></> : <>
    {step3 && !compactPending && <StepDots step={3} />}
    {showBanner && !compactPending && <HotBanner vault={vault} className="-mx-5 -mt-2 rounded-t-3xl pr-14 sm:-mx-6 sm:-mt-6">
      <span className="flex items-center gap-1 rounded-full bg-hot-surface/70 px-2 py-0.5 text-[10px] font-bold uppercase"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live shadow-[0_0_6px_var(--live)] motion-reduce:animate-none" />{t("En vivo")}</span>
    </HotBanner>}
    <DialogTitle className={done || showBanner || compactPending ? "sr-only" : undefined}>{migrate ? t("Cambiar a {v}", { v: t(vault.name) }) : <>{position ? t("Depositar más ·") : t("Depositar ·")}{" "}{t(vault.name)}</>}</DialogTitle>
    <DialogDescription className={done || compactPending ? "sr-only" : undefined}>{migrate ? t("Depositamos en la nueva bóveda lo que moviste.") : t("Elige cuánto quieres depositar y confirma.")}</DialogDescription>
    {automaticPreparing && <FundedDepositProgress adding={!!position} />}
    {compactPending && !done && !busy && !automaticPreparing && <PendingDepositQuote vault={vault} balance={balances.isError ? undefined : usdc} quote={activationReady && usdc != null && usdc > 0n && !balances.isError ? quote : null} loading={balances.isPending || activationPending || activationQ.isFetching} retrying={activationQ.failureCount > 0 || balances.failureCount > 0} onRetry={() => { void balances.refetch(); retryActivation(); }} />}
    {migrate && !done && <MoveSteps current={2} to={t(vault.name)} />}
    {migrate && !done && <p className="text-center font-display text-3xl font-bold tabular-nums">${amount || "—"}</p>}
    {!done && !migrate && !compactPending && <>
    <div className={hot ? "flex items-center justify-between rounded-xl border border-hot/30 bg-hot-surface p-3 text-sm text-hot-foreground" : "flex items-center justify-between rounded-xl bg-muted p-3 text-sm"}>
      <span className={hot ? "text-xs font-semibold uppercase tracking-wide text-hot-muted" : "text-muted-foreground"}>{t("Intereses estimados")}</span>
      <span className="font-display text-lg font-bold text-primary">{apr == null ? "—" : `${apr.toFixed(2)}% APR`}</span>
    </div>
    <div className="grid gap-2 rounded-xl border border-border p-4">
      {wallet && <button type="button" disabled={busy || !usdc || !activationReady} onClick={() => pick(100n)} className="flex items-center justify-between rounded-lg bg-primary/10 px-3 py-2 text-left disabled:cursor-default"><span className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Wallet size={14} className="text-primary" />{t("Disponible para depositar")}</span><span className="font-display text-lg font-bold tabular-nums text-foreground">{usdc == null || !activationReady ? "…" : microToText(depositPortion(usdc, activationReserve, 100n))} <span className="text-xs font-semibold text-muted-foreground">$</span></span></button>}
      <span className="text-xs text-muted-foreground">{t("Cantidad ($)")}</span>
      <div data-sofia="amount"><TapAmount label={t("Cantidad ($)")} prefix="$" value={amount} disabled={busy} onChange={(v) => setAmount(clean(v))} /></div>
      {usdc === 0n || !wallet ? <div className="grid grid-cols-4 gap-2">{QUOTE_PRESETS.map((v) => <Button key={v} type="button" size="sm" variant={amount === v ? "default" : "secondary"} disabled={busy} onClick={() => setAmount(v)}>${v}</Button>)}</div> : <div className="grid grid-cols-4 gap-2">{([25n, 50n, 75n, 100n] as const).map((p) => <Button key={p.toString()} type="button" size="sm" variant="secondary" disabled={busy || !usdc || !activationReady} onClick={() => pick(p)}>{p === 100n ? t("Máx") : `${p}%`}</Button>)}</div>}
      {wallet && usdc === 0n && ownFunds && <a href="/wallet?swap=SOL" className="text-xs font-semibold text-primary underline underline-offset-2">{t("Trajiste tus propias monedas: cámbialas a dólares en Billetera en un toque")}</a>}
      {migrate && <p className="text-xs text-muted-foreground">{t("Traslado entre bóvedas: el detalle aparece antes de confirmar.")}</p>}
      {overBalance && <p role="alert" className="text-xs text-muted-foreground">{t("No tienes suficientes dólares para esta cantidad.")}</p>}
      {!busy && wallet && (overBalance || usdc === 0n) && <div className={hot ? "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-hot/40 bg-hot/10 p-3 text-xs" : "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary/5 p-3 text-xs"}><span>{hot ? t("Estás a un paso de comenzar. Deposita dólares para entrar a la {v}.", { v: t(vault.name) }) : t("Estás a un paso de comenzar. Añade dólares y sigue aquí mismo.")}</span><BuyUsdc className="w-full" hot={hot} resume={{ vaultId: vault.id, amount: typed != null ? amount : "", ...(position ? { position } : {}), ...(migrate ? { migrate: true } : {}) }} fundingTotalMicro={typed != null && activationReady ? typed + activationReserve : undefined} needMicro={overBalance && typed != null && usdc != null ? typed - usdc : undefined} disabled={!activationReady} label={t("Continuar para depositar")} /></div>}
    </div>
    {!activationReady ? <ActivationQuoteWait loading={activationPending || activationQ.isFetching} retrying={activationQ.failureCount > 0} onRetry={retryActivation} /> : breakdown && quote && <dl data-sofia="quote" aria-label={t("Cotización en vivo")} className="grid gap-2 rounded-xl bg-muted p-4 text-sm">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground"><span className={`h-1.5 w-1.5 rounded-full bg-live ${activationQ.isFetching ? "animate-pulse" : ""}`} />{t("Cotización en vivo")}</p>
      <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Depósito")}</dt><dd className="tabular-nums">{usd(quote.net)}</dd></div>
      {activationPending ? <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Reserva de operaciones")}</dt><dd className="text-muted-foreground">{t("Calculando…")}</dd></div> : <>
      {quote.reserve > 0n && <div className="flex items-center justify-between gap-3"><dt className="min-w-0 text-muted-foreground"><OperationsReserveHelp /></dt><dd className="shrink-0 tabular-nums">{quote.onTop ? "+" : "−"}{usd(quote.reserve)}</dd></div>}
      {quote.reserve === 0n && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Reserva de operaciones")}</dt><dd className="font-semibold text-primary">{t("Ya está lista")}</dd></div>}
      </>}
      {quote.swapCost > 0n ? <div className="grid gap-1.5 rounded-lg border border-border bg-background/60 p-3">
        <p className="text-xs font-semibold">{t("Compra de {c}", { c: coin })}</p>
        <div className="flex justify-between gap-3 text-xs"><dt className="text-muted-foreground">{t("Se queda en dólares digitales")}</dt><dd className="tabular-nums">{usd(quote.net - quote.net / 2n)}</dd></div>
        <div className="flex justify-between gap-3 text-xs"><dt className="text-muted-foreground">{t("Se usa para comprar {c}", { c: coin })}</dt><dd className="tabular-nums">{usd(quote.net / 2n)}</dd></div>
        {coinPrice != null && <div className="flex justify-between gap-3 text-xs"><dt className="text-muted-foreground">{t("Recibes aprox.")}</dt><dd className="tabular-nums">{(Number(quote.net / 2n - quote.swapCost) / 1e6 / coinPrice).toLocaleString("en-US", { maximumSignificantDigits: 4 })} {coin}</dd></div>}
        {coinPrice != null && <div className="flex justify-between gap-3 text-xs"><dt className="text-muted-foreground">{t("Precio de 1 {c}", { c: coin })}</dt><dd className="tabular-nums">{formatCoinPrice(coinPrice)}</dd></div>}
        <div className="flex justify-between gap-3 text-xs"><dt className="text-muted-foreground">{t("Comisión del cambio (estimada)")}</dt><dd className="tabular-nums">−{usd(quote.swapCost)}</dd></div>
        <p className="text-[11px] leading-4 text-muted-foreground">{t("La bóveda trabaja con dos monedas: mitad dólares digitales y mitad {c}. Por eso compramos {c} por ti en este mismo paso, sin firmas extra.", { c: coin })}</p>
      </div> : null}
      <div className="flex justify-between gap-3 border-t border-border pt-2"><dt className="font-semibold">{t("Sale de tu billetera")}</dt><dd className="tabular-nums font-semibold">{usd(quote.total)}</dd></div>
      <div className="flex justify-between gap-3"><dt className="font-semibold">{t("Llega a tu bóveda")}</dt><dd className="font-display text-lg font-bold tabular-nums text-primary">~{usd(quote.inVault)}</dd></div>
      <p className="text-[11px] leading-4 text-muted-foreground">{quote.onTop ? t("La reserva de operaciones se paga aparte, así tu depósito entra completo. ") : quote.reserve > 0n ? t("No alcanza para pagar la reserva de operaciones aparte, así que sale del mismo depósito. ") : ""}{t("Estimado con el precio actual.")}</p>
    </dl>}
    {!position && !migrate && <p role="note" className="rounded-xl border border-border p-3 text-xs leading-5 text-muted-foreground">{t("Tu capital se combina con la otra moneda de la bóveda y su valor fluctuará con el precio de mercado, mientras acumulas intereses en cada operación.")} <a href="/faq#vaults-fluctuation" className="underline">{t("¿Por qué cambia mi balance?")}</a></p>}
    </>}
    {!done && !migrate && isDlmmVault(vault.id) && <><DepositAutopilot hideStatus authorization={resumed && pendingPermissionRequired} onAuthorizedChange={setPendingPermission} onPendingChange={setPermissionLoading} /><RangeAlertsGate compact={compactPending} /></>}
    {/* First vault only (server says this would be the account's first vault): keep the one-tap promise in view right above the confirm button. */}
    {!done && !busy && !position && !migrate && !compactPending && activationQ.data?.first === true && <OneTapNote />}
    <div data-sofia="confirm" data-sheet-actions={done ? undefined : ""} className={done ? undefined : compactPending ? "sticky bottom-0 z-10 grid gap-2 border-t border-border bg-background/95 pt-3" : "sticky -bottom-5 z-10 -mx-5 -mb-5 grid gap-2 border-t border-border bg-background/95 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6"}>{wallet ? <PilotDeposit {...(compactPending ? { confirmLabel: t("Autorizar depósito") } : {})} disabled={resumed && !migrate && (!activationReady || balances.isError || usdc == null || usdc <= 0n || !quote || (autoContinue ? typed == null || fundedDeposit(typed, usdc, activationReserve) == null : quote.net < 500_000n) || (pendingPermissionRequired && !pendingPermission))} usdc={usdc} autoStart={migrate || (autoContinue && bovedaSession.authenticated && bovedaSession.ready && !bovedaSession.externalWallet)} hideAutomaticConfirm={automaticPreparing} allowFundingFit={autoContinue} onAutoStart={autoContinue ? () => !!wallet && beginCoinbaseDeposit(bovedaSession.userId, wallet, vault.id, initialAmount) : undefined} vaultId={vault.id} amount={payAmount} position={position} migrate={migrate} onBusyChange={onBusy} onAmountFit={onFit} onInterventionChange={setIntervention} onClose={onClose} onDoneChange={setDone} /> : <><div className="grid grid-cols-[auto_1fr] gap-2"><Button type="button" variant="outline" size="lg" onClick={() => { clearPendingDeposit(); clearResumeDeposit(); onClose(); }}>{t("Cancelar")}</Button><Button type="button" className="w-full" size="lg" disabled={!quote || typed == null || typed < 500_000n || typed > MAX_MICRO} onClick={() => { savePendingDeposit({ vaultId: vault.id, amount }); setLogin(true); }}>{t("Confirmar")}</Button></div><p className="text-center text-xs text-muted-foreground">{t("Esta es la cotización de una cuenta nueva. Al entrar te traemos de vuelta aquí.")}</p><LoginSheet open={login} onOpenChange={setLogin} title={t("Entra para confirmar tu depósito")} body={t("Al entrar te llevamos directo a {v} para depositar.", { v: t(vault.name) })} /></>}</div>
    {compactPending && !busy && !done && !automaticPreparing && <div className="grid grid-cols-2 gap-2"><Button type="button" variant="ghost" onClick={() => setEditPending(true)}>{t("Cambiar monto")}</Button><Button type="button" variant="ghost" onClick={() => { clearResumeDeposit(); clearPendingDeposit(); setKept(true); }}>{t("Ahora no")}</Button></div>}
    {step3 && !compactPending && !busy && !done && <Button type="button" variant="ghost" className="w-full" onClick={() => { clearResumeDeposit(); setKept(true); }}>{t("Cancelar")}</Button>}
    </>}
  </SofiaGuide></ActionSheetContent></Dialog>;
}

/** One-tap promise shown only on the person's first vault deposit. */
export function OneTapNote() {
  const t = useT();
  return <p role="note" className="rounded-xl border border-primary/40 bg-primary/5 p-3 text-sm leading-5">⚡ <strong>{t("Abre tu bóveda en un solo toque.")}</strong> {t("El sistema te guía, compra las monedas y hace todo por ti.")}</p>;
}
