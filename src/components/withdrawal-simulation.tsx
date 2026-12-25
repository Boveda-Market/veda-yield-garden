import { ackRankLineup } from "@/lib/rank-ack";
import { markTrumpTouched } from "@/lib/weekly-ad";
import { ServiceFeeLabel } from "@/components/service-fee-label";
import { SignalErrorCard } from "@/components/signal-error";
import { DetailsToggle } from "@/components/ui/details-toggle";
import { vaultSymbol, type OperableVault } from "@/lib/solana-data";
import { coinLabel } from "@/lib/coin-label";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { useT } from "@/lib/i18n";
import { useEffect, useState, useRef } from "react";
import { FundsKeptCard } from "@/components/funds-kept-card";
import { useServerFn } from "@tanstack/react-start";
import { ReceiptText, LoaderCircle, PenLine } from "lucide-react";
import { TapAmount } from "@/components/ui/tap-amount";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { MoveSteps, ProgressSteps, WorkingLine } from "@/components/move-steps";
import { simulateRealWithdrawal, prepareRealWithdrawal } from "@/lib/withdrawal.functions";
import { exitInput, EXIT_PERCENTS, type WithdrawalResult } from "@/lib/withdrawal";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { AdvancedActivation, useActivationGate } from "@/components/advanced-activation";
import type { Vault } from "@/lib/vaults";
import { ActionSuccess, ReceiveCard } from "@/components/action-success";
import { pilotDepositStatus } from "@/lib/pilot-deposit.functions";
import { useQueryClient, useQueries } from "@tanstack/react-query";
import { VAULTS } from "@/lib/vaults";
import { isOperableVault } from "@/lib/solana-data";
import { poolYieldOptions } from "@/lib/pool-yield";
import { Link } from "@tanstack/react-router";
import { sweepLeftovers, leftoverSymbols } from "@/lib/sweep-leftovers";

/** Quick move amounts between vaults. */
const MOVE_PERCENTS = [25, 50, 100] as const;

