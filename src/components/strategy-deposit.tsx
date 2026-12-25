import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { useT } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { ActivationSheet, useActivationGate } from "@/components/advanced-activation";
import { useRealWallet } from "@/hooks/use-real-wallet";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { prepareGasRefill } from "@/lib/gas-refill.functions";
import { preparePilotDeposit } from "@/lib/pilot-deposit.functions";
import { prepareRealRebalance } from "@/lib/rebalance.functions";
import { getRealWallet } from "@/lib/solana.functions";
import { checkStrategyOperation, findStrategyDeposit, recordStrategyPair } from "@/lib/strategy.functions";
import { simulateRealDeposit } from "@/lib/deposit-simulation.functions";
import { validateStrategyLegs } from "@/lib/strategy-validation";
import * as transport from "@/lib/strategy-broadcast";
import { poolYieldOptions } from "@/lib/pool-yield";
import { VAULTS } from "@/lib/vaults";
import { decimalToUnits, unitsToDecimal } from "@/lib/onboarding";
import { STRATEGY_CUSTOM_PCTS, STRATEGY_ID, STRATEGY_LIVE_ENABLED, STRATEGY_SPLITS, strategyBudget } from "@/lib/strategies";
import { readStrategyJournal, runStrategy, strategyLegAmounts, strategyPairPositions, strategyJournalKey, type StrategyJournal, type StrategyStep } from "@/lib/strategy-flow";
import { clearPendingDeposit, clearResumeDeposit, peekPendingDeposit, peekResumeDeposit, pauseDepositInTab, savePendingDeposit } from "@/lib/resume-deposit";
import { StrategyPilot } from "@/components/strategy-pilot";
import { StrategyProgress } from "@/components/strategy-progress";
import { TokenIcon } from "@/components/token-icon";
import { TapAmount } from "@/components/ui/tap-amount";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { ActionSuccess } from "@/components/action-success";
import { FundsKeptCard } from "@/components/funds-kept-card";
import { BuyUsdc } from "@/components/buy-usdc";
import { LoginSheet } from "@/components/login-nudge";
import { SofiaGuide } from "@/components/sofia-guide";
import { STRATEGY_STEPS } from "@/lib/sofia-guide";

const usd = (n: bigint) => `$${(Number(n) / 1e6).toFixed(2)}`;
const decode = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const titleOf = (id: StrategyStep["id"]) => id === "reserve" ? "Activación y reserva" : id.startsWith("btc") ? "Estrategia Bitcoin" : "Estrategia TRUMP";

