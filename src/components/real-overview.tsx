import { CoinArrivalCard } from "@/components/coin-arrival";
import { InitialSyncVeil } from "@/components/initial-sync-veil";
import { HarvestAllDialog, type HarvestTarget } from "@/components/harvest-all-dialog";
import { decimalToUnits } from "@/lib/onboarding";
import { vaultSkin } from "@/components/vault-skin";
import { MigrateBanner } from "./migrate-banner";
import { LoginSheet } from "./login-nudge";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { balanceRefresh } from "@/lib/balance-refresh";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { poolYieldOptions } from "@/lib/pool-yield";
import { CHAIN_POOLS, isOperableVault, type OperableVault } from "@/lib/solana-data";
import { isMigratableVault } from "@/lib/migrate";
import { Plus } from "lucide-react";
import { PoweredBy } from "@/components/powered-by";
import { TokenIcon, hasTokenLogo } from "@/components/token-icon";
import { HotVaultCard } from "@/components/hot-vault-card";
import { useT, useI18n } from "@/lib/i18n";
import { BookOpen, ChevronRight } from "lucide-react";
import { guidesIndexHref } from "@/components/guide-layout";
import { RefreshCw } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useRealWallet } from "@/hooks/use-real-wallet";
import { usePositionRows } from "@/hooks/use-position-rows";
import { Button } from "@/components/ui/button";
import { NeonLoader, Skeleton } from "@/components/neon-loader";
import { VAULTS, OPERATOR_PILOT_VAULTS, findVault, pilotVaultVisible, vaultRank, type Vault } from "@/lib/vaults";
import { isPilotOperatorSession } from "@/lib/operators";
import { Suspense, useCallback, useEffect, useState } from "react";

import { peekSessionPendingDeposit, savePendingDeposit, clearPendingDeposit, clearResumeDeposit, depositPausedInTab, discardCompletedDeposit } from "@/lib/resume-deposit";
import { lazyWithReload } from "@/lib/lazy-reload";
import { DepositSimulation } from "@/components/deposit-simulation";
import { StrategyDeposit } from "@/components/strategy-deposit";
import { StrategyPortfolio } from "@/components/strategy-portfolio";
import { STRATEGY_ID } from "@/lib/strategies";
import { readStrategyJournal } from "@/lib/strategy-flow";
import { useStrategyPairs } from "@/hooks/use-strategy-pairs";
import { pairedAddresses } from "@/lib/strategy-pairs";
import { WithdrawalSimulation } from "@/components/withdrawal-simulation";
import { PoolYield } from "@/components/pool-yield";
import { HarvestDialog } from "@/components/harvest-dialog";
import { RealPositions, PortfolioEmpty, VaultMiniCards } from "@/components/real-positions";
import { VisitorBtcChart } from "@/components/visitor-btc-chart";
import { walletStage } from "@/lib/explore-state";
import { StartGuide } from "@/components/start-guide";
import { OpenPredictions, useOpenPredictions } from "@/components/open-predictions";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
const PortfolioSummary = lazyWithReload(() => import("./portfolio-summary").then((module) => ({ default: module.PortfolioSummary })));
const RealPortfolioPanel = lazyWithReload(() => import("./real-portfolio-panel").then((module) => ({ default: module.RealPortfolioPanel })));