export function WithdrawalSimulation({ wallet, position, vaultId, onClose, migrateTo, rotate = false, onMigrated }: { wallet: string | null; position?: string; vaultId: OperableVault; onClose: () => void; migrateTo?: Vault; rotate?: boolean; onMigrated?: (usdc: string, target: Vault) => void }) {
  const t = useT();
  const [dest, setDest] = useState<Vault | undefined>(migrateTo);
  const destOptions = VAULTS.filter((v) => v.id !== vaultId && isOperableVault(v.id));
  const destYields = useQueries({ queries: destOptions.map((v) => poolYieldOptions(v.pool)) });
  const simulate = useServerFn(simulateRealWithdrawal);
  const prepare = useServerFn(prepareRealWithdrawal);
  const readStatus = useServerFn(pilotDepositStatus);
  const reportAffiliate = useAffiliateReport();
  const session = useBovedaSession();
  const activation = useActivationGate();
  const queryClient = useQueryClient();
  const [address, setAddress] = useState(wallet ?? "");
  const [positionAddress, setPositionAddress] = useState(position ?? "");
  const [percent, setPercent] = useState(100);
  const [pctText, setPctText] = useState("100");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<WithdrawalResult | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [step, setStep] = useState("");
  const [signature, setSignature] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [kept, setKept] = useState(false);
  // Migration: chain step 2 automatically as soon as the exit is confirmed.
  useEffect(() => { if (finished && (vaultId === "trump" || dest?.id === "trump")) markTrumpTouched(); if (finished && dest) ackRankLineup(); if (finished && dest && onMigrated) onMigrated(result?.minimumNet ?? "", dest); }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sweepNote, setSweepNote] = useState<string | null>(null);
  const [phase, setPhase] = useState<1 | 2>(1);
  const [leftovers, setLeftovers] = useState<string[]>([]);
  useEffect(() => { if (!migrateTo && address && result?.success) void leftoverSymbols(address).then(setLeftovers).catch(() => setLeftovers([])); }, [address, result?.success, migrateTo]);
  const two = !migrateTo && leftovers.length > 0;
  const input = exitInput.safeParse({ wallet: address, position: positionAddress, vaultId, percent, ...(migrateTo ? { migrate: true } : {}), ...(migrateTo && rotate ? { rotate: true } : {}) });
  // Each review gets an id: a newer percentage choice discards older answers so the signed amount always matches the selection.
  const runId = useRef(0);
  async function run() {
    if (!input.success || step) return;
    const id = ++runId.current;
    setPending(true); setResult(null); setAccepted(false); setMessage(null);
    try { const r = await simulate({ data: input.data }); if (id === runId.current) { setResult(r); setQuotedAt(Date.now()); } }
    catch { if (id === runId.current) setResult({ success: false, sent: false, message: t("No se pudo consultar el retiro. No se firmó ni envió nada.") }); }
    finally { if (id === runId.current) setPending(false); }
  }
  // Live quote, as in DeFi: refresh silently every 15 s while the review is open and nothing is being signed.
  const [quotedAt, setQuotedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [refreshing, setRefreshing] = useState(false);
  async function refresh() {
    if (!input.success || step || pending || signature || finished) return;
    const id = ++runId.current;
    setRefreshing(true);
    try { const r = await simulate({ data: input.data }); if (id === runId.current && r.success) { setResult(r); setQuotedAt(Date.now()); } }
    catch { /* keep the last quote; the next tick retries */ }
    finally { if (id === runId.current) setRefreshing(false); }
  }
  const live = Boolean(result?.success) && !signature && !finished && !kept;
  useEffect(() => {
    if (!live) return;
    const tick = setInterval(() => { setNow(Date.now()); if (document.visibilityState === "visible" && Date.now() - quotedAt >= 15_000) void refresh(); }, 1_000);
    return () => clearInterval(tick);
  }, [live, quotedAt, step, pending, percent]); // eslint-disable-line react-hooks/exhaustive-deps
  const age = quotedAt ? Math.max(0, Math.floor((now - quotedAt) / 1000)) : 0;
  // Position total in dollars, derived from the current quote, so each percent button shows its amount.
  const totalUsd = result?.gross && percent > 0 ? Number(result.gross.replace(/,/g, "")) * 100 / percent : NaN;
  const usdFor = (p: number) => Number.isFinite(totalUsd) ? `$${(totalUsd * p / 100).toFixed(2)}` : "";
  // Review starts automatically once the owner wallet and position are known.
  const autoKey = input.success ? `${address}:${positionAddress}:${percent}` : "";
  useEffect(() => { if (autoKey && !signature) void run(); }, [autoKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const canSign = input.success && session.authenticated && session.walletAddress === address && wallet === address;
  async function signWithdrawal() {
    if (!input.success || !canSign || pending || !result?.success || !result.feeRaw || !result.minimumNetRaw || finished || signature) return;
    ++runId.current; setRefreshing(false);
    setPending(true); setMessage(null); setStep(t("Preparando tu retiro…"));
    try {
      const next = await prepare({ data: { ...input.data, maximumFeeRaw: result.feeRaw, minimumNetRaw: result.minimumNetRaw } });
      setResult(next);
      if (!next.success || !next.prepared) { setAccepted(false); const moved = next.message.includes("cotización cambió"); setMessage(moved ? t("El precio se movió. Actualizamos el resumen; toca «Firmar» de nuevo.") : next.message); if (moved) { try { setResult(await simulate({ data: input.data })); } catch { /* keep message */ } } return; }
      if (next.prepared.expiresAt <= Date.now() || next.prepared.wallet !== session.walletAddress || next.prepared.position !== positionAddress) { setMessage(t("La preparación caducó o la wallet cambió. Revisa nuevamente el retiro.")); return; }
      setStep(migrateTo ? t("Procesando tu cambio…") : t("Procesando tu retiro…"));
      let sig: string;
      try { sig = await session.signAndSend(Uint8Array.from(atob(next.prepared.transaction), (c) => c.charCodeAt(0))); }
      catch { setMessage(t("Cancelaste la aprobación. No se movió dinero.")); return; }
      setSignature(sig); setStep(migrateTo ? t("Cerrando tu bóveda actual…") : t("Confirmando tu retiro…"));
      for (let attempt = 0; attempt < 60; attempt++) {
        const status = await readStatus({ data: { signature: sig } }).catch(() => ({ status: "pending" as const }));
        if (status.status === "failed") { setMessage(t("La red rechazó el retiro. No se cobró comisión y tu dinero sigue en la bóveda.")); return; }
        if (status.status !== "pending") {
          if (!migrateTo) void reportAffiliate(sig, "exit", { percent, amountUsd: (next.net ?? result?.net)?.replace(/,/g, ""), vault: vaultSymbol(vaultId) });
          // Convert leftover JupUSD / vault tokens to USDC too (free swaps, one signature each). The SOL network reserve stays.
          if (!migrateTo) {
            try {
              const swept = await sweepLeftovers(address, session.signAndSend, (_symbol, i, n) => { setPhase(2); setStep(t("Retiro listo. Terminando…")); });
              void swept;
            } catch { /* silent: leftovers stay in the wallet */ }
          }
                    setFinished(true); setMessage(t("Retiro confirmado."));
          for (const k of ["real-solana", "meteora-history", "my-wallet", "my-wallet-tokens", "start-guide"]) await queryClient.invalidateQueries({ queryKey: [k, address] });
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, attempt < 10 ? 800 : 2_000));
      }
      setMessage(t("La confirmación tarda más de lo habitual. Revisa tu billetera antes de intentarlo otra vez."));
    } catch { setMessage(t("No se pudo preparar el retiro. No se movió dinero.")); }
    finally { setPending(false); setStep(""); }
  }
  const prefilled = Boolean(wallet && position);
  const ready = !!result?.success && !signature && !finished;
  const inputs = <>
    <label className="grid gap-2 text-sm">{t("Wallet propietaria")}<Input aria-label={t("Wallet propietaria")} value={address} disabled={pending || Boolean(wallet) || Boolean(signature)} maxLength={44} onChange={(e) => { setAddress(e.target.value.trim()); setResult(null); setAccepted(false); }} /></label>
    <label className="grid gap-2 text-sm">{t("Dirección de la posición")}<Input aria-label={t("Dirección de la posición")} value={positionAddress} disabled={pending || Boolean(position) || Boolean(signature)} maxLength={44} onChange={(e) => { setPositionAddress(e.target.value.trim()); setResult(null); setAccepted(false); }} /></label>
  </>;
  // A move ends in a deposit: own-wallet accounts activate before anything leaves the current vault.
  if (migrateTo && activation.open && !signature && !pending) return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><ActionSheetContent closeLabel={t("Cerrar")}><AdvancedActivation onDone={activation.done} onCancel={onClose} /></ActionSheetContent></Dialog>;
  return <Dialog open onOpenChange={(open) => { if (open || pending) return; if (ready && !kept) setKept(true); else onClose(); }}><ActionSheetContent closeLabel={t("Cerrar")}>
    {kept ? <FundsKeptCard where="vault" onDone={onClose} /> : <>
    <DialogTitle>{migrateTo ? t("Cambiar a {v}", { v: t((dest ?? migrateTo).name) }) : <>{t("Retirar ·")}{" "}{coinLabel(vaultSymbol(vaultId))}</>}</DialogTitle>
    <DialogDescription>{migrateTo ? (rotate || percent === 100 ? t("Movemos todo tu dinero y ganancias.") : t("Mueves el {p}% y el resto sigue en tu bóveda actual.", { p: String(percent) })) : t("Elige cuánto retirar a tus dólares disponibles.")}</DialogDescription>
    {!migrateTo && !finished && !signature && <div role="radiogroup" aria-label={t("Cuánto retirar")} className="grid grid-cols-4 gap-2">{EXIT_PERCENTS.map((p) => <Button key={p} type="button" role="radio" aria-checked={percent === p} variant={percent === p ? "default" : "outline"} className="h-auto min-h-11 flex-col gap-0 px-1 py-1.5" disabled={Boolean(step)} onClick={() => { setPercent(p); setPctText(String(p)); setResult(null); setAccepted(false); setMessage(null); }}><span>{p === 100 ? t("Todo") : `${p}%`}</span>{usdFor(p) && <span className="text-[11px] font-normal tabular-nums opacity-80">{usdFor(p)}</span>}</Button>)}</div>}
    {!migrateTo && !finished && !signature && <TapAmount label={t("Porcentaje a retirar")} inputMode="numeric" maxLength={3} suffix="%" value={pctText} disabled={pending} onChange={(v) => { const d = v.replace(/\D/g, "").slice(0, 3); setPctText(d); const n = Number(d); if (n >= 1 && n <= 100 && n !== percent) { setPercent(n); setResult(null); setAccepted(false); setMessage(null); } }} onCommit={() => setPctText(String(percent))} />}
    {!migrateTo && !finished && !signature && percent !== 100 && <p className="text-xs text-muted-foreground">{t("Retiras el {p}% y el resto sigue invirtiendo en la bóveda.", { p: String(percent) })}</p>}
    {migrateTo && !rotate && !finished && !signature && <div role="radiogroup" aria-label={t("Cuánto mover")} className="grid grid-cols-3 gap-2">{MOVE_PERCENTS.map((p) => <Button key={p} type="button" role="radio" aria-checked={percent === p} variant={percent === p ? "default" : "outline"} className="min-h-11" disabled={Boolean(step)} onClick={() => { setPercent(p); setPctText(String(p)); setResult(null); setAccepted(false); setMessage(null); }}>{p === 100 ? t("Todo") : `${p}%`}</Button>)}</div>}
    {migrateTo && signature && <MoveSteps current={finished ? 2 : 1} from={coinLabel(vaultSymbol(vaultId))} to={t((dest ?? migrateTo).name)} />}
    {!migrateTo && two && signature && !finished && <ProgressSteps steps={[t("Retirar de la bóveda"), t("Pasar a dólares")]} current={phase} />}
    {migrateTo && !signature && <div role="radiogroup" aria-label={t("Bóveda destino")} className="grid gap-2">{destOptions.map((v, i) => { const apr = destYields[i]?.data?.apr; const on = dest?.id === v.id; return <button key={v.id} type="button" role="radio" aria-checked={on} disabled={pending} onClick={() => setDest(v)} className={`flex items-center justify-between rounded-lg border p-3 text-left text-sm ${on ? "border-primary bg-primary/10" : "border-border"}`}><span className="font-semibold">{t(v.name)}</span><span className="tabular-nums text-primary">{apr == null ? "—" : `${apr.toFixed(1)}% APR`}</span></button>; })}</div>}
    {finished && migrateTo && onMigrated ? <div role="status" className="grid gap-3"><p className="flex items-center gap-2 font-semibold"><LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" />{t("Cierre listo. Abriendo tu nueva bóveda…")}</p><Button size="lg" onClick={() => dest && onMigrated(result?.minimumNet ?? "", dest)}>{t("Paso 2: depositar en {v}", { v: t((dest ?? migrateTo).name) })}</Button></div> : finished ? <><p role="status" className="sr-only">{message}</p><ActionSuccess destination="/wallet" doneLabel={t("Ir a mi Billetera")} title={t("¡Retiro completado!")} amount={result?.net ? { value: result.net, unit: "$", label: "≈" } : undefined} details={[{ label: t("Operación"), value: percent === 100 ? t("Retiro total de bóveda") : t("Retiro del {p}% de bóveda", { p: String(percent) }) }, { label: t("Origen"), value: t("Bóveda {v}", { v: coinLabel(vaultSymbol(vaultId)) }) }, { label: t("Destino"), value: t("Tu billetera") }, ...(percent === 100 && result?.rentSol ? [{ label: t("Garantía de apertura"), value: t("Devuelta") }] : [])]} body={percent === 100 ? t("Tus dólares ya están en tu billetera. También recuperaste la garantía de apertura.") : t("Tus dólares ya están en tu billetera. El resto sigue invertido.")} signature={signature} onClose={onClose} />{sweepNote && <p role="status" className="text-sm text-muted-foreground">{sweepNote}</p>}</> : <>
    {!prefilled && inputs}
    {(!result || !result.success) && <Button variant={result ? "outline" : "default"} disabled={pending || !input.success} onClick={() => void run()}>{pending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" /> : <ReceiptText className="mr-2 h-4 w-4" />}{pending ? t("Calculando tu retiro…") : t("Revisar retiro")}</Button>}
    {result && <div role="status" className="grid gap-3 text-sm">
      {!result.success && <><p className="font-semibold">{t("Retiro no disponible")}</p><p className="leading-6 text-muted-foreground">{result.message}</p></>}
      {result.gross && <>
        <ReceiveCard label={migrateTo ? t("Moverás aproximadamente") : t("Recibes aproximadamente")} amount={result.net ?? "—"} unit="$" sub={result.minimumNet ? `${t("Mínimo garantizado:")} $${result.minimumNet}` : undefined} />
        {live && <p className="flex items-center justify-between gap-2 text-xs text-muted-foreground" aria-live="off"><span className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full bg-primary ${refreshing ? "animate-pulse" : ""}`} />{refreshing ? t("Actualizando precio…") : t("Precio en vivo · actualizado hace {s} s", { s: String(age) })}</span><button type="button" className="underline disabled:opacity-50" disabled={refreshing || pending} onClick={() => void refresh()}>{t("Actualizar")}</button></p>}
        <DetailsToggle><dl className="grid gap-2 rounded-xl border border-border p-4">
          <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Valor de tu posición")}</dt><dd>${result.gross}</dd></div>
          {<div className="flex justify-between gap-3"><dt><ServiceFeeLabel t={t} /></dt><dd>−${result.fee}</dd></div>}
                  </dl></DetailsToggle>
      </>}
    </div>}
    {result && !result.success && result.remainingTokenRaw && result.remainingTokenRaw !== "0" && <p role="alert" className="text-xs leading-5 text-destructive">{t("Diferencia de tokens tras la conversión:")}{" "}{result.remainingTokenRaw} {t("unidades mínimas. No es un importe en USD; la liquidación no está validada.")}</p>}
    {canSign && result?.success && !signature && <><Button size="lg" className="sheet-action" disabled={pending} onClick={() => void signWithdrawal()}>{pending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" /> : <PenLine className="mr-2 h-4 w-4" />}{pending ? step : message && !finished ? t("Intentar de nuevo") : migrateTo ? t("Confirmar cambio") : t("Confirmar retiro")}</Button></>}
    {!canSign && <p role="note" className="text-xs leading-5 text-muted-foreground">{t("Conecta la wallet propietaria para firmar esta liquidación. No hay movimientos hasta que firmes.")}</p>}
    {signature && pending && step && <WorkingLine text={step} />}
    {message && <SignalErrorCard message={message} />}
    {signature && !pending && <Link to="/wallet" onClick={onClose} className="text-xs underline">{t("Ver en tu billetera")}</Link>}
    </>}
    </>}
  </ActionSheetContent></Dialog>;
}
