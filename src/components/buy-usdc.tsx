import { IncomingFunds } from "./incoming-funds";
import { CoinbaseCoinsOption } from "@/components/coin-arrival";
import { useNavigate } from "@tanstack/react-router";
import { useT } from "@/lib/i18n";
import { CARD_MIN_USD } from "@/lib/onboarding";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRightLeft, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { getRealWallet } from "@/lib/solana.functions";
import { decimalToUnits } from "@/lib/onboarding";
import { saveResumeDeposit, saveResumePlay, type ResumeDeposit, type ResumePlay } from "@/lib/resume-deposit";
import { holdSessionForExternalFlow } from "@/components/idle-logout";
import { startIntent } from "@/lib/coin-arrival";
import { TokenIcon } from "@/components/token-icon";
import { coinbaseOnrampStatus, recordCoinbaseOnramp, startCoinbaseBuy } from "@/lib/coinbase-offramp.functions";
import { SofiaGuide } from "@/components/sofia-guide";
import { FIRST_FUND_METHOD_STEPS, FIRST_FUND_BUY_STEPS } from "@/lib/sofia-guide";
import { readWalletJourney } from "@/lib/wallet-journey";
import { MoneygramCash, useMoneygramAccess } from "@/components/moneygram-cash";

type Receipt = { added: bigint; total: bigint };
const usdc = (v: bigint) => (Number(v) / 1e6).toFixed(2);