export function StrategyDeposit({ wallet, initialAmount = "20", pair, onClose, onPause }: { wallet: string | null; initialAmount?: string; pair?: { btc: string; trump: string }; onClose: () => void; /** ✕ on an unfinished first deposit: keep it pending instead of discarding it. */ onPause?: () => void }) {
  const t = useT();
  const session = useBovedaSession();
  const activation = useActivationGate();
  const [activating, setActivating] = useState(false);
  const real = useRealWallet(wallet);
  const queryClient = useQueryClient();
  const report = useAffiliateReport();
  const reserve = useServerFn(prepareGasRefill);
  const prepare = useServerFn(preparePilotDeposit);
  const center = useServerFn(prepareRealRebalance);
  const read = useServerFn(getRealWallet);
  const check = useServerFn(checkStrategyOperation);
  const find = useServerFn(findStrategyDeposit);
  const simulate = useServerFn(simulateRealDeposit);
  const recordPair = useServerFn(recordStrategyPair);
  const [splitId, setSplitId] = useState<(typeof STRATEGY_SPLITS)[number]["id"]>("equilibrada");
  const [customPct, setCustomPct] = useState<number>(STRATEGY_CUSTOM_PCTS[0]);
  const btcPct = splitId === "personalizada" ? customPct : STRATEGY_SPLITS.find((o) => o.id === splitId)!.btc;
  const btcYield = useQuery(poolYieldOptions(VAULTS.find((v) => v.id === "btc")!.pool));
  const trumpYield = useQuery(poolYieldOptions(VAULTS.find((v) => v.id === "trump")!.pool));
  const [amount, setAmount] = useState(initialAmount || "20");
  const [journal, setJournal] = useState<StrategyJournal | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [kept, setKept] = useState(false);
  const [login, setLogin] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const running = useRef(false);
  const quote = useQuery({ queryKey: ["strategy-activation", wallet], enabled: STRATEGY_LIVE_ENABLED && !!wallet && !busy && !journal, queryFn: async () => {
    const r = await reserve({ data: { wallet: wallet ?? "", activation: true, strategy: STRATEGY_ID, quoteOnly: true } });
    if (!r.success) throw new Error(r.error);
    return { charge: BigInt(r.chargeMicro), fee: BigInt(r.feeMicro ?? "0") };
  }, staleTime: 15_000, refetchInterval: 20_000, retry: 1 });
  const data = real.data?.success ? real.data.data : null;
  const balance = data ? decimalToUnits(data.usdc, 6) : null;
  const typed = decimalToUnits(amount, 6);
  const validAmount = typed != null && typed >= 1_000_000n && typed <= 5_000_000_000n;
  const budget = wallet && balance != null && quote.data ? strategyBudget(amount, quote.data.charge, balance, btcPct) : null;
  const legs = journal ? strategyLegAmounts(journal) : budget ? { btc: budget.btc, trump: budget.trump } : { btc: ((typed ?? 0n) * BigInt(btcPct)) / 100n, trump: ((typed ?? 0n) * BigInt(100 - btcPct)) / 100n };
  const legPct = journal ? (() => { const sum = legs.btc + legs.trump; const b = sum > 0n ? Number((legs.btc * 100n) / sum) : 50; return { btc: b, trump: 100 - b }; })() : { btc: btcPct, trump: 100 - btcPct };
  const aprB = btcYield.data?.apr, aprT = trumpYield.data?.apr;
  const combinedApr = aprB != null && aprT != null ? (aprB * legPct.btc + aprT * legPct.trump) / 100 : null;
  useEffect(() => { setMessage(null); }, [wallet, amount, btcPct]);
  useEffect(() => { if (STRATEGY_LIVE_ENABLED && wallet) setJournal(readStrategyJournal(wallet, localStorage)); }, [wallet]);
  useEffect(() => { if (STRATEGY_LIVE_ENABLED && !wallet) savePendingDeposit({ vaultId: STRATEGY_ID, amount }); }, [amount, wallet]);
  // A signed-in account with no dollars is remembered from the first step (strategy and amount only), like a single vault's first deposit.
  useEffect(() => {
    if (!STRATEGY_LIVE_ENABLED || !wallet || pair || journal || balance !== 0n || !/^\d+(\.\d{1,6})?$/.test(amount) || peekResumeDeposit() || peekPendingDeposit()) return;
    savePendingDeposit({ vaultId: STRATEGY_ID, amount });
  }, [amount, wallet, pair, journal, balance]);
  const pending = journal?.steps.some((s) => s.state === "pending") ?? false;
  const started = journal?.steps.some((s) => !!s.signature) ?? false;
  const save = (j: StrategyJournal) => { localStorage.setItem(strategyJournalKey(j.wallet), JSON.stringify(j)); setJournal(j); };
  const refresh = () => { for (const key of ["real-solana", "my-wallet", "my-wallet-tokens", "meteora-history", "start-guide", "strategy-pilot"]) void queryClient.invalidateQueries({ queryKey: [key, wallet] }); };
  async function run() {
    // A new strategy is a deposit: own-wallet accounts activate first. A journal already under way always continues.
    if (!journal && activation.open) { setActivating(true); return; }
    if (!wallet || running.current || !session.signOnly || session.tradeBlock || (!journal && (!budget || !data?.positionsComplete))) return;
    if (!navigator.locks) { setMessage(t("Este navegador no permite completar la estrategia de forma segura. Usa un navegador actualizado.")); return; }
    if (!STRATEGY_LIVE_ENABLED) return;
    running.current = true; setBusy(true); setMessage(null);
    try {
      await navigator.locks.request(`boveda:strategy:${wallet}`, { ifAvailable: true }, async (lock) => {
        if (!lock) { setMessage(t("Ya hay una operación abierta en otra pestaña. Revísala antes de continuar.")); return; }
        const stored = readStrategyJournal(wallet, localStorage);
        let current = stored ?? journal;
        if (!current) {
          // Never sign a changed quote: refresh it and let the person review again.
          const fresh = await reserve({ data: { wallet, activation: true, strategy: STRATEGY_ID, quoteOnly: true } });
          if (!fresh.success) throw new Error(fresh.error);
          if (!budget || BigInt(fresh.chargeMicro) !== budget.charge) { void quote.refetch(); throw new Error(t("La cotización cambió. Revisa los importes y confirma de nuevo.")); }
          const facts = await read({ data: { wallet } });
          if (!facts.success || !facts.data.positionsComplete) throw new Error(t("No se pudieron verificar tus bóvedas. Inténtalo de nuevo."));
          if (facts.data.positions.some((p) => (p.vaultId === "btc" || p.vaultId === "trump") && (p.locked || p.outOfRange))) throw new Error(t("Esta bóveda necesita completar su mantenimiento antes del depósito."));
          current = { version: 1, wallet, at: Date.now(), charge: budget.charge.toString(), steps: [
            { id: "reserve", state: "ready", amount: budget.charge.toString() },
            { id: "btc-center", state: "ready", amount: "0" }, { id: "btc", state: "ready", amount: budget.btc.toString() },
            { id: "trump-center", state: "ready", amount: "0" }, { id: "trump", state: "ready", amount: budget.trump.toString() },
          ] };
          save(current);
        }
        const result = await runStrategy(current, {
          save,
          prepare: async (step, j) => {
            const freshWallet = await read({ data: { wallet } });
            if (!freshWallet.success || !freshWallet.data.positionsComplete) throw new Error(t("No se pudieron verificar tus bóvedas. Inténtalo de nuevo."));
            const cash = decimalToUnits(freshWallet.data.usdc, 6) ?? 0n;
            const remaining = j.steps.filter((s) => (s.id === "btc" || s.id === "trump") && s.state !== "confirmed").reduce((n, s) => n + BigInt(s.amount), 0n);
            if (cash < remaining + (step.id === "reserve" ? BigInt(step.amount) : 0n)) throw new Error(t("No tienes suficientes dólares para completar ambos depósitos."));
            if (step.id === "reserve") {
              const r = await reserve({ data: { wallet, activation: true, strategy: STRATEGY_ID } });
              if (!r.success) throw new Error(r.error);
              if (BigInt(r.chargeMicro) > BigInt(step.amount) || !r.transaction) throw new Error(t("La cotización cambió. Revisa los importes y confirma de nuevo."));
              step.amount = r.chargeMicro; j.charge = r.chargeMicro;
              const bytes = decode(r.transaction);
              if (!r.lastValidBlockHeight) throw new Error(t("No se pudo preparar esta bóveda. Revisa su estado antes de continuar."));
              return { bytes, blockhash: transport.strategyBlockhash(bytes), lastValidBlockHeight: r.lastValidBlockHeight, lamports: r.lamports };
            }
            const id = step.id.startsWith("btc") ? "btc" : "trump";
            if (step.id === "btc") {
              // Check BOTH legs against the current account before moving the first half.
              const legs = await validateStrategyLegs(wallet, strategyLegAmounts(j), freshWallet.data.positions, (input) => simulate({ data: input }));
              if (legs.some((leg) => !leg.passed)) throw new Error(t("El depósito no superó las comprobaciones. Inténtalo de nuevo."));
            }
            const target = pair?.[id];
            const position = freshWallet.data.positions.find((p) => p.vaultId === id && !p.locked && (!target || p.address === target));
            if (target && !position) throw new Error(t("No se encontró la bóveda de tu estrategia. Actualiza e inténtalo de nuevo."));
            if (step.id.endsWith("-center")) {
              if (!position?.outOfRange) return null;
              const r = await center({ data: { wallet, vaultId: id, position: position.address, prepare: true } });
              if (!r.success || !r.prepared) throw new Error(t("No se pudo preparar esta bóveda. Revisa su estado antes de continuar."));
              const bytes = decode(r.prepared.transaction);
              return { bytes, blockhash: transport.strategyBlockhash(bytes), lastValidBlockHeight: r.prepared.lastValidBlockHeight, position: position.address };
            }
            let r = await prepare({ data: { wallet, vaultId: id, amount: unitsToDecimal(BigInt(step.amount), 6), ...(position ? { position: position.address } : {}) } });
            if (!r.success && r.existingPosition) r = await prepare({ data: { wallet, vaultId: id, amount: unitsToDecimal(BigInt(step.amount), 6), position: r.existingPosition } });
            if (!r.success || !r.prepared) throw new Error(t("No se pudo preparar esta bóveda. Revisa su estado antes de continuar."));
            const bytes = decode(r.prepared.transaction);
            return { bytes, blockhash: transport.strategyBlockhash(bytes), lastValidBlockHeight: r.prepared.lastValidBlockHeight, position: r.prepared.position };
          },
          sign: async (p) => { const sign = session.signOnly; if (!sign) throw new Error(t("Tu billetera todavía no está lista.")); const bytes = await sign(p.bytes); return { bytes, signature: transport.verifyStrategySignedTransaction(p.bytes, bytes, wallet).signature }; },
          broadcast: transport.broadcastStrategy,
          recover: async (step, j) => { const r = await find({ data: { wallet, id: step.id as "btc" | "trump", amount: step.amount, since: j.at } }); return r ?? null; },
          check: async (step) => {
            if (!step.signature || !step.blockhash || !step.lastValidBlockHeight) return "pending";
            for (let i = 0; i < 60; i++) {
              const state = await check({ data: { wallet, signature: step.signature, blockhash: step.blockhash, lastValidBlockHeight: step.lastValidBlockHeight, id: step.id, amount: step.amount, ...(step.position ? { position: step.position } : {}), ...(step.lamports != null ? { lamports: step.lamports } : {}) } });
              if (state !== "pending") return state;
              await new Promise((r) => setTimeout(r, 2_000));
            }
            return "pending";
          },
        }, { checkOnly: current.steps.some((s) => s.state === "pending") });
        setJournal(result.journal); refresh();
        if (result.kind === "done") { const made = strategyPairPositions(result.journal); if (made) void recordPair({ data: { wallet, btc: made.btc, trump: made.trump } }).then(() => queryClient.invalidateQueries({ queryKey: ["strategy-pairs", wallet] })).catch(() => {}); setDone(true); clearPendingDeposit(); clearResumeDeposit(); { let sum = 0n, last: string | null = null; for (const s of result.journal.steps) if ((s.id === "btc" || s.id === "trump") && s.signature) { sum += BigInt(s.amount); last = s.signature; void report(s.signature, "deposit", { amountUsd: unitsToDecimal(BigInt(s.amount), 6), vault: s.id.toUpperCase(), silent: true }); } if (last) void report.notifyOnly(last, "deposit", { amountUsd: unitsToDecimal(sum, 6), vault: "Estrategia BTC TRUMP" }); } }
        else setMessage(t(result.kind === "pending" ? "Hay una confirmación pendiente. Comprueba su estado; no repitas el depósito." : result.kind === "ready" ? "Estado comprobado. Continúa para autorizar únicamente el paso pendiente." : "Un paso no se completó. Lo confirmado se conserva; puedes continuar con el paso pendiente."));
      });
    } catch (e) {
      const latest = readStrategyJournal(wallet, localStorage);
      // An unsubmitted quote may be rebuilt; submitted receipts must never be discarded.
      if (latest && !latest.steps.some((s) => s.signature)) { localStorage.removeItem(strategyJournalKey(wallet)); setJournal(null); void quote.refetch(); }
      refresh(); setMessage(e instanceof Error ? t(e.message) : t("No se pudo completar la estrategia. Revisa el estado de cada paso."));
    }
    finally { running.current = false; setBusy(false); }
  }
  // Slow network: after 1 minute of waiting, offer to leave; the operation keeps running and Telegram confirms it.
  const [slow, setSlow] = useState(false);
  const [slowSeen, setSlowSeen] = useState(false);
  useEffect(() => { if (!busy) { setSlow(false); return; } const id = window.setTimeout(() => setSlow(true), 60_000); return () => window.clearTimeout(id); }, [busy]);
  function close() {
    if (busy) return;
    if (done && wallet) localStorage.removeItem(strategyJournalKey(wallet));
    clearPendingDeposit(); clearResumeDeposit(); onClose();
  }
  if (!STRATEGY_LIVE_ENABLED) return <Dialog open onOpenChange={(o) => { if (!o && !busy) onClose(); }}><ActionSheetContent>
    <DialogTitle>Bitcoin + TRUMP · 50/50</DialogTitle>
    <DialogDescription>{t("Reparto de cada depósito, no del valor futuro. Para otra proporción, deposita en las bóvedas por separado.")}</DialogDescription>
    <TapAmount label={t("Cantidad ($)")} prefix="$" value={amount} disabled={busy} onChange={(s) => setAmount(s.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 16))} />
    <div className="grid grid-cols-2 gap-3 border-y border-border py-3">{(["btc", "trump"] as const).map((id) => <div key={id}><p className="flex items-center gap-2 text-xs"><TokenIcon symbol={id === "btc" ? "BTC" : "TRUMP"} size={20} />{id === "btc" ? "Bitcoin" : "TRUMP"} · {legPct[id]}%</p><p className="mt-1 text-xl font-bold tabular-nums">{validAmount ? usd(legs[id]) : "—"}</p></div>)}</div>
    <p role="status" className="text-sm text-muted-foreground">{t("La activación combinada aún no está disponible. Puedes depositar en cada bóveda por separado.")}</p>
    {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
    <div data-sheet-actions="" className="sticky -bottom-5 -mx-5 -mb-5 grid gap-2 border-t border-border bg-background px-5 pb-5 pt-3 sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
      <Button variant="ghost" disabled={busy} onClick={onClose}>{t("Cerrar")}</Button>
    </div>
  </ActionSheetContent></Dialog>;
  return <Dialog open onOpenChange={(o) => { if (o || busy) return; if (onPause && wallet && !started && !done && !kept && (peekResumeDeposit() ?? peekPendingDeposit())?.vaultId === STRATEGY_ID) { pauseDepositInTab(STRATEGY_ID); onPause(); } else if (!started && budget && !done && !kept) setKept(true); else close(); }}><ActionSheetContent>
    <SofiaGuide reserveClose steps={STRATEGY_STEPS} stage="strategy" blocked={busy || done || kept}>
      <DialogTitle className={done || kept ? "sr-only" : "pr-8"}>Bitcoin + TRUMP <span className="text-muted-foreground">· {legPct.btc}/{legPct.trump}</span></DialogTitle>
      <DialogDescription className={done || kept ? "sr-only" : undefined}>{t(pair ? "Añade dólares a tu estrategia. Si no eliges otro reparto, se suma 50/50." : "Tú tienes el control. Elige cuánto destinar a las dos estrategias.")}</DialogDescription>
      {kept ? <FundsKeptCard amountMicro={balance ?? undefined} onDone={close} /> : done && journal ? <ActionSuccess signature={journal.steps.find((s) => s.id === "trump")?.signature ?? null} title={t("¡Estrategia lista!")} body={t("Los dos depósitos están confirmados. Consulta tus bóvedas inteligentes y sus intereses en Mi Portafolio.")} amount={{ value: unitsToDecimal(strategyLegAmounts(journal).btc + strategyLegAmounts(journal).trump, 6), unit: "$" }} details={journal.steps.filter((s) => s.id === "btc" || s.id === "trump").map((s) => ({ label: t(titleOf(s.id)), value: usd(BigInt(s.amount)) }))} onClose={close} /> : <>
        {!journal && <div data-sofia="amount" className="py-1"><TapAmount label={t("Cantidad ($)")} prefix="$" value={amount} disabled={busy} onChange={(s) => setAmount(s.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 16))} /><div className="mt-2 grid grid-cols-4 gap-2">{["20", "50", "100"].map((n) => <Button key={n} size="sm" variant="secondary" disabled={busy} onClick={() => setAmount(n)}>${n}</Button>)}<Button size="sm" variant="secondary" disabled={busy || balance == null} onClick={() => { if (balance != null) setAmount(unitsToDecimal(balance < 5_000_000_000n ? balance : 5_000_000_000n, 6)); }}>{t("Máx")}</Button></div></div>}
        {!journal && <div role="radiogroup" aria-label={t("Reparto")} className="grid grid-cols-2 gap-2">{STRATEGY_SPLITS.map((o) => { const on = splitId === o.id; const pb = o.id === "personalizada" ? customPct : o.btc; return <button key={o.id} type="button" role="radio" aria-checked={on} disabled={busy} onClick={() => { if (o.id === "personalizada" && on) setCustomPct((p) => (p === 60 ? 40 : 60)); setSplitId(o.id); }} className={`min-w-0 rounded-xl border px-3 py-2 text-left transition-colors ${on ? "border-primary bg-primary/10" : "border-border bg-card"}`}><span className="block truncate text-xs font-semibold">{t(o.label)}</span><span className="block text-[11px] tabular-nums text-muted-foreground">{pb}% BTC · {100 - pb}% TRUMP</span></button>; })}</div>}
        {!journal && splitId === "personalizada" && <p className="text-[11px] text-muted-foreground">{t("Toca «Personalizada» otra vez para alternar 60/40 y 40/60.")}</p>}
        <div data-sofia="split" className="grid grid-cols-2 gap-3 border-y border-border py-3">{(["btc", "trump"] as const).map((id) => <div key={id} className="min-w-0"><p className="flex items-center gap-1.5 text-xs font-semibold"><TokenIcon symbol={id === "btc" ? "BTC" : "TRUMP"} size={20} />{id === "btc" ? "Bitcoin" : "TRUMP"} <span className="ml-auto text-muted-foreground">{legPct[id]}%</span></p><p className="mt-1 font-display text-xl font-bold tabular-nums">{usd(legs[id])}</p><p className="text-[11px] text-muted-foreground">{(id === "btc" ? aprB : aprT) == null ? "—" : `${(id === "btc" ? aprB! : aprT!).toFixed(2)}% APR`}</p></div>)}</div>
        <div className="flex items-center justify-between rounded-xl bg-muted p-3 text-sm"><span className="flex items-center gap-1.5 text-muted-foreground"><span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />{t("Intereses estimados combinados")}</span><span className="font-display text-lg font-bold text-primary tabular-nums">{combinedApr == null ? "—" : `${combinedApr.toFixed(2)}% APR`}</span></div>
        <p className="text-xs leading-5 text-muted-foreground">{t("Reparto de cada depósito, no del valor futuro. Los intereses son variables y se estiman con las últimas 24 horas.")}</p>
        <StrategyPilot />
        <dl data-sofia="quote" className="grid gap-1.5 text-xs"><div className="flex justify-between gap-3"><dt>{t("Dólares disponibles")}</dt><dd className="tabular-nums">{balance == null ? "—" : usd(balance)}</dd></div><div className="flex justify-between gap-3"><dt>{t("Activación y reserva")}</dt><dd className="tabular-nums">{journal ? usd(BigInt(journal.charge)) : quote.data ? usd(quote.data.charge) : wallet ? t("Calculando…") : "—"}</dd></div><div className="flex justify-between gap-3 font-semibold"><dt>{t("Sale de tu billetera")}</dt><dd>{journal ? usd(legs.btc + legs.trump + BigInt(journal.charge)) : budget ? usd(budget.total) : "—"}</dd></div></dl>
        <p className="flex gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck size={15} className="mt-0.5 shrink-0" />{t("El valor puede subir o bajar. Los intereses son variables y puedes perder capital.")}</p>
        {quote.isError && <p role="alert" className="text-xs text-destructive">{t("No se pudo obtener la cotización. Inténtalo de nuevo.")}</p>}
        {busy && <StrategyProgress journal={journal} />}
        {journal && !busy && <ol data-sofia="result" className="grid gap-2">{journal.steps.filter((s) => !s.id.endsWith("-center") || s.signature || s.state === "signing").map((s) => <li key={s.id} className="flex items-center gap-2 text-xs"><span aria-hidden>{s.state === "confirmed" ? <CheckCircle2 size={15} className="text-primary" /> : <LoaderCircle size={15} className={busy ? "animate-spin motion-reduce:animate-none" : "text-muted-foreground"} />}</span><span>{t(titleOf(s.id))}</span><span className="ml-auto text-muted-foreground">{t(s.state === "confirmed" ? "Confirmado" : s.state === "pending" ? "Pendiente" : "Por completar")}</span>{s.signature && <a href={`https://solscan.io/tx/${s.signature}`} target="_blank" rel="noreferrer" className="text-primary underline">{t("Ver comprobante")}</a>}</li>)}</ol>}
        {message && <p role="alert" className="text-xs leading-5 text-destructive">{message}</p>}
        <div data-sofia="confirm" data-sheet-actions="" className="sticky -bottom-5 z-10 -mx-5 -mb-5 grid gap-2 border-t border-border bg-background px-5 pb-5 pt-3 sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
          {!wallet ? <Button size="lg" onClick={() => { savePendingDeposit({ vaultId: STRATEGY_ID, amount }); setLogin(true); }}>{t("Entra para activar la estrategia")}</Button> : !journal && !budget && validAmount && balance != null && quote.data ? <BuyUsdc resume={{ vaultId: STRATEGY_ID, amount }} needMicro={(decimalToUnits(amount, 6) ?? 20_000_000n) + quote.data.charge - balance > 0n ? (decimalToUnits(amount, 6) ?? 20_000_000n) + quote.data.charge - balance : 1_000_000n} label={t("Añadir dólares para continuar")} /> : <Button size="lg" disabled={busy || (!journal && !validAmount) || !session.signOnly || !!session.tradeBlock || (!journal && (!budget || !data?.positionsComplete))} onClick={() => void run()}>{busy && <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" />}{t(busy ? "Comprobando tu estrategia…" : pending ? "Comprobar estado" : journal ? "Continuar paso pendiente" : "Confirmar estrategia")}</Button>}
          <Button variant="ghost" disabled={busy} onClick={() => { if (!started && budget) setKept(true); else close(); }}>{t(started ? "Cerrar" : "Cancelar")}</Button>
        </div>
      </>}
    </SofiaGuide>
    <Dialog open={slow && busy && !slowSeen} onOpenChange={(o) => { if (!o) setSlowSeen(true); }}><ActionSheetContent closeLabel={t("Cerrar")}>
      <DialogTitle>{t("Está tardando un poco más")}</DialogTitle>
      <DialogDescription>{t("La red está congestionada y la confirmación puede tardar unos minutos. Puedes cerrar esta ventana y seguir usando la app: la operación continúa y te avisaremos por Telegram cuando quede confirmada.")}</DialogDescription>
      <div className="mt-4 grid gap-2"><Button size="lg" onClick={() => { setSlowSeen(true); onClose(); }}>{t("Cerrar y avisarme por Telegram")}</Button><Button variant="ghost" onClick={() => setSlowSeen(true)}>{t("Seguir esperando aquí")}</Button></div>
    </ActionSheetContent></Dialog>
    {activating && <ActivationSheet onDone={() => { activation.done(); setActivating(false); }} onClose={() => setActivating(false)} />}
    <LoginSheet open={login} onOpenChange={setLogin} title={t("Entra para activar la estrategia")} body={t("Al entrar volverás al reparto Bitcoin + TRUMP con una cotización nueva.")} />
  </ActionSheetContent></Dialog>;
}
