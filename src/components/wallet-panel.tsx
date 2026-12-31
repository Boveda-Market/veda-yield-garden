import { FundsKeptCard } from "@/components/funds-kept-card";
import { balanceRefresh } from "@/lib/balance-refresh";
import { InitialSyncVeil } from "@/components/initial-sync-veil";
import { WalletGiftPreview as WalletGiftPreviewBase } from "@/components/wallet-gift-preview";
import { AdvancedAutopilot as AdvancedAutopilotBase } from "@/components/advanced-autopilot";
import { CustomPositions } from "@/components/custom-positions";
import { isCustomAutopilotWallet } from "@/lib/custom-positions";
import { AdvancedJourneyWelcome } from "@/components/advanced-activation";
import { advancedJourneyActive } from "@/lib/advanced-wallet";
import { TelegramAlerts as TelegramAlertsBase } from "@/components/telegram-alerts";
import { ActivityView as ActivityViewBase } from "@/components/activity-view";
import { AnimatedMoney } from "@/components/ui/animated-money";
import { earningRatePerMs } from "@/lib/live-earnings";
import { TapAmount } from "@/components/ui/tap-amount";
import { SignalErrorCard } from "@/components/signal-error";
import { BalanceLoading } from "@/components/ui/balance-loading";
import { SyncPill } from "@/components/ui/sync-bar";
import { ShieldCheck, Eye, EyeOff, LifeBuoy, Gift } from "lucide-react";
import { AFFILIATE_PAYOUT_WALLET } from "@/lib/affiliate";
import { memo, useCallback, useEffect, useState, useRef } from "react";
import { Dialog, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { ActionSuccess } from "@/components/action-success";
import { notify } from "@/lib/notify";
import { useQuery, useQueries, useQueryClient } from "@tanstack/react-query";
import { fetchDailyCloses } from "@/lib/pool-candles";
import { changeOverDaysUsd } from "@/lib/position-value";
import { Copy, KeyRound, Send, ArrowLeft, ArrowLeftRight, RefreshCw, CreditCard, CheckCircle2, ShieldAlert, ChevronDown, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Banknote, Vault } from "lucide-react";
import { OfframpButton } from "@/components/offramp-dialog";
import { useT } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n";
import { guideHref } from "@/components/guide-layout";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useRealWallet, walletBalances } from "@/hooks/use-real-wallet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MASK, useContacts, useHideBalances } from "@/lib/preferences";
import { buildSwap, buildTransfer, SELF_SEND_ERROR, sendDestinationIssue, spendable, toBaseUnits, type SwapQuote, type WalletAsset } from "@/lib/wallet-actions";
import { WalletSwap } from "@/components/wallet-swap";
import { WalletTokenPicker } from "@/components/wallet-token-picker";
import { swapToken } from "@/lib/wallet-actions";
import { EXTRA_TOKENS, useWalletPrices, useWalletTokens } from "@/hooks/use-wallet-extras";
import { walletExtrasUsd, balanceTotalUsd } from "@/lib/wallet-holdings";
import { decimalToUnits, PAYOUT_MOVE_MIN_USD } from "@/lib/onboarding";
import { WalletJourneyWelcome } from "@/components/wallet-journey";
import { startFreshBitcoinDeposit } from "@/lib/wallet-journey";
import { walletStage } from "@/lib/explore-state";
import { showTestVaultWelcome } from "@/lib/test-account";
import { VisitorWallet } from "@/components/visitor-views";
import { ResumeDepositHost } from "@/components/resume-deposit-host";
import { DobleShortcut as DobleShortcutBase } from "@/components/wallet-hero-shortcuts";
import { WeeklyAd as WeeklyAdBase } from "@/components/weekly-ad";
import { ActionTile, WalletActionGrid } from "@/components/wallet-action-grid";
import { WalletReserve } from "@/components/wallet-reserve";

import { IncomingFunds } from "./incoming-funds";
import { BuyUsdc } from "@/components/buy-usdc";
import { InstallAppBanner as InstallAppBannerBase } from "@/components/install-app";
import { GasRefillCard } from "@/components/gas-refill-card";
import { PendingClaims as PendingClaimsBase } from "@/components/pending-claims";
import { WalletPositions, WalletRangeBanner as WalletRangeBannerBase } from "@/components/wallet-positions";
import { usePositionRows } from "@/hooks/use-position-rows";
import { WalletOpenPredictions as WalletOpenPredictionsBase } from "@/components/open-predictions";
import { ReportProblem } from "@/components/report-problem";
import { usePredictRefunds } from "@/lib/predict-refunds-query";
import { usePredictPositions } from "@/lib/predict-positions-query";
import { positionWon } from "@/lib/predict";