/** One "Add funds" button: users with network reserve buy USDC directly; others get the starter card purchase (auto-activated by StartGuide). */
export function BuyUsdc({ className, auto, hot, needMicro, resume, resumePlay, label, onFinished, disabled = false }: { disabled?: boolean; onFinished?: () => void; label?: string; resume?: Omit<ResumeDeposit, "at" | "baseline">; resumePlay?: Omit<ResumePlay, "at" | "baseline">; className?: string; only?: "SOL" | "USDC"; auto?: number; hot?: boolean; needMicro?: bigint | undefined }) {
  const t = useT();
  const navigate = useNavigate();
  const [transferring, setTransferring] = useState(false);
  const [incomingBusy, setIncomingBusy] = useState(false);
  const session = useBovedaSession();
  const read = useServerFn(getRealWallet);
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [cbMenu, setCbMenu] = useState(false);
  const [cbTransfer, setCbTransfer] = useState(false);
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
  function add() { setError(null); setReceipt(null); setTransferring(false); setCbMenu(false); setCbTransfer(false); setCashIn(false); setChoosing(true); }
  async function rememberTransfer() {
    const before = await balances();
    if (resume) saveResumeDeposit({ ...resume, baseline: before.usdc.toString() });
    if (resumePlay) saveResumePlay({ ...resumePlay, baseline: before.usdc.toString() });
  }
  function finishTransfer() { setChoosing(false); setTransferring(false); setCbTransfer(false); setCbMenu(false); void queryClient.invalidateQueries(); if (onFinished) onFinished(); else if (resume || resumePlay) void navigate({ to: "/wallet" }); }
  /** Buy cbBTC or TRUMP on Coinbase straight into the user's wallet; Sofía's vault card picks it up when it lands. */
  async function buyCoin(asset: "BTC" | "TRUMP") {
    if (!address) return;
    setError(null);
    window.__lovableEvents?.track?.("project.deposit_method_selected", { method: `coinbase_${asset.toLowerCase()}`, list: "coinbase" });
    const tab = window.open("", "_blank");
    const release = holdSessionForExternalFlow();
    try {
      const r = await cbBuy({ data: { wallet: address, asset, origin: window.location.origin } });
      if (!r.success) throw new Error(r.error);
      startIntent(address);
      if (tab) tab.location.href = r.url; else window.location.href = r.url;
      setChoosing(false); setCbMenu(false);
    } catch (e) {
      tab?.close();
      setError(t("No se pudo abrir la compra: {message}", { message: t(e instanceof Error ? e.message : String(e)) }));
    } finally { release(); }
  }
  async function pay(provider: "coinbase" | "card", method: "coinbase" | "card" | "apple_pay" | "paypal" = provider) {
    setChoosing(false); setError(null);
    window.__lovableEvents?.track?.("project.deposit_method_selected", { method, list: "methods" });
    // Open the Coinbase tab synchronously so pop-up blockers allow it.
    const tab = provider === "coinbase" ? window.open("", "_blank") : null;
    const release = provider === "coinbase" ? holdSessionForExternalFlow() : () => {};
    try {
      const before = await balances();
      if (provider === "coinbase") {
        // Remember what the person was doing plus the dollars held right now, so the return waits for the NEW dollars.
        if (resume) saveResumeDeposit({ ...resume, baseline: before.usdc.toString() });
        if (resumePlay) saveResumePlay({ ...resumePlay, baseline: before.usdc.toString() });
        // Always USDC in US dollars (never SOL); the network reserve refills from USDC.
        const r = await cbBuy({ data: { wallet: address ?? "", asset: "USDC", origin: window.location.origin, ...(needMicro && needMicro > 0n ? { amountUsd: Number(needMicro) / 1e6 } : {}) } });
        if (!r.success) { tab?.close(); throw new Error(r.error); }
        if (tab) tab.location.href = r.url; else window.location.href = r.url;
      } else {
        // Card purchases are always USDC priced in US dollars, so a typed "10" can never mean 10 SOL; the network reserve refills from USDC.
        if (!session.buyUsdc) throw new Error("Pago con tarjeta no disponible");
        await session.buyUsdc(needMicro && needMicro > 0n ? Number(needMicro) / 1e6 : undefined);
      }
      setWaiting(true);
      // Watch for the purchased USDC to land (up to ~5 min) and show a receipt.
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => setTimeout(r, 5000));
        const now = await balances().catch(() => null);
        if (now && now.usdc > before.usdc) { if (onFinished) onFinished(); else setReceipt({ added: now.usdc - before.usdc, total: now.usdc }); void queryClient.invalidateQueries(); if (provider === "coinbase") { void cbRecord().then(() => setCardUnlocked(true)).catch(() => {}); } break; }
      }
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      if (!/exit|clos|cancel/i.test(m)) setError(t("No se pudo abrir la compra: {message}", { message: t(m) }));
    } finally { setWaiting(false); release(); }
  }

  return <div className={className}>
    {auto ? waiting && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={16} className="animate-spin" />{t("Esperando tus dólares…")}</p> : <div className="flex flex-wrap gap-2">
      <Button onClick={() => void add()} disabled={waiting || disabled} className={hot ? "hot-cta w-full font-bold text-hot-surface" : undefined}>{waiting ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}{waiting ? t("Esperando tus dólares…") : (label ?? t("Depositar dólares"))}</Button>
    </div>}
    <Dialog open={choosing} onOpenChange={(v) => { if (!incomingBusy) setChoosing(v); }}><ActionSheetContent closeLabel={t("Cerrar")}>
      <SofiaGuide reserveClose steps={cbMenu ? FIRST_FUND_BUY_STEPS : FIRST_FUND_METHOD_STEPS} stage={cbMenu ? "funding-buy" : "funding-method"} autoStart={resume?.vaultId === "btc" && readWalletJourney() === "deposit"} blocked={transferring || incomingBusy || waiting}>
      <DialogHeader><div className="flex items-center gap-1">{(cbMenu || cashIn) && <Button size="icon" variant="ghost" aria-label={t("Cambiar método de depósito")} className="-ml-2 size-8 shrink-0" onClick={() => { setCbMenu(false); setCashIn(false); }}><ArrowLeft size={18} /></Button>}<DialogTitle>{t("Depositar dólares")}</DialogTitle></div><DialogDescription>{t("Compra dólares o transfiérelos desde otra app.")}</DialogDescription></DialogHeader>
      {cashIn ? <MoneygramCash wallet={address} flow="cash-in" onBusyChange={setIncomingBusy} onClose={() => { setIncomingBusy(false); setCashIn(false); setChoosing(false); void queryClient.invalidateQueries(); }} /> : transferring ? <IncomingFunds {...(cbTransfer ? { initialSource: "coinbase" as const } : {})} onClose={finishTransfer} onStart={rememberTransfer} onBusy={setIncomingBusy} onBackToOptions={() => { setIncomingBusy(false); setTransferring(false); setCbTransfer(false); }} {...(resume || resumePlay ? { onContinue: finishTransfer } : {})} {...(needMicro ? { initialAmount: (Number(needMicro) / 1e6).toFixed(2) } : {})} /> : cbMenu ? <div className="grid gap-3">
        <Button data-sofia="first-buy" variant="outline" type="button" onClick={() => void pay("coinbase")} className="h-auto whitespace-normal grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-border p-3 text-left text-sm transition-colors hover:bg-muted"><img src="/brands/coinbase.svg" alt="" width={32} height={32} className="size-8 shrink-0 rounded-md" /><span className="min-w-0"><span className="block font-semibold">{t("Comprar dólares")}</span><span className="block text-xs text-muted-foreground">{t("Compra directa de USDC (1 USDC ≈ $1). El monto se escribe en dólares.")}</span></span></Button>
        {([["BTC", "Comprar Bitcoin (cbBTC)", "Llega directo a tu cuenta y Sofía te ayuda a depositarlo en la Bóveda Bitcoin."], ["TRUMP", "Comprar TRUMP", "Llega directo a tu cuenta y Sofía te ayuda a depositarlo en la Bóveda TRUMP."]] as const).map(([asset, title, desc]) => <button key={asset} type="button" data-testid={`coinbase-buy-${asset.toLowerCase()}`} onClick={() => void buyCoin(asset)} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-border p-3 text-left text-sm transition-colors hover:bg-muted"><TokenIcon symbol={asset} size={32} /><span className="min-w-0"><span className="block font-semibold">{t(title)}</span><span className="block text-xs text-muted-foreground">{t(desc)}</span></span></button>)}
        <CoinbaseCoinsOption wallet={address} />
        <button type="button" onClick={() => { setCbTransfer(true); setTransferring(true); window.__lovableEvents?.track?.("project.deposit_method_selected", { method: "coinbase_transfer", list: "coinbase" }); }} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-border p-3 text-left text-sm transition-colors hover:bg-muted"><ArrowRightLeft size={20} className="text-primary" /><span className="min-w-0"><span className="block font-semibold">{t("Enviar dólares desde mi Coinbase")}</span><span className="block text-xs text-muted-foreground">{t("Ya tienes dólares en Coinbase: te damos tu dirección para enviarlos.")}</span></span></button>
      </div> : <div className="grid gap-3">
        <Button data-sofia="first-funding" variant="outline" type="button" onClick={() => setCbMenu(true)} className="h-auto whitespace-normal flex items-start gap-3 rounded-xl border-2 border-primary bg-primary/10 p-4 text-left transition-colors hover:bg-primary/20">
          <img src="/brands/coinbase.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-md" />
          <span className="min-w-0"><span className="flex flex-wrap items-center gap-2"><span className="block font-semibold">Coinbase</span><span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">{t("Recomendado")}</span></span>
          <span className="text-xs text-muted-foreground">{t("Compra dólares, envíalos desde tu Coinbase o trae cbBTC y TRUMP.")}</span></span>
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
