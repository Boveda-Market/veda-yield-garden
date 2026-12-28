import { firstPlayFundsPollMs, firstPlayReservePollMs } from "@/lib/idle-reads";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { Headset } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { requestSessionEngine } from "@/lib/session-host";
import { HostedSession } from "@/components/session-host";
import { LoginSheet } from "@/components/login-nudge";
import { BuyUsdc } from "@/components/buy-usdc";
import { MarketWait } from "@/components/market-wait";
import { Dialog, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { Button } from "@/components/ui/button";
import { TapAmount } from "@/components/ui/tap-amount";
import { decimalToUnits } from "@/lib/onboarding";
import { PREDICT_MIN_USDC, PREDICT_MAX_USDC, canPlayRound, type LiveRound, type PredictSide } from "@/lib/predict";
import { clearPendingPlay, clearResumePlay, savePendingPlay, type ResumePlay } from "@/lib/resume-deposit";
import { getRealWallet } from "@/lib/solana.functions";
import { prepareGasRefill } from "@/lib/gas-refill.functions";
import { coinbasePlayFunding } from "@/lib/deposit-funding";

function SofiaHeading({ en }: { en: boolean }) {
  return <div className="mb-3 flex items-center gap-2 text-sofia-text"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-sofia-disc"><Headset size={22} aria-hidden /></span><span className="text-sm font-semibold">{en ? "Hi! I'm Sophia" : "¡Hola! Soy Sofía"}</span></div>;
}

/** Only a preview: account access and the eventual live order remain separate authorizations. */
export function FirstPlayJourney({ side, round, fresh, onClose, initialAmount = "5" }: { initialAmount?: string; side: PredictSide; round: LiveRound | null; fresh: boolean; onClose: () => void }) {
  const { lang } = useI18n(); const en = lang === "en";
  const [step, setStep] = useState<"intro" | "amount" | "access">("intro");
  const [amount, setAmount] = useState(initialAmount);
  const units = decimalToUnits(amount, 6);
  const valid = units != null && units >= BigInt(PREDICT_MIN_USDC * 1e6) && units <= BigInt(PREDICT_MAX_USDC * 1e6);
  const price = round && fresh && canPlayRound(round) && Date.now() < round.closeTime * 1000 ? (side === "up" ? round.upPrice : round.downPrice) : null;
  const continueToAccess = () => {
    if (!valid) return;
    savePendingPlay({ market: "BTC", window: "5m", side, amount, followLiveRound: true, entryJourney: true, chooseNewSide: true });
    requestSessionEngine(); setStep("access");
  };
  if (step === "access") return <HostedSession fallback={<MarketWait text="Preparando acceso…" />}><LoginSheet open onOpenChange={(open) => { if (!open) onClose(); }} title={en ? "Create your account to continue" : "Crea tu cuenta para continuar"} body={en ? "Next, we'll help you add USDC with Coinbase, a card, or another app. Nothing has been played yet." : "Después te ayudaremos a añadir USDC con Coinbase, tarjeta u otra app. Todavía no has hecho ninguna jugada."} /></HostedSession>;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><ActionSheetContent centered className="w-[calc(100%-2rem)]" closeLabel={en ? "Close" : "Cerrar"} onOpenAutoFocus={(e) => e.preventDefault()}>
    <SofiaHeading en={en} />
    <DialogTitle className="pr-8 text-xl">{step === "intro" ? (en ? "Let's prepare your first play" : "Vamos a preparar tu primera jugada") : (en ? "How much would you like to play?" : "¿Cuánto quieres jugar?")}</DialogTitle>
    <DialogDescription>{step === "intro" ? (en ? "Choose your amount, create your account, then add USDC with Coinbase, a card, or another app if needed. When you return, you'll choose a new play in the current round." : "Escoge el monto, crea tu cuenta y añade USDC con Coinbase, tarjeta u otra app si te faltan fondos. Al regresar, elegirás una jugada nueva en la ronda actual.") : (en ? "Start with $5 or choose another amount. Nothing has been played yet." : "Comienza con $5 o escoge otro monto. Todavía no has hecho ninguna jugada.")}</DialogDescription>
    {step === "amount" && <div className="space-y-3">
      <TapAmount prefix="$" value={amount} onChange={setAmount} label={en ? "Play amount ($)" : "Monto de la jugada ($)"} />
      <div className="grid grid-cols-4 gap-2">{[5, 10, 20, 50].map((v) => <Button key={v} variant={Number(amount) === v ? "default" : "outline"} aria-pressed={Number(amount) === v} className="min-h-11" onClick={() => setAmount(String(v))}>${v}</Button>)}</div>
      <div className="rounded-xl border border-border bg-muted p-3 text-sm"><div className="flex justify-between gap-2"><span>BTC · 5 min · {side === "up" ? (en ? "Up" : "Sube") : (en ? "Down" : "Baja")}</span><strong>{price ? `${Math.round(price * 100)}%` : "—"}</strong></div>
        {!price && <MarketWait text="Actualizando porcentajes del mercado…" />}
        <p className="mt-1 text-xs text-muted-foreground">{en ? "The price will be updated when you choose your new play." : "El precio se actualizará cuando escojas tu nueva jugada."}</p>
      </div>
      {!valid && <p role="alert" className="text-sm text-destructive">{en ? "Choose an amount between $5 and $250." : "Escoge un monto entre $5 y $250."}</p>}
    </div>}
    <Button className="min-h-11 w-full" disabled={step === "amount" && !valid} onClick={() => step === "intro" ? setStep("amount") : continueToAccess()}>{step === "intro" ? (en ? "Next" : "Siguiente") : (en ? "Continue" : "Continuar")}</Button>
  </ActionSheetContent></Dialog>;
}

/** Resumed only with a verified session, never from a browser draft alone. */
export function FirstPlayFunding({ draft, returned = false, onClose }: { draft: ResumePlay; returned?: boolean; onClose?: () => void }) {
  const session = useBovedaSession(); const { lang } = useI18n(); const en = lang === "en";
  const navigate = useNavigate(); const read = useServerFn(getRealWallet); const reserve = useServerFn(prepareGasRefill);
  const wallet = session.walletAddress;
  const balance = useQuery({ queryKey: ["first-play-funds", wallet, returned ? draft.at : "initial"], enabled: session.authenticated && !!wallet, refetchInterval: firstPlayFundsPollMs(returned), refetchOnWindowFocus: true, retry: 2, queryFn: async () => {
    const r = await read({ data: { wallet: wallet! } });
    if (!r.success) throw new Error("balance unavailable");
    const value = decimalToUnits(r.data.usdc, 6); if (value == null) throw new Error("balance unavailable"); return value;
  } });
  const charge = useQuery({ queryKey: ["first-play-reserve", wallet, returned ? draft.at : "initial"], enabled: session.authenticated && !!wallet, refetchInterval: firstPlayReservePollMs(returned), refetchOnWindowFocus: true, retry: 2, queryFn: async () => {
    const r = await reserve({ data: { wallet: wallet!, activation: true, quoteOnly: true, play: true } });
    if (r.success) return BigInt(r.chargeMicro);
    if (r.ready) return 0n; throw new Error("reserve unavailable");
  } });
  const stake = decimalToUnits(draft.amount, 6);
  const valid = stake != null && stake >= 5_000_000n && stake <= 250_000_000n;
  const total = valid && charge.data != null ? stake + charge.data : null;
  const missing = total != null && balance.data != null ? (total > balance.data ? total - balance.data : 0n) : null;
  const funding = missing != null && stake != null ? coinbasePlayFunding(missing, stake) : null;
  const close = () => { clearPendingPlay(); clearResumePlay(); if (onClose) onClose(); else void navigate({ to: "/mercados", replace: true }); };
  const choose = () => { if (missing !== 0n) return; clearPendingPlay(); clearResumePlay(); savePendingPlay({ market: draft.market, window: draft.window, side: draft.side, amount: draft.amount, followLiveRound: true, chooseNewSide: returned ? draft.chooseNewSide === true : true }); void navigate({ to: "/mercados", replace: true }); };
  const continued = useRef(false);
  useEffect(() => { if (returned && missing === 0n && !balance.isFetching && !charge.isFetching && !continued.current) { continued.current = true; choose(); } }, [returned, missing, balance.isFetching, charge.isFetching]); // eslint-disable-line react-hooks/exhaustive-deps
  const arrived = returned && balance.data != null ? balance.data - BigInt(draft.baseline ?? "0") : null;
  return <Dialog open onOpenChange={(open) => { if (!open) close(); }}><ActionSheetContent centered className="w-[calc(100%-2rem)]" closeLabel={en ? "Close" : "Cerrar"} onOpenAutoFocus={(e) => e.preventDefault()}>
    <SofiaHeading en={en} /><DialogTitle className="pr-8 text-xl">{returned ? (en ? "Let's complete your play funds" : "Completemos los fondos de tu jugada") : (en ? "Your account is ready" : "Tu cuenta está lista")}</DialogTitle>
    <DialogDescription>{en ? "We'll keep your amount. After adding funds, choose a new Up or Down play in the current round." : "Conservaremos tu monto. Después de añadir fondos, escoge una jugada nueva de Sube o Baja en la ronda actual."}</DialogDescription>
    <div className="flex justify-between text-sm"><span>{en ? "Play amount" : "Monto de la jugada"}</span><strong>${draft.amount}</strong></div>
    {returned && balance.data != null && <div role="status" className="rounded-xl bg-muted p-3 text-sm">{en ? `Received: $${(Number(arrived != null && arrived > 0n ? arrived : 0n) / 1e6).toFixed(2)} · Available: $${(Number(balance.data) / 1e6).toFixed(2)}` : `Recibiste: $${(Number(arrived != null && arrived > 0n ? arrived : 0n) / 1e6).toFixed(2)} · Disponible: $${(Number(balance.data) / 1e6).toFixed(2)}`}{missing != null && missing > 0n && <p className="mt-1 font-semibold">{en ? `You need $${(Number(missing) / 1e6).toFixed(2)} more for your play and any required reserve.` : `Te faltan $${(Number(missing) / 1e6).toFixed(2)} para tu jugada y la reserva que haga falta.`}</p>}</div>}
    {missing == null ? <><MarketWait text={!wallet ? "Preparando tu billetera…" : "Preparando fondos…"} />{(balance.isError || charge.isError) && <Button variant="outline" onClick={() => { void balance.refetch(); void charge.refetch(); }}>{en ? "Try again" : "Volver a intentar"}</Button>}</> : missing > 0n ? <>
      <div className="rounded-xl bg-muted p-3 text-sm space-y-2">
        <div className="flex justify-between gap-3"><span>{en ? "Operations reserve" : "Reserva de operaciones"}</span><span>${(Number(charge.data ?? 0n) / 1e6).toFixed(2)}</span></div>
        {funding && funding.cushion > 0n && <div className="flex justify-between gap-3"><span>{en ? "Cushion for your $5 play" : "Colchón para tu jugada de $5"}</span><span>${(Number(funding.cushion) / 1e6).toFixed(2)}</span></div>}
        <div className="flex justify-between gap-3"><span>{en ? "Available balance" : "Saldo disponible"}</span><span>−${(Number(balance.data ?? 0n) / 1e6).toFixed(2)}</span></div>
        {funding && funding.buy - missing - funding.cushion > 0n && <div className="flex justify-between gap-3"><span>{en ? "Rounding" : "Redondeo"}</span><span>${(Number(funding.buy - missing - funding.cushion) / 1e6).toFixed(2)}</span></div>}
        <div className="flex justify-between gap-3 border-t border-border pt-2 font-semibold"><span>{en ? "USDC to receive from Coinbase" : "USDC a recibir de Coinbase"}</span><span>${(Number(funding?.buy ?? 0n) / 1e6).toFixed(2)}</span></div>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">{en ? "The reserve covers transactions to place your play and claim your prize; it is not part of your stake. Only the missing reserve is refilled. The purchase is rounded up; any excess stays in your Wallet. Coinbase shows its charges separately before you pay. First time on Coinbase? Verification can take a few minutes; we save your wait for up to 24 hours." : "La reserva cubre los movimientos para hacer tu jugada y reclamar el premio; no forma parte de tu apuesta. Solo se recarga lo que falta. La compra se redondea hacia arriba; el sobrante queda en Billetera. Coinbase muestra sus cargos aparte antes de pagar. Si es tu primera vez en Coinbase, la verificación puede tardar unos minutos; guardamos tu espera hasta por 24 horas."}</p>
      <BuyUsdc coinbaseOnly hidePlayFundingNotice label={en ? "Buy USDC with Coinbase" : "Comprar USDC con Coinbase"} needMicro={missing} fundingTotalMicro={total!} resumePlay={{ market: draft.market, window: draft.window, side: draft.side, amount: draft.amount, followLiveRound: true, chooseNewSide: returned ? draft.chooseNewSide === true : true }} />
      <BuyUsdc buttonVariant="ghost" hidePlayFundingNotice label={en ? "No Coinbase? Use card or another app" : "¿No tienes Coinbase? Usa tarjeta u otra app"} needMicro={missing} fundingTotalMicro={total!} resumePlay={{ market: draft.market, window: draft.window, side: draft.side, amount: draft.amount, followLiveRound: true, chooseNewSide: returned ? draft.chooseNewSide === true : true }} />
    </> : <Button className="min-h-11 w-full" onClick={choose}>{en ? "Choose my play" : "Escoger mi jugada"}</Button>}
  </ActionSheetContent></Dialog>;
}