import { useAutopilot } from "@/components/autopilot-toggle";
import { showManualCompound } from "@/lib/autopilot";
import { VaultCatalogWelcome, WalletJourneyWelcome } from "@/components/wallet-journey";
import { SofiaGuide } from "@/components/sofia-guide";
import { saveVaultTourReturn, takeVaultTourReturn } from "@/lib/vault-tour-return";
import { BITCOIN_CARD_ACTIVE_STEPS, BITCOIN_CARD_STEPS } from "@/lib/sofia-guide";
import { startIntent } from "@/lib/coin-arrival";
import { BITCOIN_START_AMOUNT, clearWalletJourney, readWalletJourney } from "@/lib/wallet-journey";
export function RealOverview({ walletAddress, onDetails, portfolioOnly = false }: { walletAddress: string | null; onDetails: (vault: Vault) => void; portfolioOnly?: boolean }) {
  const t = useT();
  const { lang } = useI18n();
  const navigate = useNavigate();
  const manualCompound = showManualCompound(useAutopilot().status?.failures);
  const [simulationVault, setSimulationVault] = useState<Vault | null>(null);
  const [strategyOpen, setStrategyOpen] = useState(false);
  const [addTo, setAddTo] = useState<string | null>(null);
  const [withdrawal, setWithdrawal] = useState<{ position?: string; vaultId: OperableVault; migrateTo?: Vault; rotate?: boolean } | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [migrating, setMigrating] = useState(false);
  const session = useBovedaSession();
  const [summarySync, setSummarySync] = useState<{ wallet: string | null; pending: boolean } | null>(null);
  const onSummaryPendingChange = useCallback((pending: boolean) => {
    setSummarySync({ wallet: walletAddress, pending });
  }, [walletAddress]);
  const [loginFor, setLoginFor] = useState<Vault | null>(null);
  const vaultYields = useQueries({ queries: VAULTS.map((v) => poolYieldOptions(v.pool)) });
  const aprs = Object.fromEntries(VAULTS.map((v, i) => [v.id, vaultYields[i]?.data?.apr ?? null]));
  const migrate = (p: import("@/lib/solana-data").ChainPosition, target: Vault, rotate = false) => { if (walletAddress && isOperableVault(p.vaultId) && isOperableVault(target.id) && target.id !== p.vaultId && !p.locked) setWithdrawal({ position: p.address, vaultId: p.vaultId, migrateTo: target, ...(rotate ? { rotate: true } : {}) }); };
  const [harvest, setHarvest] = useState<{ position: string; vaultId: OperableVault; compound?: boolean } | null>(null);
  const [harvestAll, setHarvestAll] = useState<HarvestTarget[] | null>(null);
  const [unavailableAction, setUnavailableAction] = useState<"harvest" | "exit" | null>(null);
  function openPositionAction(position: import("@/lib/solana-data").ChainPosition, action: "harvest" | "exit" | "compound") {
    const vaultId = position.vaultId;
    const authorized = Boolean(walletAddress) && isOperableVault(vaultId);
    if (!authorized || !isOperableVault(vaultId) || (action === "exit" && position.locked) || (action === "compound" && position.outOfRange)) {
      setUnavailableAction(action === "exit" ? "exit" : "harvest");
      return;
    }
    if (action !== "exit") setHarvest({ position: position.address, vaultId, compound: action === "compound" });
    else setWithdrawal({ position: position.address, vaultId });
  }
  const tab = "all" as "all" | "vaults" | "predict";
  const [hotPick, setHotPick] = useState<string | null>(null);
  const [returnToGuide, setReturnToGuide] = useState(false);
  useEffect(() => {
    if (!portfolioOnly && takeVaultTourReturn(window.location.pathname)) {
      setReturnToGuide(true); setHotPick("btc");
    }
  }, [portfolioOnly]);
  useEffect(() => { if (returnToGuide && hotPick !== "btc") setReturnToGuide(false); }, [hotPick, returnToGuide]);
  const [checkingFunds, setCheckingFunds] = useState(false);
  const [arrivalOpen, setArrivalOpen] = useState<string | null>(null);
  const [portPick, setPortPick] = useState<string | null>(null);
  const [stratPick, setStratPick] = useState<string | null>(null);
  // The pair to reopen when a single-vault card opened from the strategy pop-up is closed.
  const [stratReturn, setStratReturn] = useState<string | null>(null);
  // Banners link to /app#open-<vault> so the chosen vault's card opens right away.
  useEffect(() => { const m = /^#open-([\w-]+)$/.exec(window.location.hash); if (m && catalog.some((v) => v.id === m[1])) { setHotPick(m[1]!); history.replaceState(history.state, "", window.location.pathname + window.location.search); } }, []);
  const predictions = useOpenPredictions();
  const query = useRealWallet(walletAddress);
  const data = query.data?.success ? query.data.data : null;
  // Restore the intent, not an old quote or permission; also survives a closed ordinary tab.
  useEffect(() => {
    if (!data?.positionsComplete || query.isPlaceholderData) return;
    if (discardCompletedDeposit(data.positions.map((p) => p.vaultId), true)) return;
    const pending = peekSessionPendingDeposit(session.authenticated, walletAddress);
    if (session.authenticated && walletAddress && (readStrategyJournal(walletAddress, localStorage) || (pending?.vaultId === STRATEGY_ID && !depositPausedInTab(STRATEGY_ID)))) { if (pending) setDepositAmount(pending.amount); setStrategyOpen(true); return; }
    const v = findVault(pending?.vaultId);
    if (pending && v && (data.usdc === "0" || (decimalToUnits(data.usdc, 6) ?? 0n) >= 500_000n) && isOperableVault(v.id) && !depositPausedInTab(v.id)) { setDepositAmount(pending.amount); setSimulationVault(v); }
  }, [walletAddress, session.authenticated, data, query.isPlaceholderData]);
  // Pilot vaults join the catalog for an operator session, or for someone who already holds one (received as a gift); nobody else ever sees them.
  const catalog = [...VAULTS, ...OPERATOR_PILOT_VAULTS.filter((v) => pilotVaultVisible(v.id, isPilotOperatorSession(session), data))];
  const strategyPairs = useStrategyPairs(walletAddress, data?.positions ?? []);
  const paired = pairedAddresses(strategyPairs);
  const livePair = strategyPairs[0];
  // New account with nothing in it (no dollars, no reserve, no vaults, no open predictions): explore first instead of an empty $0 chart.
  const stage = walletStage({
    usdcMicro: data ? decimalToUnits(data.usdc, 6) ?? undefined : undefined,
    solLamports: data ? decimalToUnits(data.sol, 9) ?? undefined : undefined,
    vaultCount: data?.positions.length ?? 0,
    vaultsLoading: !data || !data.positionsComplete,
    predictionCount: predictions.items.length,
  });
  const exploring = stage === "explorer";
  // Visitors without an account explore Mi Portafolio the same way: welcome + explore cards, no empty chart or history.
  const visitor = !walletAddress && session.ready && !session.authenticated;
  const showExplore = exploring || visitor;
  const { rows: feeRows, loading: positionPricesLoading } = usePositionRows(data?.positions ?? []);
  const feesOf = (address: string) => feeRows.find((r) => r.p.address === address)?.fees ?? null;
  const unavailable = query.isFetching ? t("Consultando…") : t("No disponible");
  const predictionsMicro = predictions.items.every((x) => x.valueMicro !== null) ? predictions.items.reduce((sum, x) => sum + BigInt(x.valueMicro ?? "0"), 0n) : null;
  const refresh = walletAddress && <Button variant="outline" size="icon" title={data ? `${t("Actualizar saldo y posiciones")} · ${t("Lectura confirmada en la red ·")} ${new Date(data.checkedAt).toLocaleTimeString("es-MX")}` : t("Actualizar saldo y posiciones")} aria-label={t("Actualizar saldo y posiciones")} disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw size={16} className={query.isFetching ? "animate-spin motion-reduce:animate-none" : ""} /></Button>;
  const errors = <>{query.data && !query.data.success && <p role="alert" className="mt-3 text-sm text-destructive">{query.data.error}</p>}
      {query.isError && <p role="alert" className="mt-3 text-sm text-destructive">{t("No se pudo consultar la red. Inténtalo de nuevo.")}</p>}
      {data && !data.positionsComplete && <p role="status" className="mt-3 text-sm text-muted-foreground">{t("La consulta de posiciones está incompleta. No se puede concluir que no tengas posiciones.")}</p>}</>;
  const sync = balanceRefresh(useQueryClient());
  const portfolioPending = portfolioOnly && !!walletAddress && (query.isPending || query.isFetching || query.isPlaceholderData || positionPricesLoading || Boolean(data && !data.positionsComplete) || (!showExplore && (summarySync?.wallet !== walletAddress || summarySync.pending)));
  useEffect(() => {
    if (walletAddress && portfolioOnly) sync.setViewPending(walletAddress, "portfolio", portfolioPending);
    return () => { if (walletAddress && portfolioOnly) sync.setViewPending(walletAddress, "portfolio", null); };
  }, [sync, walletAddress, portfolioOnly, portfolioPending]);
  return <InitialSyncVeil key={walletAddress ?? "visitor"} pending={portfolioPending}>
    {portfolioOnly ? <section aria-label={t("Resumen del portafolio")} className="pb-1 pt-1">
      <div className="flex items-center justify-between gap-3"><h1 className="font-display text-xl font-semibold sm:text-2xl">{t("Mi Portafolio")}</h1>{refresh}</div>
      {!walletAddress && !visitor && <p className="mt-3 text-sm text-muted-foreground">{t("Conecta tu wallet para ver tu portafolio.")}</p>}
      {errors}
      {data && <VaultMiniCards wallet={walletAddress} positionsComplete={data.positionsComplete} positions={data.positions} pairs={strategyPairs} onOpen={(addr) => { setStratReturn(null); setPortPick(addr); }} onOpenStrategy={setStratPick} />}
    </section> : <section aria-label={t("Bóvedas de rendimiento")} className="pb-1 pt-1">
      <div className="flex items-center justify-between gap-3"><h1 className="font-display text-2xl font-semibold">{t("Estrategias de ahorro")}</h1>{refresh}</div>
      <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">{t("Tus dólares digitales, con una estrategia. Tú tienes el control.")}</p>
      {errors}
    </section>}
    {portfolioOnly && showExplore && <><WalletJourneyWelcome visitor={visitor} />{visitor && <VisitorBtcChart onOpen={() => setHotPick("btc")} />}</>}
    {portfolioOnly && walletAddress && !exploring && <Suspense fallback={<div className="mt-6 space-y-4"><Skeleton className="h-64" /><Skeleton className="h-28" /></div>}><PortfolioSummary onInitialPendingChange={onSummaryPendingChange} wallet={walletAddress} cashUsd={data ? Number(data.usdc) : null} solLamports={data ? decimalToUnits(data.sol, 9) ?? undefined : undefined} positions={data?.positions ?? []} positionsComplete={Boolean(data?.positionsComplete)} predictionsMicro={predictionsMicro} onHarvest={(p) => openPositionAction(p, "harvest")} onHarvestAll={(ps) => setHarvestAll(ps.filter((p) => isOperableVault(p.vaultId)).map((p) => ({ position: p.address, vaultId: p.vaultId as OperableVault })))} /></Suspense>}
    {portfolioOnly && data && <MigrateBanner positions={data.positions.filter((p) => !paired.has(p.address))} onMigrate={migrate} />}
    {data?.positionsComplete && <StrategyPortfolio wallet={walletAddress} positions={data.positions} show={stratPick} onHide={() => setStratPick(null)} onOpenPosition={(addr) => { setStratReturn(stratPick); setStratPick(null); setPortPick(addr); }} onChanged={() => void query.refetch()} />}
    {portfolioOnly && tab !== "vaults" && predictions.items.length > 0 && <section aria-label={t("Predicciones abiertas")} className="border-b border-border py-8"><OpenPredictions state={predictions} /></section>}
    {portfolioOnly && tab !== "predict" && walletAddress && !data && query.isFetching && <div className="mt-6 space-y-4"><Skeleton className="h-48" /><Skeleton className="h-48" /></div>}
    {data && (() => { const pp = data.positions.filter((p) => p.address === portPick); return <Dialog open={pp.length > 0} onOpenChange={(o) => { if (!o) { setPortPick(null); if (stratReturn) { setStratPick(stratReturn); setStratReturn(null); } } }}><ActionSheetContent><DialogTitle className="sr-only">{t("Tu bóveda")}</DialogTitle><DialogDescription className="sr-only">{t("Detalles de tu bóveda")}</DialogDescription>{pp.length > 0 && <RealPositions paired={paired} showHarvestBanner={false} positions={pp} onAction={(p, k) => { setPortPick(null); openPositionAction(p, k); }} onMigrate={(p, v) => { setPortPick(null); migrate(p, v); }} onRotate={(p, v) => { setPortPick(null); migrate(p, v, true); }} onDeposit={(p) => { setPortPick(null); const v = findVault(p.vaultId); if (v && walletAddress) { setAddTo(p.address); setSimulationVault(v); } }} onDetails={(v) => { setPortPick(null); onDetails(v); }} />}</ActionSheetContent></Dialog>; })()}
    {portfolioOnly && !showExplore && <Suspense fallback={<NeonLoader minHeight="min-h-40" />}><RealPortfolioPanel data={data} wallet={walletAddress} /></Suspense>}
    {data?.positionsComplete && data.positions.length === 0 && portfolioOnly && !exploring && tab !== "predict" && <PortfolioEmpty />}
    {(!portfolioOnly || hotPick !== null) && <>{!portfolioOnly && <>{(visitor || exploring) && <VaultCatalogWelcome onOpenBitcoin={() => setHotPick("btc")} />}<div className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"><h2 className="min-w-0 text-sm font-semibold">{t("Estrategias individuales · bóvedas inteligentes")}</h2><Link data-tour="guides" to={guidesIndexHref(lang)} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-sofia-text/40 bg-sofia-surface px-3 text-xs font-bold text-sofia-text shadow-xs transition active:scale-95"><BookOpen size={14} aria-hidden />{t("Guías")}<ChevronRight size={14} aria-hidden /></Link></div><div className="mb-1 mt-1 flex justify-end"><PoweredBy brand="meteora" /></div></>}
    {(() => { const sorted = [...catalog].sort((a, b) => { const has = (v: Vault) => data?.positions.some((p) => p.vaultId === v.id && !paired.has(p.address)) ?? false; if (has(a) !== has(b)) return has(a) ? -1 : 1; return has(a) ? (aprs[b.id] ?? -1) - (aprs[a.id] ?? -1) : vaultRank(a.id) - vaultRank(b.id); }); const card = (vault: Vault) => { const own = data?.positions.find((p) => p.vaultId === vault.id && !paired.has(p.address)); const ownCount = data?.positions.filter((p) => p.vaultId === vault.id && !paired.has(p.address)).length ?? 0; const ownedLink = ownCount > 0 ? <Link to="/portfolio" hash={`vault-${vault.id}`} onClick={() => setHotPick(null)} className="cta-attn mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-primary bg-primary px-3 py-2 text-center text-xs font-extrabold leading-tight text-primary-foreground shadow-md ring-2 ring-primary/30 transition active:scale-95 sm:text-sm">💼 {t("Tienes capital aquí · Ver en Portafolio")} →</Link> : null; const owned = <CoinArrivalCard vaultId={vault.id} hasPosition={ownCount > 0} autoOpen={arrivalOpen === vault.id} onAutoOpened={() => setArrivalOpen(null)} />; const guided = vault.id === "btc" && ownCount === 0 && readWalletJourney() === "catalog"; const openDeposit = async () => { if (guided && walletAddress && !checkingFunds) { setCheckingFunds(true); const pool = CHAIN_POOLS.find((p) => p.id === "btc"); const coinRaw = pool ? await import("@/lib/wallet-actions").then((m) => m.readTokenBalance(walletAddress, pool.mint)).catch(() => 0n) : 0n; setCheckingFunds(false); if (coinRaw > 0n) { startIntent(walletAddress); setArrivalOpen("btc"); return; } } if (vault.id === "btc" && readWalletJourney() === "catalog") { clearWalletJourney(); setDepositAmount(BITCOIN_START_AMOUNT); } setHotPick(null); if (!walletAddress && !session.authenticated) { savePendingDeposit({ vaultId: vault.id, amount: "20" }); setLoginFor(vault); return; } const o = data?.positions.find((p) => p.vaultId === vault.id && !p.locked && !paired.has(p.address)); setAddTo(o?.address ?? null); setSimulationVault(vault); }; const canAdd = data?.positions.some((p) => p.vaultId === vault.id && !p.locked && !paired.has(p.address)) ?? false; const blocked = !isOperableVault(vault.id) || (!walletAddress && session.authenticated); if (vault.badge) return <SofiaGuide key={vault.id} reserveClose steps={vault.id === "btc" ? (walletAddress ? BITCOIN_CARD_ACTIVE_STEPS : BITCOIN_CARD_STEPS) : []} stage="bitcoin-card" allowAutoOffer={visitor || exploring} autoStart={vault.id === "btc" && (returnToGuide || ((visitor || exploring) && readWalletJourney() === "catalog"))} onArticleOpen={() => { if (vault.id === "btc") saveVaultTourReturn(window.location.pathname); }} finishLabel={t("Comenzar")} onFinish={() => void openDeposit()} onClose={() => { if (vault.id === "btc" && readWalletJourney() === "catalog") { clearWalletJourney(); void navigate({ to: "/wallet" }); } }}><HotVaultCard {...(vault.id === "btc" && ownCount === 0 ? { startLabel: checkingFunds ? t("Revisando tus fondos…") : t("Comenzar") } : {})} vault={vault} owned={owned} ownedLink={ownedLink} hasPosition={canAdd} depositDisabled={blocked || checkingFunds} onDeposit={() => void openDeposit()} onDetails={() => { setHotPick(null); onDetails(vault); }} /></SofiaGuide>; return <article key={vault.id} className="flex flex-col rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2"><h3 className="flex min-w-0 items-center gap-2 font-display text-lg font-semibold">{hasTokenLogo(vault.pair.split("/")[0] ?? "") && <TokenIcon symbol={vault.pair.split("/")[0] ?? ""} size={24} />}{t(vault.name)}</h3>{vault.badge ? <span className="shrink-0 animate-pulse rounded-full border border-primary/50 bg-primary/15 px-2 py-0.5 text-[11px] font-bold text-primary motion-reduce:animate-none">{t(vault.badge)}</span> : <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{t("Riesgo")}{" "}{t(vault.risk)}</span>}</div>
      <PoolYield compact address={vault.pool} />
      {ownedLink}
      {owned}
      {/* Full blurb and note live in pool details; the card keeps two lines so it fits one phone screen. */}<p className={`mt-2 flex-1 line-clamp-2 text-xs leading-5 ${vault.badge ? "font-medium text-foreground" : "text-muted-foreground"}`}>{t(vault.blurb)}</p>
      <div className="mt-3 grid grid-cols-2 gap-2"><Button variant="outline" className="h-10 w-full" onClick={() => { setHotPick(null); onDetails(vault); }}>{t("Detalles de la bóveda")}</Button>
      <Button variant="default" className="h-11 w-full text-base font-bold shadow-md ring-2 ring-primary/30" disabled={blocked} onClick={() => void openDeposit()}>{canAdd ? <><Plus size={18} strokeWidth={3} />{t("Depositar más")}</> : t("Depositar")}</Button></div>
    </article>; }; const sel = sorted.find((v) => v.id === hotPick) ?? null; return <>{!portfolioOnly && <><p className="mb-2 text-xs text-muted-foreground">{t("Toca una bóveda para ver todo y depositar.")}</p><div data-tour="individual-vaults" aria-label={t("Bóvedas disponibles")} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">{sorted.map((v) => { const mine = data?.positions.some((p) => p.vaultId === v.id && !paired.has(p.address)); return <Button key={v.id} variant="ghost" data-journey={v.id === "btc" ? "bitcoin" : undefined} type="button" onClick={() => setHotPick(v.id)} className={`${vaultSkin(v.id)} ${v.id === "trump" ? "trump-pill" : v.id === "btc" ? "btc-pill" : v.id === "dcty" ? "dcty-pill" : v.id === "nvda" ? "nvda-pill" : v.badge ? "gta-pill" : ""} relative flex min-w-0 items-center overflow-hidden rounded-2xl border-2 px-3 py-3.5 text-left transition active:scale-95 ${v.badge ? "border-hot bg-[image:var(--gradient-hot-surface)] text-hot-foreground shadow-[var(--shadow-hot)]" : v.id === "sol" ? "border-chart-2/60 bg-gradient-to-br from-chart-2/20 to-card" : "border-chart-4/60 bg-gradient-to-br from-chart-4/20 to-card"} ${mine ? "pill-active ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}>{v.badge && <span aria-hidden className="hot-ring absolute inset-x-0 bottom-0 h-0.5" />}{mine && <span className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded-full bg-background/80 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-foreground not-italic"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live shadow-[0_0_6px_var(--live)] motion-reduce:animate-none" />Live</span>}<span className={`min-w-0 overflow-visible pr-1.5 font-display text-base font-extrabold leading-tight whitespace-nowrap ${v.id === "trump" ? "trump-pill-title" : ""} ${v.badge ? (v.id === "trump" || v.id === "dcty" || v.id === "btc" || v.id === "nvda" ? "italic uppercase tracking-tight text-hot-2 [text-shadow:0_0_10px_var(--hot)]" : "uppercase tracking-wide text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.9),0_0_8px_rgba(0,0,0,0.6)]") : ""}`}>{(v.id === "btc" || v.id === "nvda") && <img src={`/tokens/${v.id}.svg`} alt="" aria-hidden width={16} height={16} className="mr-1 inline-block h-4 w-4 rounded-full align-[-2px]" />}{t(v.name).replace(/^Bóveda /, "").replace(/ Vault$/i, "")}{v.id === "nvda" && <span className="mt-0.5 block text-[0.6rem] font-semibold not-italic tracking-[0.2em] text-hot-muted [text-shadow:none]">{t("Solo por regalo").toUpperCase()}</span>}{v.id === "trump" && <span className="trump-pill-official mt-0.5 block text-[0.6rem] font-semibold not-italic tracking-[0.3em] text-[color:var(--trump-gold,#caa75e)] [text-shadow:none]">{t("Oficial").toUpperCase()}</span>}</span></Button>; })}</div></>}<Dialog open={!!sel} onOpenChange={(o) => { if (!o) setHotPick(null); }}><ActionSheetContent>{sel && <><DialogTitle className="sr-only">{t(sel.name)}</DialogTitle><DialogDescription className="sr-only">{t("Detalles y depósito de la bóveda")}</DialogDescription>{/* Vaults with money open the same active card as Mi Portafolio (with pool details at the bottom); the rest open the catalog card. */}{(() => { const mineP = data?.positions.filter((p) => p.vaultId === sel.id && !paired.has(p.address)) ?? []; return mineP.length > 0 ? <RealPositions paired={paired} showHarvestBanner={false} positions={mineP} onAction={(p, k) => { setHotPick(null); openPositionAction(p, k); }} onMigrate={(p, v) => { setHotPick(null); migrate(p, v); }} onRotate={(p, v) => { setHotPick(null); migrate(p, v, true); }} onDeposit={(p) => { setHotPick(null); if (walletAddress) { setAddTo(p.address); setSimulationVault(sel); } }} onDetails={(v) => { setHotPick(null); onDetails(v); }} /> : card(sel); })()}</>}</ActionSheetContent></Dialog></>; })()}{!portfolioOnly && !(data && data.positions.length > 0) && <StartGuide className="mt-4" />}</>}
    <LoginSheet {...(loginFor?.id === "btc" && readWalletJourney() === "deposit" ? { googleLabel: t("Crear tu wallet con Google") } : {})} open={!!loginFor} onOpenChange={(o) => { if (!o) setLoginFor(null); }} title={loginFor ? t("Entra para comenzar en {v}", { v: t(loginFor.name) }) : undefined} body={loginFor ? t("Al entrar te llevamos directo a {v} para depositar.", { v: t(loginFor.name) }) : undefined} />
    {strategyOpen && <StrategyDeposit wallet={walletAddress} {...(livePair ? { pair: { btc: livePair.btc.address, trump: livePair.trump.address } } : {})} initialAmount={depositAmount || "20"} onPause={() => { setStrategyOpen(false); setDepositAmount(""); }} onClose={() => { setStrategyOpen(false); setDepositAmount(""); }} />}
    {simulationVault && <DepositSimulation key={`${simulationVault.id}-${addTo ?? "new"}`} vault={simulationVault} wallet={walletAddress} {...(addTo ? { position: addTo } : {})} initialAmount={depositAmount} migrate={migrating} onPause={() => { setSimulationVault(null); setAddTo(null); setDepositAmount(""); setMigrating(false); }} onClose={() => { clearWalletJourney(); clearPendingDeposit(); clearResumeDeposit(); setSimulationVault(null); setAddTo(null); setDepositAmount(""); setMigrating(false); }} />}
    {harvestAll && walletAddress && <HarvestAllDialog wallet={walletAddress} targets={harvestAll} onClose={() => setHarvestAll(null)} />}
    {harvest && walletAddress && <HarvestDialog wallet={walletAddress} position={harvest.position} vaultId={harvest.vaultId} onClose={() => setHarvest(null)} compound={harvest.compound} />}
    {withdrawal && <WithdrawalSimulation wallet={walletAddress} {...withdrawal} onClose={() => setWithdrawal(null)} onMigrated={(usdc, target) => { setWithdrawal(null); if (target) { setAddTo(null); setDepositAmount(usdc); setMigrating(true); setSimulationVault(target); } }} />}
    <Dialog open={unavailableAction !== null} onOpenChange={(open) => { if (!open) setUnavailableAction(null); }}>
      <DialogContent>
        <DialogTitle>{unavailableAction === "harvest" ? t("Cosechar Ganancias") : t("Cerrar y Liquidar")}</DialogTitle>
        <DialogDescription>{t("Esta operación todavía no está habilitada para esta posición.")}</DialogDescription>
        <p className="text-sm leading-6 text-muted-foreground">{t("Puedes operar las posiciones de las bóvedas de Bóveda Market con su wallet propietaria. La liquidez bloqueada no se puede liquidar y no se reinvierte mientras el precio esté fuera de rango. No se ha solicitado ninguna firma ni se ha movido dinero.")}</p>
        <Button variant="outline" onClick={() => setUnavailableAction(null)}>{t("Volver a mis posiciones")}</Button>
      </DialogContent>
    </Dialog>
  </InitialSyncVeil>;
}