// Opening a card or tapping a button redraws this screen; sections whose inputs did not change are skipped so the tap answers quickly.
const PendingClaims = memo(PendingClaimsBase);
const WeeklyAd = memo(WeeklyAdBase);
const InstallAppBanner = memo(InstallAppBannerBase);
const TelegramAlerts = memo(TelegramAlertsBase);
const DobleShortcut = memo(DobleShortcutBase);
const WalletOpenPredictions = memo(WalletOpenPredictionsBase);
const WalletGiftPreview = memo(WalletGiftPreviewBase);
const ActivityView = memo(ActivityViewBase);
const AdvancedAutopilot = memo(AdvancedAutopilotBase);
const WalletRangeBanner = memo(WalletRangeBannerBase);
const NO_ROWS: never[] = [];
const openAdvanced = () => { const panel = document.getElementById("wallet-advanced"); if (panel instanceof HTMLDetailsElement) { panel.open = true; panel.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); } };

export function WalletPanel() {
  const t = useT();
  const { lang } = useI18n();
  const session = useBovedaSession();
  const address = session.walletAddress;
  const [depositRequest, setDepositRequest] = useState(0);
  const queryClient = useQueryClient();
  const [depositPending, setDepositPending] = useState(false);
  // No fixed clock: read on entry, on returning to the screen, after operations and on manual refresh (idle polling only spent provider requests).
  const vaults = useRealWallet(address);
  const refunds = usePredictRefunds(address);
  const vaultPositions = vaults.data?.success ? vaults.data.data.positions : [];
  const { rows: vaultRows, capital, knownCapital, loading: pricesLoading, totalFees, change24h } = usePositionRows(vaultPositions);
  const [movePeriod, setMovePeriodRaw] = useState<1 | 7 | 30>(1);
  const [posOpen, setPosOpen] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);
  useEffect(() => { try { const v = Number(localStorage.getItem("boveda:move-period")); if (v === 7 || v === 30) setMovePeriodRaw(v); } catch { /* ignore */ } }, []);
  const setMovePeriod = (v: 1 | 7 | 30) => { setMovePeriodRaw(v); try { localStorage.setItem("boveda:move-period", String(v)); } catch { /* ignore */ } };
  // Include today's unfinished candle and the 48-hour tolerance before the 30-day cutoff.
  const dailyQ = useQueries({ queries: vaultRows.map((r) => ({ queryKey: ["pool-daily", r.pool, 34], queryFn: ({ signal }: { signal: AbortSignal }) => fetchDailyCloses(r.pool ?? "", 34, signal), enabled: movePeriod > 1 && Boolean(r.pool), staleTime: 10 * 60_000, retry: 1 })) });
  const changeN = movePeriod === 1 ? change24h : (() => {
    const now = Date.now();
    let sum = 0, counted = 0;
    for (let i = 0; i < vaultRows.length; i++) {
      const row = vaultRows[i];
      const q = dailyQ[i];
      if (!row || !row.pool) continue;
      // Still loading: wait. Settled without enough history (younger vault, busy source): that vault is left out instead of blanking the whole total.
      if (q?.isPending) return null;
      const v = changeOverDaysUsd(row.p.tokenAmount, row.price, q?.data, movePeriod, now);
      if (v === null) continue;
      sum += v; counted++;
    }
    return counted > 0 ? sum : null;
  })();
  const liveRate = vaultRows.reduce((s, r) => s + (r.p.locked || r.p.outOfRange ? 0 : earningRatePerMs(r.value, r.apr)), 0);
  // Accumulated vault earnings count in the total (they are the person's money); won-but-unclaimed prizes stay apart.
  const predict = usePredictPositions(address);
  const unclaimedPrizes = (predict.data ?? []).filter((p) => p.status !== "open" && positionWon(p) === true).reduce((s, p) => s + Number(p.payoutMicro || "0") / 1e6, 0);
  const unclaimed = totalFees + unclaimedPrizes;
  // Hold the last known vault value while prices refresh so the total never drops to cash only.
  const lastWorking = useRef<number | null>(null);
  const liveWorking = vaultPositions.length > 0 ? capital : 0;
  if (liveWorking !== null) lastWorking.current = liveWorking;
  // If a price stays unavailable after lookups settle, show the known part instead of loading forever.
  const partialWorking = liveWorking === null && lastWorking.current === null && !pricesLoading;
  const working = liveWorking ?? lastWorking.current ?? (pricesLoading ? null : knownCapital);
  const balances = { ...vaults, data: walletBalances(vaults.data) };
  const extraTokens = EXTRA_TOKENS;
  const extra = useWalletTokens(address);
  // Wallets that brought their own SOL or coins skip the new-user layout and use the app right away.
  // First deposit pending: Billetera shows only the balance, the actions and the way back to it.
  const firstDepositFocus = depositPending && vaultPositions.length === 0;
  const stage = walletStage({ usdcMicro: balances.data?.usdc, solLamports: balances.data?.sol, vaultCount: vaultPositions.length, vaultsLoading: vaults.isLoading, otherTokens: extra.data });
  const testVaultWelcome = showTestVaultWelcome(session, vaultPositions.length, Boolean(vaults.data?.success && vaults.data.data.positionsComplete && !vaults.isPlaceholderData));
  const exploring = testVaultWelcome || (session.beginnerGuides === true && stage === "explorer");
  // Own-wallet accounts: Sofía leads key → email → first vault, and tracking offers wait until that vault exists.
  const advancedJourney = advancedJourneyActive(session.advancedSetup, vaultPositions.length);
  const activateReserve = () => { if (address && startFreshBitcoinDeposit(address)) setDepositRequest((value) => value + 1); };
  const hidePromos = exploring || advancedJourney || stage === "returning" || firstDepositFocus;
  const swapBalances: Record<string, bigint | undefined> = { SOL: balances.data?.sol, USDC: balances.data?.usdc, ...(extra.data ?? {}) };
  const [swapFrom, setSwapFrom] = useState({ key: 0, from: "USDC", amount: "" });
  const [tab, setTab] = useState<"send" | "swap">("swap");
  const [asset, setAsset] = useState<WalletAsset>("USDC");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [buyOpen, setBuyOpen] = useState(0);
  const [receiveOpen, setReceiveOpen] = useState(false);

  const [sheet, setSheet] = useState(false);
  const [converting, setConverting] = useState(false);
  const [sent, setSent] = useState<{ amount: string; asset: WalletAsset; to: string; sig: string } | null>(null);
  const [swapReady, setSwapReady] = useState(false);
  const [kept, setKept] = useState(false);
  const [hidden, setHidden] = useHideBalances();
  const [contacts] = useContacts();
  const prices = useWalletPrices();
  useEffect(() => { const f = new URLSearchParams(window.location.search).get("swap"); if (f === "SOL" || f === "USDC") { setTab("swap"); setSwapFrom((v) => ({ key: v.key + 1, from: f, amount: "" })); window.history.replaceState(null, "", "/wallet"); setSheet(true); } }, []);
  useEffect(() => { const c = new URLSearchParams(window.location.search).get("convert"); if (c && /^\d+(\.\d+)?$/.test(c)) { setTab("swap"); setSwapFrom((v) => ({ key: v.key + 1, from: "SOL", amount: c })); window.history.replaceState(null, "", "/wallet"); setSheet(true); } }, []);


  // Hooks stay above the early returns. Sube/Baja prizes and refunds land as JupUSD: convert them silently to available dollars so the next round can use them.
  const autoJup = useRef(false);
  useEffect(() => {
    const bal = extra.data?.["JupUSD"];
    if (!address || autoJup.current || converting) return;
    const key = `boveda:auto-jupusd:${address}`;
    void import("@/lib/sweep-leftovers").then(async ({ autoJupUsdDue, sweepLeftovers }) => {
      let last: number | null = null; try { const v = Number(sessionStorage.getItem(key)); last = v > 0 ? v : null; } catch { /* ignore */ }
      if (autoJup.current || !autoJupUsdDue(bal, last, Date.now())) return;
      autoJup.current = true;
      try { sessionStorage.setItem(key, String(Date.now())); } catch { /* ignore */ }
      try { const r = await sweepLeftovers(address, session.signAndSend, undefined, ["JupUSD"]); if (r.converted > 0) { void queryClient.invalidateQueries({ queryKey: ["real-solana", address] }); void extra.refetch(); } }
      catch { /* silent: the balance still counts in the total and is retried later */ }
      finally { autoJup.current = false; }
    });
  }, [address, extra.data, converting]); // eslint-disable-line react-hooks/exhaustive-deps

  const pollWallet = useCallback(() => { void balances.refetch({ cancelRefetch: false }); }, [balances.refetch]); // eslint-disable-line react-hooks/exhaustive-deps
  // Visitors without an account see the same Billetera at $0; money buttons open the 3-step sign-in.
  if (!session.authenticated) return <VisitorWallet />;
  if (!address) return session.creatingWallet ? <p className="flex items-center gap-2 text-muted-foreground"><RefreshCw size={16} className="animate-spin" />{t("Activando tu billetera digital…")}</p> : <p className="text-muted-foreground">{t("Todavía no hay una wallet conectada a tu cuenta.")}</p>;

  const balance = swapBalances[asset];
  const units = toBaseUnits(amount, asset);
  const max = balance === undefined ? 0n : spendable(balance, asset);
  const amountError = amount && (!units ? t("Monto no válido") : units > max ? t("Saldo insuficiente") : null);
  const destinationIssue = tab === "send" && to ? sendDestinationIssue(address, to) : null;
  const toError = destinationIssue === "self" ? t(SELF_SEND_ERROR) : destinationIssue === "invalid" ? t("Dirección no válida") : null;
  const reset = () => { setAmount(""); setTo(""); };
  const refresh = () => { if (address) balanceRefresh(queryClient).refresh(address); };
  const fail = (e: unknown) => setMessage(e instanceof Error ? e.message : t("No se pudo completar la operación."));

  async function send() {
    if (!units || amountError || toError || !to) return;
    setBusy(true); setMessage(null);
    if (!address) return;
    try {
      const sig = await session.signAndSend(await buildTransfer({ from: address, to, asset, amount: units }));
      setSent({ amount, asset, to, sig }); reset(); refresh();
    } catch (e) { fail(e); } finally { setBusy(false); }
  }
  async function swap(quote: SwapQuote) {
    if (!address || busy) return;
    setBusy(true); setMessage(null);
    try {
      const bytes = await buildSwap(address, quote);
      await session.signAndSend(bytes);
      refresh();
      void queryClient.invalidateQueries({ queryKey: ["real-solana", address] });
      void queryClient.invalidateQueries({ queryKey: ["wallet-activity", address] });
    } catch (e) { fail(e); throw e; } finally { setBusy(false); }
  }

  // One tap: every extra coin (prize/refund dollars, vault leftovers) → USDC, no Bóveda Market fee. SOL is the network reserve and is never sold.
  async function convertPayouts() {
    if (!address || converting) return;
    setConverting(true);
    try {
      const { sweepLeftovers } = await import("@/lib/sweep-leftovers");
      const r = await sweepLeftovers(address, session.signAndSend);
      if (r.converted === 0 && r.failed.length === 0) throw new Error(t("No hay ganancias pendientes por recuperar."));
      if (r.converted > 0) notify("success", t("¡Listo! Tus dólares recuperados ya están disponibles"), `+$${(Number(r.usdc) / 1e6).toFixed(2)} ${t("sumados a tu balance disponible")}`);
      if (r.failed.length) notify("error", t("No se pudo pasar a disponibles"), r.failed.join(", "));
      if (r.converted > 0 && address) balanceRefresh(queryClient).refresh(address, true); void extra.refetch();
    } catch (e) { notify("error", t("No se pudo pasar a disponibles"), e instanceof Error ? e.message : undefined); }
    finally { setConverting(false); }
  }


  // JupUSD (prediction payouts and refunds of unfilled orders) is a 1:1 dollar: count it so the total never looks short.
  // A recent refunded Sube/Baja order is named as such so the user knows their money came back.
  const refundReady = (refunds.data ?? []).length > 0;
  // «Balance total» counts everything the account owns: dollars, vaults, the network reserve and every other held coin.
  // Every held coin counts in «Balance total» (user rule); they just never get their own balance button here.
  const held = walletExtrasUsd(balances.data?.sol, extraTokens.map((x) => ({ symbol: x.symbol, decimals: x.decimals, raw: extra.data?.[x.symbol] })), prices.data ?? {});
  const fmt = (v: number, d = 2) => v.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: d });
  const openSwap = (from: string, amount = "") => { setTab("swap"); setSent(null); setMessage(null); setSwapFrom((v) => ({ key: v.key + 1, from, amount })); setSheet(true); };
  const openSend = (a: WalletAsset) => { setTab("send"); setSent(null); setMessage(null); setAsset(a); setSheet(true); };
  const decimals = swapToken(asset).decimals;
  const setPct = (pct: bigint) => {
    const value = max * pct / 100n;
    const scale = 10n ** BigInt(decimals);
    const fraction = (value % scale).toString().padStart(decimals, "0").replace(/0+$/, "");
    setAmount(`${value / scale}${fraction ? `.${fraction}` : ""}`);
  };

  const sync = balanceRefresh(queryClient);
  const walletPending = balances.isPending || balances.isFetching || vaults.isPending || vaults.isFetching || vaults.isPlaceholderData || extra.isPending || prices.isPending || pricesLoading || working === null || Boolean(vaults.data?.success && !vaults.data.data.positionsComplete);
  useEffect(() => {
    sync.setViewPending(address, "wallet", walletPending);
    return () => sync.setViewPending(address, "wallet", null);
  }, [sync, address, walletPending]);
  return <InitialSyncVeil key={address} pending={walletPending}><div className="mx-auto max-w-2xl space-y-5">
    <div className="flex items-center justify-between gap-3">
      <h1 className="font-display text-3xl font-semibold">{t("Billetera")}</h1>
      <ReportProblem trigger={(open) => <button type="button" onClick={open} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"><LifeBuoy size={14} className="text-primary" />{t("Reportar")}</button>} />
    </div>
    <ResumeDepositHost depositRequest={depositRequest} key={address} vaultIds={vaultPositions.map((p) => p.vaultId)} positionsComplete={Boolean(vaults.data?.success && vaults.data.data.positionsComplete && !vaults.isPlaceholderData)} wallet={address} usdc={balances.data?.usdc} checkedAt={balances.dataUpdatedAt} onClose={() => void queryClient.invalidateQueries({ queryKey: ["real-solana", address] })} onPoll={pollWallet} onPending={setDepositPending} idle={<GasRefillCard sol={balances.data?.sol} usdc={balances.data?.usdc} onDone={() => void queryClient.invalidateQueries({ queryKey: ["real-solana", address] })} />} />
    {/* New accounts at $0 keep the welcome; the install reminder is skipped. */}
    {exploring && !firstDepositFocus && <WalletJourneyWelcome visitor={false} onActivate={activateReserve} />}
    {!exploring && advancedJourney && !firstDepositFocus && !vaults.isLoading && <AdvancedJourneyWelcome onActivate={activateReserve} />}
    <PendingClaims />
    <WalletRangeBanner wallet={address} />

    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{vaultPositions.length > 0 || held.total >= 0.01 ? t("Balance total") : t("Balance en USDC")}</p><Button variant="ghost" size="sm" onClick={() => { void balances.refetch({ cancelRefetch: false }); void extra.refetch({ cancelRefetch: false }); void prices.refetch(); void queryClient.invalidateQueries({ queryKey: ["predict-positions", address] }); }} aria-label={t("Actualizar")}><RefreshCw size={16} /></Button></div>
      <div className="mt-1 flex items-center gap-2">{balances.data?.usdc !== undefined && (hidden || working !== null) ? <p className="font-display text-4xl">{hidden ? MASK : <AnimatedMoney value={balanceTotalUsd({ cashUsd: Number(balances.data.usdc) / 1e6, heldUsd: held.total, vaultsUsd: working ?? 0, feesUsd: totalFees })} ratePerMs={liveRate} />}</p> : <BalanceLoading />}<button type="button" onClick={() => setHidden(!hidden)} aria-label={hidden ? t("Mostrar saldos") : t("Ocultar saldos")} className="rounded-full p-2 text-muted-foreground hover:bg-muted">{hidden ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
      {(() => {
        if (hidden || balances.data?.usdc === undefined || working === null) return null;
        const total = balanceTotalUsd({ cashUsd: Number(balances.data.usdc) / 1e6, heldUsd: held.total, vaultsUsd: working, feesUsd: totalFees });
        const move = vaultPositions.length > 0 ? changeN : null;
        const base = move !== null ? total - move : 0;
        const pct = move !== null && base > 0 ? (move / base) * 100 : null;
        const up = (move ?? 0) >= 0;
        if (move === null && vaultPositions.length === 0) return null;
        return <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
          {move !== null ? <span className={`font-medium ${up ? "text-success" : "text-destructive"}`}>{up ? "+" : "-"}${fmt(Math.abs(move))}{pct !== null && ` (${up ? "+" : "-"}${Math.abs(pct).toFixed(2)}%)`} </span> : <span className="text-muted-foreground">—</span>}
          {vaultPositions.length > 0 && <Dialog open={periodOpen} onOpenChange={setPeriodOpen}><DialogTrigger asChild><button type="button" aria-label={t("Periodo")} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold">{movePeriod === 1 ? "24 h" : `${movePeriod} d`}<ChevronDown size={12} aria-hidden /></button></DialogTrigger>
            <ActionSheetContent closeLabel={t("Cerrar")}><DialogHeader><DialogTitle>{t("Periodo")}</DialogTitle></DialogHeader><div className="grid gap-2 px-4 pb-6">{([1, 7, 30] as const).map((d) => <button key={d} type="button" aria-pressed={movePeriod === d} onClick={() => { setMovePeriod(d); setPeriodOpen(false); }} className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${movePeriod === d ? "border-primary bg-primary/10 text-primary" : "border-border"}`}>{d === 1 ? "24 h" : `${d} d`}{movePeriod === d && <CheckCircle2 size={16} />}</button>)}</div></ActionSheetContent></Dialog>}
        </div>;
      })()}
      {balances.data && balances.data.usdc === 0n && balances.data.sol === 0n && working === 0 ? <p role="status" className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"><RefreshCw size={12} className="animate-spin" />{t("Comprobando llegada de fondos…")}</p> : null}
      {vaultPositions.length > 0 && balances.data?.usdc !== undefined && <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
        <span className="inline-flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-muted px-2 py-2"><span className="text-muted-foreground">{t("Disponible")}</span> <span className="font-medium">{hidden ? MASK : `$${fmt(Number(balances.data.usdc) / 1e6)}`}</span></span>
        <Link to="/portfolio" className="inline-flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-primary/10 px-2 py-2 text-primary"><span>{t("Trabajando")}</span> <span className="font-medium">{hidden ? MASK : working === null ? <BalanceLoading compact /> : `$${fmt(working)}`}</span></Link>
        <WalletReserve value={balances.data.sol === 0n || (Number.isFinite(prices.data?.["SOL"]) && (prices.data?.["SOL"] ?? 0) > 0) ? held.reserve : null} hidden={hidden} />
        {balances.data.usdc >= 20_000_000n && <Link to="/app" className="reinvest-attn relative col-span-3 inline-flex min-h-11 w-fit items-center gap-1 overflow-hidden rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-medium text-primary transition-colors hover:bg-primary/15"><ArrowLeft size={14} strokeWidth={2.75} aria-hidden />{t("Reinvertir")}</Link>}
      </div>}
      {(vaults.isLoading || (vaultPositions.length > 0 && pricesLoading && totalFees === 0)) && <SyncPill />}
      {unclaimedPrizes >= 0.01 && <Link to="/portfolio" className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs text-primary"><Gift size={12} aria-hidden />{t("Por reclamar")}: <span className="font-semibold">{hidden ? MASK : `+$${fmt(unclaimedPrizes)}`}</span></Link>}
      {vaultPositions.length > 0 && working === null && <p className="mt-1 text-xs text-muted-foreground">{t("Calculando el valor de tus bóvedas…")}</p>}
      {vaultPositions.length > 0 && partialWorking && <p className="mt-1 text-xs text-muted-foreground"><RefreshCw size={12} className="mr-1 inline animate-spin align-[-1px]" />{t("Buscando el precio de algunas bóvedas; el total se actualiza solo.")}</p>}
      <button type="button" aria-label={t("Copiar dirección")} onClick={() => { void navigator.clipboard.writeText(address).then(() => { setCopied(true); notify("success", t("Dirección copiada")); setTimeout(() => setCopied(false), 2000); }).catch(() => setReceiveOpen(true)); }} className="mt-2 inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground hover:text-foreground"><code>{address.slice(0, 4)}…{address.slice(-4)}</code>{copied ? <CheckCircle2 size={12} className="text-primary" /> : <Copy size={12} />}</button>
      {buyOpen ? <BuyUsdc className="mt-5" auto={buyOpen} /> : null}
      {balances.error && <p className="mt-2 text-sm text-destructive">{(balances.error as Error).message}</p>}
    </section>


    <WalletActionGrid onQr={() => setReceiveOpen(true)}>
      <ActionTile icon={CreditCard} label={t("Comprar USDC")} onClick={() => setBuyOpen((v) => v + 1)} />
      <OfframpButton wallet={address} trial={false} reserveUsd={balances.data && (balances.data.sol === 0n || prices.data?.["SOL"]) ? held.reserve : null} trigger={(open) => <ActionTile icon={Banknote} label={t("Retirar al banco")} onClick={open} />} />
      <ActionTile icon={Vault} label={t("Mis Bóvedas")} to="/portfolio" />
      <ActionTile icon={Send} label={t("Transferir")} onClick={() => openSend("USDC")} />
      <ActionTile icon={ArrowLeftRight} label={t("DEX")} onClick={() => openSwap("USDC")} />
      <ActionTile icon={Gift} label={t("Regalar")} to="/invita" />
    </WalletActionGrid>

    {/* Promotions and reminders sit below the actions so balance and buttons stay in the phone's first view. */}
    {!firstDepositFocus && <WalletGiftPreview banner />}
    {!hidePromos && <WeeklyAd />}
    {!hidePromos && <InstallAppBanner />}
    {!firstDepositFocus && !advancedJourney && <AdvancedAutopilot reminder onOpen={openAdvanced} />}
    {session.beginnerGuides !== true && !firstDepositFocus && !advancedJourney && <TelegramAlerts />}
    {!firstDepositFocus && <DobleShortcut />}

    {address === AFFILIATE_PAYOUT_WALLET && <Link to="/invita" hash="tesoreria" className="flex items-center gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4 hover:bg-primary/15">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><ShieldCheck size={20} aria-hidden /></span>
      <span className="min-w-0 flex-1"><span className="block font-display text-base font-semibold">{t("Panel de Tesorería")}</span><span className="block text-xs text-muted-foreground">{t("Intereses, pagos a afiliados, códigos VIP y Telegram")}</span></span>
      <ChevronRight size={16} className="shrink-0 text-muted-foreground" aria-hidden />
    </Link>}


    <ReportProblem />
    <WalletOpenPredictions />

    <Dialog open={sheet} onOpenChange={(o) => { if (!o && busy) return; if (!o && !kept && !sent && (tab === "swap" ? swapReady : Boolean(units && !amountError && to && !toError))) { setKept(true); return; } setSheet(o); if (!o) { setSent(null); setMessage(null); setKept(false); } }}>
      <ActionSheetContent closeLabel={t("Cerrar")} onInteractOutside={(e) => { if (busy) e.preventDefault(); }}>
      {kept ? <FundsKeptCard where="wallet" onDone={() => { setKept(false); setSheet(false); setSent(null); setMessage(null); }} /> : <>
      <DialogHeader className="pr-10 text-left"><DialogTitle className="font-display text-xl">{tab === "swap" ? t("Cambiar") : t("Enviar")}</DialogTitle><DialogDescription className="hidden sm:block">{tab === "swap" ? t("Cambia entre tus monedas sin comisión de Bóveda Market.") : t("Envía tus monedas compatibles a otra billetera.")}</DialogDescription></DialogHeader>
      {!sent && <div role="tablist" className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">{([["swap", ArrowLeftRight, t("Cambiar")], ["send", Send, t("Enviar")]] as const).map(([k, Icon, label]) => <button key={k} type="button" role="tab" aria-selected={tab === k} disabled={busy} onClick={() => { setTab(k); setMessage(null); }} className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium transition-colors ${tab === k ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}><Icon size={15} />{label}</button>)}</div>}
      {sent ? <ActionSuccess destination={null} title={t("Envío realizado")} amount={{ value: sent.amount, unit: sent.asset }} body={t("Tu saldo se actualizará en unos segundos.")} details={[{ label: t("Operación"), value: t("Envío") }, { label: t("Destino"), value: `${sent.to.slice(0, 4)}…${sent.to.slice(-4)}` }, { label: t("Servicio Bóveda Market"), value: "0" }]} signature={sent.sig} onClose={() => { setSent(null); setSheet(false); }} />
      : tab === "swap" ? <WalletSwap key={swapFrom.key} balances={swapBalances} initialFrom={swapFrom.from} initialAmount={swapFrom.amount} busy={busy} onConfirm={swap} sheet onReadyChange={setSwapReady} /> : <div className="space-y-4">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <WalletTokenPicker value={asset} balances={swapBalances} disabled={busy} label={t("Moneda que envías")} onChange={(a) => { setAsset(a); setAmount(""); }} />
          <p className="min-w-0 break-words text-right text-xs text-muted-foreground">{t("Disponible")}: {balance !== undefined ? fmt(Number(max) / 10 ** decimals, 6) : "—"}</p>
        </div>
        <div><label className="text-xs text-muted-foreground">{t("Dirección de destino")}</label><Input className="mt-1" placeholder={t("Pega la dirección aquí")} value={to} onChange={(e) => setTo(e.target.value.trim())} />
          {contacts.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{contacts.map((c) => <button key={c.address} type="button" onClick={() => setTo(c.address)} className={`rounded-full border px-3 py-1 text-xs ${to === c.address ? "border-primary bg-primary/10" : "border-border"}`}>{c.name} · {c.address.slice(0, 4)}…{c.address.slice(-4)}</button>)}</div>}
          {toError ? <p className="mt-1 text-sm text-destructive">{toError}</p> : to && <p className="mt-1 flex items-center gap-1 text-xs text-success"><CheckCircle2 size={12} />{t("Dirección válida")}: {to.slice(0, 4)}…{to.slice(-4)}</p>}</div>
        <div><label className="text-xs text-muted-foreground">{t("Monto")}</label><TapAmount className="mt-1" label={t("Monto")} suffix={asset} value={amount} onChange={(v) => setAmount(v.replace(",", ".").replace(/[^\d.]/g, ""))} />
          <div className="mt-2 grid grid-cols-4 gap-2">{([25n, 50n, 75n, 100n] as const).map((p) => <Button key={String(p)} size="sm" variant="outline" onClick={() => setPct(p)}>{p === 100n ? t("Máx") : `${p}%`}</Button>)}</div>
          {amountError && <p className="mt-1 text-sm text-destructive">{amountError}</p>}{asset === "SOL" && <p className="mt-1 text-xs text-muted-foreground">{t("Guardamos 0.01 SOL para pagar los costos de red.")}</p>}</div>
        {units && !amountError && to && !toError && <div className="rounded-xl bg-muted p-3 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">{t("Envías")}</span><span>{amount} {asset}</span></div><div className="flex justify-between"><span className="text-muted-foreground">{t("Servicio Bóveda Market")}</span><span>0</span></div><div className="flex justify-between"><span className="text-muted-foreground">{t("Destino")}</span><code>{to.slice(0, 4)}…{to.slice(-4)}</code></div></div>}
        <p className="text-xs text-muted-foreground">{t("Revisa bien la dirección: los envíos no se pueden revertir. Bóveda Market no cobra comisión por enviar.")}</p>
        <Button className="w-full" disabled={busy || !units || !!amountError || !to || !!toError} onClick={() => void send()}>{busy ? t("Procesando…") : t("Revisar y firmar envío")}</Button>
      </div>}
      {message && <SignalErrorCard message={message} />}
      </>}
      </ActionSheetContent>
    </Dialog>

    {vaultPositions.length > 0 && <Dialog open={posOpen} onOpenChange={setPosOpen}><DialogTrigger asChild><button type="button" className="flex w-full items-center justify-between gap-2 rounded-2xl border border-border bg-card p-4 text-left"><span className="font-display text-base font-semibold">{t("Posiciones abiertas")} · {vaultPositions.length}</span><ChevronDown size={18} className="shrink-0 text-muted-foreground" aria-hidden /></button></DialogTrigger>
      <ActionSheetContent closeLabel={t("Cerrar")}><DialogHeader><DialogTitle>{t("Posiciones abiertas")}</DialogTitle></DialogHeader><div className="max-h-[75vh] overflow-y-auto px-4 pb-6"><WalletPositions wallet={address} bare /></div></ActionSheetContent></Dialog>}

    <ActivityView trial={false} wallet={address} rows={NO_ROWS} heading="Actividad de mi billetera" level={2} collapsed />

    <details id="wallet-advanced" className="group rounded-2xl border border-border bg-card p-5">
      <summary className="flex cursor-pointer list-none items-center justify-between font-display text-lg"><span className="flex items-center gap-2"><ShieldAlert size={18} />{t("Avanzado")}</span><ChevronDown size={18} className="transition-transform group-open:rotate-180" /></summary>
      <div className="mt-3"><AdvancedAutopilot /></div>
      {isCustomAutopilotWallet(address) && <div className="mt-3"><CustomPositions wallet={address} /></div>}
      {session.switchWallet && <div className="mt-4"><h4 className="flex items-center gap-2 font-medium"><RefreshCw size={16} />{lang === "en" ? "Use a different wallet" : "Usar otra billetera"}</h4>
        <p className="mt-2 text-sm text-muted-foreground">{lang === "en" ? "This session belongs to the wallet you signed in with. To use another one, sign out here and choose it when you come back in." : "Esta sesión pertenece a la billetera con la que entraste. Para usar otra, cierra sesión aquí y elígela al volver a entrar."}</p>
        <Button className="mt-3" variant="outline" onClick={() => void session.switchWallet?.().catch(fail)}>{lang === "en" ? "Sign out and switch wallet" : "Cerrar sesión y cambiar billetera"}</Button></div>}
      <h4 className="mt-4 flex items-center gap-2 font-medium"><KeyRound size={16} />{t("Tu llave privada")}</h4>
      {session.exportWallet ? <>
        <p className="mt-2 text-sm text-muted-foreground">{t("Puedes ver y copiar tu llave privada para usar esta wallet en otra app. Quien tenga esta llave controla tus fondos: nunca la compartas.")}</p>
        <Button className="mt-3" variant="outline" onClick={() => void session.exportWallet?.().catch(fail)}>{t("Ver mi llave privada")}</Button>
      </> : <p className="mt-2 text-sm text-muted-foreground">{t("Tu wallet externa (Phantom o Jupiter) guarda tu llave. Puedes verla desde esa app.")}</p>}
      <Link to={guideHref("/guias/verificar-posicion-meteora", lang)} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-primary underline underline-offset-4"><span>{lang === "en" ? "Verify your DeFi position: advanced guide" : "Verifica tu posición en DeFi: guía avanzada"}</span><ChevronRight size={16} className="shrink-0" aria-hidden /></Link>
    </details>

    <Dialog open={receiveOpen} onOpenChange={setReceiveOpen}>
      <ActionSheetContent closeLabel={t("Cerrar")} className="sm:max-w-sm">
        <DialogHeader className="pr-10 text-left"><DialogTitle className="font-display text-xl">{t("Recibir fondos")}</DialogTitle></DialogHeader>
        <IncomingFunds onClose={() => setReceiveOpen(false)} />
      </ActionSheetContent>
    </Dialog>
  </div></InitialSyncVeil>;
}
