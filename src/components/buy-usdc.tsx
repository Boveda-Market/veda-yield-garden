import { IncomingFunds } from "./incoming-funds";
import { CoinbaseDelayNotice } from "./coinbase-delay-notice";
import { balanceRefresh } from "@/lib/balance-refresh";
import { useNavigate } from "@tanstack/react-router";
import { useI18n, useT } from "@/lib/i18n";
import { CARD_MIN_USD } from "@/lib/onboarding";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { getRealWallet } from "@/lib/solana.functions";
import { decimalToUnits } from "@/lib/onboarding";
import { saveResumeDeposit, saveResumePlay, type ResumeDeposit, type ResumePlay } from "@/lib/resume-deposit";
import { holdSessionForExternalFlow } from "@/components/idle-logout";
import { coinbaseOnrampStatus, recordCoinbaseOnramp, startCoinbaseBuy } from "@/lib/coinbase-offramp.functions";
import { SofiaGuide } from "@/components/sofia-guide";
import { FIRST_FUND_METHOD_STEPS } from "@/lib/sofia-guide";
import { readWalletJourney } from "@/lib/wallet-journey";
import { MoneygramCash, useMoneygramAccess } from "@/components/moneygram-cash";
import { navigateToCoinbase } from "@/lib/coinbase-navigation";
import { coinbasePlayFunding, depositFunding, rememberCoinbaseDeposit } from "@/lib/deposit-funding";

type Receipt = { added: bigint; total: bigint };
const usdc = (v: bigint) => (Number(v) / 1e6).toFixed(2);

/** One "Add funds" button: users with network reserve buy USDC directly; others get the starter card purchase (auto-activated by StartGuide). */
export function BuyUsdc({ className, auto, hot, needMicro, fundingTotalMicro, resume, resumePlay, label, onFinished, disabled = false, coinbaseOnly = false, hidePlayFundingNotice = false, buttonVariant = "default" }: { buttonVariant?: "default" | "ghost"; hidePlayFundingNotice?: boolean; coinbaseOnly?: boolean; disabled?: boolean; onFinished?: () => void; label?: string; resume?: Omit<ResumeDeposit, "at" | "baseline">; resumePlay?: Omit<ResumePlay, "at" | "baseline">; className?: string; only?: "SOL" | "USDC"; auto?: number; hot?: boolean; needMicro?: bigint | undefined; fundingTotalMicro?: bigint | undefined }) {
  const t = useT();
  const { lang } = useI18n();
  const playStake = resumePlay ? decimalToUnits(resumePlay.amount, 6) ?? 0n : 0n;
  const playFunding = resumePlay && needMicro != null ? coinbasePlayFunding(needMicro, playStake) : null;
  const playTotal = fundingTotalMicro ?? playStake;
  const playReserve = playTotal > playStake ? playTotal - playStake : 0n;
  const playAvailable = needMicro != null && playTotal > needMicro ? playTotal - needMicro : 0n;
  const playRounding = playFunding && needMicro != null ? playFunding.buy - needMicro - playFunding.cushion : 0n;
  const en = lang === "en";
  const playFundingNotice = playFunding && playFunding.buy > 0n ? <div className="space-y-2">
    <dl aria-label={en ? "USDC purchase breakdown" : "Desglose de compra de USDC"} className="grid gap-1.5 rounded-xl bg-muted p-3 text-sm">
      {[
        [en ? "Your play" : "Tu jugada", `$${usdc(playStake)}`],
        [en ? "Operations reserve" : "Reserva de operaciones", `$${usdc(playReserve)}`],
        ...(playFunding.cushion > 0n ? [[en ? "Cushion for your $5 play" : "Colchón para tu jugada de $5", `$${usdc(playFunding.cushion)}`]] : []),
        [en ? "Available balance" : "Saldo disponible", `−$${usdc(playAvailable)}`],
        ...(playRounding > 0n ? [[en ? "Rounding" : "Redondeo", `$${usdc(playRounding)}`]] : []),
      ].map(([name, value]) => <div key={name} className="flex justify-between gap-3"><dt className="text-muted-foreground">{name}</dt><dd className="shrink-0 tabular-nums">{value}</dd></div>)}
      <div className="flex justify-between gap-3 border-t border-border pt-2 font-semibold"><dt>{en ? "USDC to receive" : "USDC a recibir"}</dt><dd className="shrink-0 tabular-nums">${usdc(playFunding.buy)}</dd></div>
    </dl>
    <p className="text-xs leading-5 text-muted-foreground">{en ? `Coinbase adds its charges separately. The reserve covers your play's transactions; ${playFunding.cushion > 0n ? "the cushion and rounding stay" : "any excess stays"} in your Wallet without increasing your stake. Check the USDC you will receive before paying.` : `Coinbase suma sus cargos aparte. La reserva cubre los movimientos de tu jugada; ${playFunding.cushion > 0n ? "el colchón y el redondeo quedan" : "el sobrante queda"} en Billetera sin aumentar tu apuesta. Revisa los USDC que recibirás antes de pagar.`}</p>
  </div> : null;
  const navigate = useNavigate();
  const [transferring, setTransferring] = useState(false);
  const mountedRef = useRef(true);
  useEffect(() => () => { mountedRef.current = false; }, []);
  const [incomingBusy, setIncomingBusy] = useState(false);
  const session = useBovedaSession();
  const read = useServerFn(getRealWallet);
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  // Preparing the Coinbase link takes a few seconds: say so instead of leaving a silent screen.
  const [opening, setOpening] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [cashIn, setCashIn] = useState(false);
  const cashOffered = useMoneygramAccess(session.walletAddress, choosing && session.authenticated).data?.available === true;
  const cbBuy = useServerFn(startCoinbaseBuy);
  const cbStatus = useServerFn(coinbaseOnrampStatus);
  const cbRecord = useServerFn(recordCoinbaseOnramp);
  const [cardUnlocked, setCardUnlocked] = useState(false);
  useEffect(() => { if (session.authenticated) void cbStatus().then((r) => setCardUnlocked(r.done)).catch(() => {}); }, [session.authenticated]); // eslint-disable-line react-hooks/exhaustive-deps
  const address = session.walletAddress;
  // One tap: when the parent bumps `auto`, open checkout immediately.
  useEffect(() => { if (auto) void add(); }, [auto]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!session.authenticated || !address) return null;

  async function balances() {
    const r = await read({ data: { wallet: address ?? "" } });
    if (!r.success) throw new Error(r.error);
    return { sol: decimalToUnits(r.data.sol, 9) ?? 0n, usdc: decimalToUnits(r.data.usdc, 6) ?? 0n };
  }
  function add() { setError(null); setReceipt(null); setTransferring(false); setCashIn(false); if (coinbaseOnly) void pay("coinbase"); else setChoosing(true); }
  async function rememberTransfer() {
    const before = await balances();
    if (resume) saveResumeDeposit({ ...resume, baseline: before.usdc.toString() });
    if (resumePlay) saveResumePlay({ ...resumePlay, baseline: before.usdc.toString() });
  }
  function finishTransfer() { setChoosing(false); setTransferring(false); void queryClient.invalidateQueries(); if (onFinished) onFinished(); else if (resume || resumePlay) void navigate({ to: "/wallet" }); }
  async function pay(provider: "coinbase" | "card", method: "coinbase" | "card" | "apple_pay" | "paypal" = provider) {
    setChoosing(false); setError(null);
    window.__lovableEvents?.track?.("project.deposit_method_selected", { method, list: "methods" });
    const release = provider === "coinbase" ? holdSessionForExternalFlow() : () => {};
    if (provider === "coinbase") setOpening(true);
    try {
      const before = await balances();
      if (!mountedRef.current) return;
      if (provider === "coinbase") {
        // Remember what the person was doing plus the dollars held right now, so the return waits for the NEW dollars.
        if (resume) saveResumeDeposit({ ...resume, baseline: before.usdc.toString() });
        if (resumePlay) saveResumePlay({ ...resumePlay, baseline: before.usdc.toString() });
        // Always USDC in US dollars (never SOL); the network reserve refills from USDC.
        const missing = fundingTotalMicro != null ? (fundingTotalMicro > before.usdc ? fundingTotalMicro - before.usdc : 0n) : needMicro;
        const buyMicro = resumePlay && missing != null ? coinbasePlayFunding(missing, playStake).buy : fundingTotalMicro != null ? depositFunding(fundingTotalMicro, 0n, before.usdc).buy : needMicro;
        if (buyMicro != null && buyMicro > 5_000_000_000n) throw new Error(t("El monto sugerido supera el máximo de Coinbase. Reduce el monto del depósito."));
        const r = await cbBuy({ data: { wallet: address ?? "", asset: "USDC", origin: window.location.origin, ...(buyMicro && buyMicro > 0n ? { amountUsd: Number(buyMicro) / 1e6, ...(resumePlay ? { receiveExact: true } : {}) } : {}) } });
        if (!mountedRef.current) return;
        if (!r.success) throw new Error(r.error);
        if (fundingTotalMicro != null && resume && session.userId && !session.externalWallet) rememberCoinbaseDeposit(session.userId, address!, resume.vaultId, resume.amount);
        navigateToCoinbase(r.url);
        // If the browser never leaves, stop saying so and fall back to the normal wait.
        setTimeout(() => { if (mountedRef.current) setOpening(false); }, 10_000);
      } else {
        if (resumePlay) saveResumePlay({ ...resumePlay, baseline: before.usdc.toString() });
        // Card purchases are always USDC priced in US dollars, so a typed "10" can never mean 10 SOL; the network reserve refills from USDC.
        if (!session.buyUsdc) throw new Error("Pago con tarjeta no disponible");
        await session.buyUsdc(needMicro && needMicro > 0n ? Number(needMicro) / 1e6 : undefined);
      }
      setWaiting(true);
      // Watch for the purchased USDC to land (up to ~5 min) and show a receipt.
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => setTimeout(r, 5000));
        const now = await balances().catch(() => null);
        if (now && now.usdc > before.usdc) { if (address) balanceRefresh(queryClient).refresh(address, !onFinished); if (onFinished) onFinished(); else setReceipt({ added: now.usdc - before.usdc, total: now.usdc }); void queryClient.invalidateQueries(); if (provider === "coinbase") { void cbRecord().then(() => setCardUnlocked(true)).catch(() => {}); } break; }
      }
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      if (!/exit|clos|cancel/i.test(m)) setError(t("No se pudo abrir la compra: {message}", { message: t(m) }));
    } finally { setWaiting(false); setOpening(false); release(); }
  }

  return <div className={className}>
    {coinbaseOnly && <CoinbaseDelayNotice />}
    {coinbaseOnly && !hidePlayFundingNotice && playFundingNotice}
    {auto ? (waiting || opening) && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={16} className="animate-spin" />{t(opening ? "Abriendo Coinbase…" : "Esperando tus USDC…")}</p> : <div className="flex flex-wrap gap-2">
      <Button variant={buttonVariant} size={buttonVariant === "ghost" ? "sm" : "default"} onClick={() => void add()} disabled={waiting || opening || disabled} className={hot ? "hot-cta w-full font-bold text-hot-surface" : buttonVariant === "ghost" ? "w-full text-xs text-muted-foreground" : undefined}>{waiting || opening ? <Loader2 size={16} className="animate-spin" /> : buttonVariant === "ghost" ? null : <CreditCard size={16} />}{opening ? t("Abriendo Coinbase…") : waiting ? t("Esperando tus USDC…") : (label ?? t("Depositar USDC"))}</Button>
    </div>}
    <Dialog open={choosing} onOpenChange={(v) => { if (!incomingBusy) setChoosing(v); }}><ActionSheetContent closeLabel={t("Cerrar")}>
      <SofiaGuide reserveClose steps={FIRST_FUND_METHOD_STEPS} stage="funding-method" autoStart={resume?.vaultId === "btc" && readWalletJourney() === "deposit"} blocked={transferring || incomingBusy || waiting}>
      <DialogHeader><div className="flex items-center gap-1">{cashIn && <Button size="icon" variant="ghost" aria-label={t("Cambiar método de depósito")} className="-ml-2 size-8 shrink-0" onClick={() => { setCashIn(false); }}><ArrowLeft size={18} /></Button>}<DialogTitle>{t("Depositar USDC")}</DialogTitle></div><DialogDescription>{t("Compra USDC o transfiérelos desde otra app.")}</DialogDescription></DialogHeader>
      {!transferring && !cashIn && playFundingNotice}
      {cashIn ? <MoneygramCash wallet={address} flow="cash-in" onBusyChange={setIncomingBusy} onClose={() => { setIncomingBusy(false); setCashIn(false); setChoosing(false); void queryClient.invalidateQueries(); }} /> : transferring ? <IncomingFunds onClose={finishTransfer} onStart={rememberTransfer} onBusy={setIncomingBusy} onBackToOptions={() => { setIncomingBusy(false); setTransferring(false); }} {...(resume || resumePlay ? { onContinue: finishTransfer } : {})} {...(needMicro ? { initialAmount: (Number(needMicro) / 1e6).toFixed(2) } : {})} /> : <div className="grid gap-3">
        <CoinbaseDelayNotice />
        <Button data-sofia="first-funding" variant="outline" type="button" onClick={() => void pay("coinbase")} className="h-auto whitespace-normal flex items-start gap-3 rounded-xl border-2 border-primary bg-primary/10 p-4 text-left transition-colors hover:bg-primary/20">
          <img src="/brands/coinbase.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-md" />
          <span className="min-w-0"><span className="flex flex-wrap items-center gap-2"><span className="block font-semibold">Coinbase</span><span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">{t("Recomendado")}</span></span>
          <span className="text-xs text-muted-foreground">{t("Compra USDC para depositarlos en tu Billetera.")}</span></span>
        </Button>
        <Button variant="outline" className="h-auto justify-start gap-3 rounded-lg p-4 text-left" onClick={() => { setTransferring(true); window.__lovableEvents?.track?.("project.deposit_method_selected", { method: "transfer", list: "methods" }); }}><img src="/brands/venmo.svg" alt="" className="size-8 rounded-md" /><span className="min-w-0 whitespace-normal"><span className="block font-semibold">{t("Transferir desde otra app")}</span><span className="text-xs text-muted-foreground">Venmo, PayPal, Coinbase…</span></span></Button>
        {cashOffered && <Button variant="outline" className="h-auto justify-start gap-3 rounded-lg p-4 text-left" onClick={() => { setCashIn(true); window.__lovableEvents?.track?.("project.deposit_method_selected", { method: "moneygram_cash", list: "methods" }); }}><img src="/brands/moneygram.svg" alt="" className="size-8 rounded-md" /><span className="min-w-0 whitespace-normal"><span className="block font-semibold">{t("Depositar efectivo")}</span><span className="text-xs text-muted-foreground">{t("Entrega tu efectivo en una tienda MoneyGram.")}</span></span></Button>}
        {session.buyUsdc && <>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("O paga con")}</p>
          <div className="grid grid-cols-3 gap-2">
            {([{ method: "apple_pay", name: "Apple Pay" }, { method: "paypal", name: "PayPal" }, { method: "card", name: t("Tarjeta") }] as const).map(({ method, name }) => <button key={method} type="button" onClick={() => void pay("card", method)} className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border border-border p-2 text-sm font-semibold transition-colors hover:bg-muted"><CreditCard size={18} className="text-muted-foreground" />{name}</button>)}
          </div>
          <p className="text-xs text-muted-foreground">{t("Apple Pay, Google Pay, PayPal o tarjeta de débito vía MoonPay · Mínimo")} ${CARD_MIN_USD}. {t("Los métodos disponibles dependen de tu país.")}</p>
        </>}
      </div>}
      </SofiaGuide>
    </ActionSheetContent></Dialog>
    {receipt && <div role="status" className="mt-3 rounded-xl border border-primary/40 bg-primary/10 p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={16} className="text-primary" />{t("¡Fondos añadidos!")}</p>
      <dl className="mt-2 divide-y divide-border">
        {[[t("Añadido"), `+${usdc(receipt.added)} USDC`], [t("Servicio Bóveda Market"), "0.00 USDC"], [t("Nuevo saldo"), `${usdc(receipt.total)} USDC`]].map(([k, v]) => <div key={k} className="flex justify-between py-1.5"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      <p className="mt-1 text-xs text-muted-foreground">{t("La pasarela de pago puede cobrar su propio cargo, que ves antes de pagar.")}</p>
      <Button size="sm" variant="ghost" className="mt-1" onClick={() => setReceipt(null)}>{t("Listo")}</Button>
    </div>}
    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
  </div>;
}
