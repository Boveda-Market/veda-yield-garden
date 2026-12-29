import { TapAmount } from "@/components/ui/tap-amount";
import { Dismissible } from "@/components/dismissible";
import { notify } from "@/lib/notify";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDownRight, ArrowUpRight, ExternalLink, Loader2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { orderEntered } from "@/lib/predict-refunds";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { PredictPositionCard } from "@/components/predict-position-card";
import { PredictGuardControl } from "@/components/predict-guard";
import { SolConvertShortcut } from "@/components/sol-convert-shortcut";
import { ShareWin } from "@/components/share-win";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { ActivationSheet } from "@/components/gas-refill-card";
import { BuyUsdc } from "@/components/buy-usdc";
import { playActivationNeedMicro } from "@/lib/gas-refill";
import { useActivationQuote } from "@/hooks/use-activation-quote";
import { playQuote } from "@/lib/deposit-quote";
import { useT } from "@/lib/i18n";
import { PREDICT_MAX_USDC, PREDICT_MIN_USDC, canPlayRound, displayPredictPrice, assetOfTitle, positionWon, potentialProfit, type LiveRound, type PredictPosition, type PredictQuote, type PredictSide } from "@/lib/predict";
import { executePredict, getPredictOrderStatus, getPredictPositions, preparePredictBuy, preparePredictClaim, preparePredictSell, recordPredictRealPlay } from "@/lib/predict.functions";
import { buildSwap, JUPUSD_MINT, quoteSwap, readTokenBalance, toBaseUnits } from "@/lib/wallet-actions";
import { getRealWallet } from "@/lib/solana.functions";
import { playBalancePolls } from "@/lib/idle-reads";
import { decimalToUnits } from "@/lib/onboarding";
import { annotateRecord } from "@/lib/predict-history";
import { predictClaimFee } from "@/lib/fees";
import { ActionSuccess } from "@/components/action-success";
import { FlowSteps, WorkingLine } from "@/components/move-steps";
import { FundsKeptCard } from "@/components/funds-kept-card";
import { PENDING_PLAY_CHANGED, clearPendingPlay, clearResumePlay, peekPendingPlay, peekResumePlay, resumePlayRoundId, savePendingPlay } from "@/lib/resume-deposit";
import { LoginSheet } from "@/components/login-nudge";
import { MarketWait } from "@/components/market-wait";
import { BUSY_RETRY_MS } from "@/hooks/use-real-wallet";
import { DetailsToggle } from "@/components/ui/details-toggle";

const usdc = (micro: string | bigint | null) => micro === null ? "—" : (Number(micro) / 1e6).toFixed(2);
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const dismissedLost = (wallet: string) => { try { const v = JSON.parse(localStorage.getItem(`boveda:predict-lost-seen:${wallet}`) ?? "[]"); return new Set<string>(Array.isArray(v) ? v : []); } catch { return new Set<string>(); } };
const QUICK = [5, 10, 20, 50];
const toB64 = (b: Uint8Array) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join(""));

/** Order ticket for the selected live Up/Down round. Wallet USDC only; Bóveda Market is never the counterparty. */
export function PredictLive({ round, chart, fresh = true }: { round: LiveRound | null; chart?: ReactNode; fresh?: boolean }) {
  const t = useT();
  const session = useBovedaSession();
  const wallet = session.walletAddress;
  const qc = useQueryClient();
  const [side, setSide] = useState<PredictSide | null>(null);
  const [amount, setAmount] = useState("5");
  const [chooseAgain, setChooseAgain] = useState(false);
  // Visitors browse freely; acting asks for sign-in right here without leaving the round.
  const [askLogin, setAskLogin] = useState(false);
  const [review, setReview] = useState<{ side: PredictSide; round: LiveRound; quote: PredictQuote; tx: string; context: string; order: string | null; ticket: string | null } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  // After "Confirmar" the entry continues in its own window: progress while the round accepts it, then the receipt.
  const [placed, setPlaced] = useState<{ phase: "confirming" | "active" | "refunded" | "slow"; side: PredictSide; cost: string; payout: string; sig: string; late?: boolean } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; sig?: string; wallet?: boolean; pending?: boolean; sticky?: boolean } | null>(null);
  const [positions, setPositions] = useState<PredictPosition[]>([]);
  const [balance, setBalance] = useState<bigint | null>(null);
  const [win, setWin] = useState<string | null>(null);
  const [lost, setLost] = useState<PredictPosition[]>([]);
  const prevRef = useRef<PredictPosition[]>([]);
  const doneRef = useRef(new Set<string>());
  const lostRef = useRef(new Set<string>());

  useEffect(() => { setReview(null); }, [round?.marketId]);
  // The quote lives in a pop-up so choosing a side never scrolls the page.
  const [kept, setKept] = useState(false);
  const cancelQuote = () => { clearResumePlay(); clearPendingPlay(); setSide(null); setReview(null); setKept(false); };
  // Cancelling at «Todo listo» (after a top-up) first says where the dollars are.
  // Visitors: remember the exact play (coin, duration, side, amount) so it reopens with a live quote right after signing in.
  const askFor = (s: PredictSide) => { if (round) savePendingPlay({ market: round.asset, window: round.window, side: s, amount, roundId: round.marketId, followLiveRound: true }); setAskLogin(true); };
  const cancelOrKeep = () => { if (review && wasShort.current && !kept) setKept(true); else cancelQuote(); };
  const refresh = useCallback(async () => {
    if (!wallet) return;
    const r = await getPredictPositions({ data: { wallet } });
    if (!r.success) return;
    const nowSec = Date.now() / 1000;
    const seen = dismissedLost(wallet);
    const liveKeys = new Set(r.positions.map((p) => p.pubkey));
    // A lost round either reports result "no" for our side or simply vanishes after closing; keep it visible with an explanation.
    const newly = [...r.positions.filter((p) => positionWon(p) === false), ...prevRef.current.filter((p) => !liveKeys.has(p.pubkey) && !doneRef.current.has(p.pubkey) && positionWon(p) !== true && (p.closeTime ?? 0) < nowSec)].filter((p) => !seen.has(p.pubkey));
    if (newly.length) {
      setLost((old) => { const m = new Map(old.map((p) => [p.pubkey, p])); newly.forEach((p) => m.set(p.pubkey, p)); return [...m.values()]; });
      if (newly.some((p) => !lostRef.current.has(p.pubkey))) setMsg({ ok: false, text: t("Una de tus predicciones terminó y no acertaste. Abajo ves el detalle.") });
      newly.forEach((p) => lostRef.current.add(p.pubkey));
    }
    prevRef.current = r.positions.filter((p) => positionWon(p) !== false);
    setPositions(prevRef.current);
  }, [wallet, t]);
  const dismissLost = (pk: string) => { setLost((l) => l.filter((p) => p.pubkey !== pk)); if (wallet) try { const k = `boveda:predict-lost-seen:${wallet}`; localStorage.setItem(k, JSON.stringify([...dismissedLost(wallet), pk].slice(-200))); } catch {} };
  useEffect(() => { void refresh(); const id = setInterval(refresh, 15_000); return () => clearInterval(id); }, [refresh]);
  // A balance that cannot be read is said calmly instead of leaving the ticket silent; while the network limits requests, reads pause instead of repeating.
  const [balanceIssue, setBalanceIssue] = useState<"busy" | "fail" | null>(null);
  const balancePause = useRef(0);
  const loadBalance = useCallback(async (force = false) => {
    if (!wallet || (!force && Date.now() < balancePause.current)) return;
    try {
      const r = await getRealWallet({ data: { wallet } });
      if (r.success) { setBalance(decimalToUnits(r.data.usdc, 6) ?? 0n); setBalanceIssue(null); balancePause.current = 0; }
      else if (r.busy) { balancePause.current = Date.now() + BUSY_RETRY_MS; setBalanceIssue("busy"); }
      else setBalanceIssue("fail");
    } catch { setBalanceIssue("fail"); /* keep last */ }
  }, [wallet]);
  // Read on entry and on returning to the screen; never on a fixed clock while the person only looks.
  useEffect(() => { void loadBalance(); const seen = () => { if (document.visibilityState === "visible") void loadBalance(); }; document.addEventListener("visibilitychange", seen); return () => document.removeEventListener("visibilitychange", seen); }, [loadBalance]);

  const playable = fresh && canPlayRound(round);
  const priceOf = (s: PredictSide) => round ? (s === "up" ? round.upPrice : round.downPrice) : null;
  const selPrice = side ? priceOf(side) : null;
  const units = toBaseUnits(amount, "USDC");
  const inRange = !!units && units >= BigInt(PREDICT_MIN_USDC * 1e6) && units <= BigInt(PREDICT_MAX_USDC * 1e6);
  const maxMicro = balance === null ? null : (balance < BigInt(PREDICT_MAX_USDC * 1e6) ? balance : BigInt(PREDICT_MAX_USDC * 1e6));
  const amt = units ? Number(units) / 1e6 : 0;
  // Live activation quote (first play only), refreshed with the network price while the ticket is open.
  const activationQ = useActivationQuote(wallet, !!side, true);
  const play = units && units > 0n && activationQ.data ? playQuote(units, activationQ.data.charge, 0n) : null;
  const short = !!units && balance !== null && (play?.total ?? units) > balance;
  // Choosing a side reads the balance again; it repeats only until known or while the open ticket waits for a top-up.
  const balancePolls = playBalancePolls({ balanceKnown: balance !== null, ticketOpen: !!side, short });
  useEffect(() => { if (side) void loadBalance(); }, [side, loadBalance]);
  useEffect(() => { if (!balancePolls) return; const id = setInterval(() => void loadBalance(), 20_000); return () => clearInterval(id); }, [balancePolls, loadBalance]);
  // Never quote before the balance is known: an unread balance looked like enough dollars and replaced the ticket with the activation card.
  const valid = playable && inRange && balance !== null && !short && !!round && !!side && !!selPrice;
  // The purchase keeps the play even while one round hands over to the next.
  const lastRound = useRef<{ asset: string; window: string; marketId: string } | null>(null);
  if (round) lastRound.current = { asset: round.asset, window: round.window, marketId: round.marketId };
  // Someone who was short and has just topped up gets a clear pause before the one-tap authorization.
  const wasShort = useRef(false);
  if (short) wasShort.current = true;
  // Coinbase purchases keep the amount, but ask for a fresh side on the current round.
  const resumedPlay = useRef(false);
  const [pendingVersion, setPendingVersion] = useState(0);
  useEffect(() => {
    const changed = () => setPendingVersion((v) => v + 1);
    window.addEventListener(PENDING_PLAY_CHANGED, changed);
    return () => window.removeEventListener(PENDING_PLAY_CHANGED, changed);
  }, []);
  // Round the open ticket was picked on: if it closes (during a top-up, sign-in or on screen) the person chooses what to do.
  const pickedRound = useRef<string | null>(null);
  const keepPlay = side && lastRound.current ? { market: lastRound.current.asset, window: lastRound.current.window, side, amount, roundId: pickedRound.current ?? lastRound.current.marketId, followLiveRound: true, chooseNewSide: true } : null;
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (!side) { pickedRound.current = null; setExpired(false); return; }
    if (pickedRound.current === null && round) pickedRound.current = round.marketId;
    else if (pickedRound.current !== (round?.marketId ?? null)) { setExpired(true); setReview(null); }
  }, [side, round?.marketId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (resumedPlay.current || !session.authenticated || !wallet || !round || side || Date.now() < round.openTime * 1000 || Date.now() >= round.closeTime * 1000) return;
    const back = peekResumePlay();
    const p = back ?? peekPendingPlay();
    if (!p || p.entryJourney === true || p.market !== round.asset || p.window !== round.window) return;
    // Taken once: the open ticket now holds it, so Billetera never sends the person here again for the same play.
    resumedPlay.current = true; if (back) wasShort.current = true;
    clearResumePlay(); clearPendingPlay();
    pickedRound.current = resumePlayRoundId(p, round.marketId);
    setAmount(p.amount); if (p.chooseNewSide !== true) setSide(p.side);
    else setChooseAgain(true);
  }, [session.authenticated, wallet, round?.marketId, round?.asset, round?.window, pendingVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fast follow-up refreshes after a signed order so balances and cards update in about a second.
  const sync = () => { for (const ms of [600, 1500, 4000]) setTimeout(() => { void refresh(); void loadBalance(true); for (const k of ["predict-positions", "my-wallet", "my-wallet-tokens"]) void qc.invalidateQueries({ queryKey: [k, wallet] }); }, ms); };
  // Entering a round stays instant; only prize claims ask the device's fingerprint / Face ID.
  const sign = async (tx: string, context: string, verify = false) => {
    if (!session.signOnly) throw new Error(t("Tu wallet no admite esta operación."));
    const signed = await session.signOnly(fromB64(tx), { quick: !verify });
    const r = await executePredict({ data: { wallet: wallet!, signed: toB64(signed), context } });
    if (!r.success) throw new Error(r.error);
    return r.signature;
  };
  // Real network quote: build + simulate the exact signable order automatically, refreshed every 15s.
  const [quoting, setQuoting] = useState(false);
  const [quoteErr, setQuoteErr] = useState<string | null>(null);
  const [needsReserve, setNeedsReserve] = useState(false);
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [retryQuote, setRetryQuote] = useState(0);
  const seq = useRef(0);
  const unitsKey = units?.toString() ?? "";
  useEffect(() => {
    setReview(null); setQuoteErr(null);
    if (!wallet || !valid || !round || !side || !unitsKey) return;
    const run = async () => {
      if (busy === "sign") return;
      const id = ++seq.current; setQuoting(true);
      try {
        const r = await preparePredictBuy({ data: { wallet, marketId: round.marketId, isYes: side === "up", amount: unitsKey } });
        if (id !== seq.current) return;
        if (!r.success) { setNeedsReserve("reserve" in r && r.reserve === true); setQuoteBusy("busy" in r && r.busy === true); throw new Error(r.error); }
        setNeedsReserve(false); setQuoteBusy(false);
        setReview({ side, round, quote: r.quote, tx: r.transaction, context: r.context, order: r.orderPubkey ?? null, ticket: r.orderTicket ?? null }); setQuoteErr(null);
      } catch (e) { if (id === seq.current) { setReview(null); setQuoteErr(e instanceof Error ? e.message : String(e)); } }
      finally { if (id === seq.current) setQuoting(false); }
    };
    const d = setTimeout(run, 500);
    const iv = setInterval(run, 15_000);
    return () => { clearTimeout(d); clearInterval(iv); seq.current++; setQuoting(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet, valid, round?.marketId, side, unitsKey, retryQuote]);
  const confirm = async () => {
    if (!review || !wallet || expired || !playable || Date.now() >= review.round.closeTime * 1000) return;
    setBusy("sign");
    try {
      // What the wallet already held, so the new entry is recognized the moment it shows up.
      const before = new Map(prevRef.current.map((p) => [p.pubkey, p.costMicro || "0"]));
      const sig = await sign(review.tx, review.context);
      // Order placed: clear the side so the 15s quote loop stops and the screen returns to normal.
      clearResumePlay(); seq.current++; wasShort.current = false; setSide(null); setReview(null); setQuoteErr(null);
      const spent = toBaseUnits(amount, "USDC") ?? 0n;
      setBalance((b) => b === null ? b : b > spent ? b - spent : 0n);
      sync();
      const base = { side: review.side, cost: usdc(review.quote.costMicro), payout: usdc(review.quote.contractsMicro), sig };
      const enteredMarket = review.side === "up" ? review.round.marketId : review.round.downMarketId;
      const meta = { asset: review.round.asset, window: review.round.window, side: review.side, marketId: enteredMarket, costMicro: review.quote.costMicro };
      if (review.order && review.ticket) { setPlaced({ ...base, phase: "confirming" }); void followOrder(review.order, review.ticket, sig, meta, before); }
      else { setPlaced({ ...base, phase: "active" }); notify("round", t("Predicción enviada"), t("Te avisamos al cerrar la ronda")); void recordPredictRealPlay({ data: { wallet, signature: sig, ...meta } }).catch(() => {}); }
    } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) }); } finally { setBusy(null); }
  };
  // The signature only creates the order; the market fills it seconds later or refunds it. Tell the user which one happened.
  const followOrder = async (order: string, ticket: string, sig: string, meta: { asset: LiveRound["asset"]; window: LiveRound["window"]; side: PredictSide; marketId: string; costMicro: string }, before: ReadonlyMap<string, string>) => {
    const started = Date.now();
    let wait = 1000;
    while (Date.now() - started < 45_000) {
      await new Promise((r) => setTimeout(r, wait)); wait = 2000;
      // The position usually shows up before the order feed says "filled": either one confirms the entry.
      const [r, pos] = await Promise.all([getPredictOrderStatus({ data: { order, ticket } }).catch(() => null), getPredictPositions({ data: { wallet: wallet! } }).catch(() => null)]);
      if (r?.state === "refunded") {
        setPlaced((x) => x && x.sig === sig ? { ...x, phase: "refunded" } : x);
        setMsg({ ok: true, sticky: true, wallet: true, text: t("Orden no completada: el precio cambió antes de entrar a la ronda. Te devolvimos ${v} completos y están listos en Mi Billetera.", { v: usdc(meta.costMicro) }) });
        notify("info", t("Orden no completada"), t("Te devolvimos tu dinero · Mi Billetera"));
        sync(); void qc.invalidateQueries({ queryKey: ["predict-refunds", wallet] }); return;
      }
      if (r?.state === "filled" || (pos?.success && orderEntered(pos.positions, meta.marketId, before))) {
        setPlaced((x) => x && x.sig === sig ? { ...x, phase: "active" } : x);
        notify("round", t("Predicción activa"), t("Te avisamos al cerrar la ronda"));
        void recordPredictRealPlay({ data: { wallet: wallet!, signature: sig, ...meta, order, ticket } }).catch(() => {});
        sync(); return;
      }
      if (Date.now() - started >= 10_000) setPlaced((x) => x && x.sig === sig && !x.late ? { ...x, late: true } : x);
    }
    setPlaced((x) => x && x.sig === sig ? { ...x, phase: "slow" } : x);
  };
  const sell = async (p: PredictPosition) => {
    if (!wallet) return; setBusy(p.pubkey); setMsg(null);
    try {
      const r = await preparePredictSell({ data: { wallet, position: p.pubkey } });
      if (!r.success) throw new Error(r.error);
      const sig = await sign(r.transaction, r.context);
      const profit = p.valueMicro ? BigInt(p.valueMicro) - BigInt(p.costMicro) : 0n;
      if (profit > 0n) setWin(usdc(profit));
      doneRef.current.add(p.pubkey); annotateRecord(wallet, p.pubkey, { soldMicro: p.valueMicro ?? "0", sellSig: sig });
      setMsg({ ok: true, text: t("Venta confirmada. El dinero está en tu wallet."), sig });
      notify("success", t("Posición cerrada"), t("El dinero está en tu billetera"));
      sync();
    } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) }); } finally { setBusy(null); }
  };

  const claim = async (p: PredictPosition) => {
    if (!wallet) return; setBusy(p.pubkey); setMsg(null);
    try {
      const r = await preparePredictClaim({ data: { wallet, position: p.pubkey } });
      if (!r.success) throw new Error(r.error);
      const sig = await sign(r.transaction, r.context, true);
      setWin(usdc(BigInt(p.payoutMicro || "0") - BigInt(p.costMicro || "0")));
      doneRef.current.add(p.pubkey); annotateRecord(wallet, p.pubkey, { claimSig: sig });
      setMsg({ ok: true, text: t("Pago cobrado. Pasándolo a dólares…"), sig });
      // Payout arrives as the venue's stable dollar; convert the whole balance to USDC with a second wallet signature.
      try {
        await new Promise((r) => setTimeout(r, 2500));
        const bal = await readTokenBalance(wallet, JUPUSD_MINT);
        if (bal > 0n) {
          const q = await quoteSwap("JupUSD", "USDC", bal, { feeUsdc: predictClaimFee(BigInt(p.payoutMicro || "0"), BigInt(p.costMicro || "0")) });
          await session.signAndSend(await buildSwap(wallet, q));
          setMsg({ ok: true, text: t("Ganancias reclamadas. ${v} llegaron a tu wallet.", { v: usdc(q.outAmount) }), wallet: true });
        } else setMsg({ ok: true, text: t("Ganancias reclamadas. ${v} llegaron a tu wallet.", { v: usdc(p.payoutMicro) }), wallet: true });
      } catch { setMsg({ ok: true, text: t("Pago cobrado, pero falta el paso a dólares. Hazlo en Mi Billetera → Cambiar."), sig }); }
      sync();
    } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) }); } finally { setBusy(null); }
  };

  return (
    <div className="space-y-2 sm:space-y-3">
      {chooseAgain && !side && <p role="status" className="rounded-xl bg-muted px-3 py-2 text-center text-xs text-muted-foreground">{t("Elige una nueva jugada con las probabilidades actuales.")}</p>}
      {/* Quick stake: one tap picks the amount and both buttons show what it would pay right now. */}
      <div className="flex items-center gap-2" role="group" aria-label={t("Jugada rápida")}>
        <span className="shrink-0 text-xs font-semibold text-muted-foreground">{t("Jugada rápida")}</span>
        <div className="grid flex-1 grid-cols-4 gap-1.5">{QUICK.map((v) => { const on = Number(amount) === v; return <button key={v} type="button" aria-pressed={on} onClick={() => { setAmount(String(v)); setReview(null); }} className={`rounded-full border min-h-11 py-1.5 text-sm font-bold tabular-nums transition active:scale-95 ${on ? "border-foreground bg-foreground text-background" : "border-border bg-card text-foreground"}`}>${v}</button>; })}</div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {(["up", "down"] as const).map((s) => {
          const p = priceOf(s), on = side === s, up = s === "up";
          const Icon = up ? ArrowUpRight : ArrowDownRight;
          return <button key={s} type="button" disabled={!playable} aria-pressed={on} onClick={() => { if (!session.authenticated) { askFor(s); return; } if (on) { cancelQuote(); return; } setSide(s); setReview(null); }}
            className={`relative overflow-hidden rounded-2xl border-2 p-2.5 sm:p-3 text-left transition active:scale-[0.97] disabled:opacity-40 ${on ? (up ? "border-success bg-success text-success-foreground shadow-lg shadow-success/30" : "border-destructive bg-destructive text-destructive-foreground shadow-lg shadow-destructive/30") : up ? "border-success/40 bg-success/5 text-success" : "border-destructive/40 bg-destructive/5 text-destructive"}`}>
            <span className="flex items-center justify-between gap-1"><span className="inline-flex items-center gap-1 font-display text-lg sm:text-xl font-bold">{t(up ? "Sube" : "Baja")}<Icon size={18} /></span><span className="font-display text-2xl sm:text-3xl font-bold tabular-nums">{displayPredictPrice(p) ? `${Math.round(p * 100)}%` : "—"}</span></span>
            <span className={`sr-only sm:not-sr-only sm:block sm:text-xs sm:font-semibold ${on ? "opacity-90" : "text-muted-foreground"}`}>{p ? t("Paga {x}×", { x: (1 / p).toFixed(2) }) : t("Sin precio")}</span>
            {p && amt > 0 && <span className={`mt-1 block rounded-lg px-2 py-1 text-xs font-bold tabular-nums transition-colors ${on ? "bg-background/20" : up ? "bg-success/15" : "bg-destructive/15"}`}><span className="inline text-[10px] font-semibold opacity-80">{t("Con ${a} recibes", { a: amt % 1 ? amt.toFixed(2) : String(amt) })}</span><span className="ml-1 inline text-sm sm:text-base">≈${(amt / p).toFixed(2)}</span></span>}
            <span className={`sr-only sm:not-sr-only sm:mt-1 sm:block sm:text-[11px] sm:font-semibold ${on ? "opacity-90" : ""}`}>{t(up ? "Ganas si el precio sube" : "Ganas si el precio baja")}</span>
          </button>;
        })}
      </div>

      {chart}
      {/* One-tap "go with the crowd": picks the side the live market odds favor and opens the same confirm sheet. */}
      {(() => { const ou = round?.upPrice, od = round?.downPrice; if (!playable || !ou || !od) return null; const fav: PredictSide = ou >= od ? "up" : "down"; const fp = fav === "up" ? ou : od; const pct = Math.round((fp / (ou + od)) * 100); if (pct < 55) return <p className="rounded-2xl border border-border bg-muted px-3 py-2 text-center text-xs font-semibold text-muted-foreground">{t("⚖️ Ronda pareja: el mercado está dividido. Elige tú.")}</p>; const upFav = fav === "up"; return <button type="button" onClick={() => { if (!session.authenticated) { askFor(fav); return; } setSide(fav); setReview(null); }}
        className="min-h-11 w-full rounded-xl border border-border bg-card px-3 py-2 text-left text-muted-foreground transition hover:bg-muted active:scale-[0.98]">
        <span className="flex items-center justify-between gap-2"><span className="text-sm font-semibold"> {t("Ir con la mayoría")}</span><span className="text-sm font-semibold tabular-nums">{upFav ? "▲" : "▼"} {t(upFav ? "Sube" : "Baja")} {pct}%</span></span>
        {amt > 0 && <span className="mt-0.5 block text-xs font-semibold tabular-nums opacity-90">{t("Pones ${a} → recibes ≈${b} si acierta la mayoría", { a: amt % 1 ? amt.toFixed(2) : String(amt), b: (amt / fp).toFixed(2) })}</span>}
      </button>; })()}
      {!side && <p className="text-center text-xs text-muted-foreground">{t("Elige Sube o Baja para ver tu pago.")}</p>}
      <LoginSheet open={askLogin} onOpenChange={setAskLogin} title={t("Entra para confirmar tu jugada")} body={t("Al entrar te traemos de vuelta a esta jugada, lista para confirmar.")} />
      <Dialog open={!!side} onOpenChange={(o) => { if (!o && busy !== "sign") cancelOrKeep(); }}>
        <ActionSheetContent closeLabel={t("Cerrar")} onOpenAutoFocus={(e) => e.preventDefault()}>
          {expired && !kept ? <div role="alertdialog" className="space-y-3 text-center">
            <DialogTitle className="font-display text-xl">⏱️ {t("La ronda que elegiste ya cerró")}</DialogTitle>
            <DialogDescription className="text-sm">{t("Elegiste {s} con ${a}, pero esa ronda terminó. No se movió dinero: tus dólares siguen en tu Billetera.", { s: t(side === "down" ? "Baja" : "Sube"), a: amount })}</DialogDescription>
            <Button size="lg" className="h-12 w-full rounded-xl text-base font-bold" disabled={!round} onClick={() => { pickedRound.current = round?.marketId ?? null; setExpired(false); setReview(null); }}>{round ? t("Jugar en la nueva ronda") : <><Loader2 className="animate-spin" /> {t("Esperando la nueva ronda…")}</>}</Button>
            <Button type="button" variant="secondary" className="w-full" onClick={() => { wasShort.current = false; cancelQuote(); }}>{t("Elegir otra jugada")}</Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => { setExpired(false); cancelOrKeep(); }}>{t("Cancelar")}</Button>
          </div> : kept ? <FundsKeptCard amountMicro={balance} onDone={() => { wasShort.current = false; cancelQuote(); }} /> : <>
          <DialogTitle className={`flex items-center gap-2 pr-10 font-display text-xl ${side === "down" ? "text-destructive" : "text-success"}`}>{side === "down" ? <ArrowDownRight size={22} /> : <ArrowUpRight size={22} />}{t(side === "down" ? "Predecir Baja" : "Predecir Sube")}{selPrice ? <span className="ml-auto text-sm font-semibold tabular-nums">{t("Paga {x}×", { x: (1 / selPrice).toFixed(2) })}</span> : null}</DialogTitle>
          <DialogDescription className="text-xs">{t(side === "down" ? "Ganas si el precio baja" : "Ganas si el precio sube")}</DialogDescription>
      <section aria-label={t("Tu orden")}>
          <div className="flex items-center justify-between"><label htmlFor="predict-amount" className="text-sm font-semibold">{t("Estás poniendo ($)")}</label><span className="text-xs text-muted-foreground">{t("Disponible")}: <strong className="text-foreground tabular-nums">{!wallet ? "—" : balance === null ? "…" : `$${usdc(balance)}`}</strong></span></div>
          <TapAmount id="predict-amount" className="mt-1" label={t("Estás poniendo ($)")} prefix="$" value={amount} onChange={(v) => { setAmount(v.replace(",", ".").replace(/[^0-9.]/g, "")); setReview(null); }} />
          <div className="mt-2 grid grid-cols-5 gap-2">{[5, 10, 25, 50].map((v) => { const on = Number(amount) === v; return <Button key={v} type="button" variant={on ? "default" : "secondary"} size="sm" aria-pressed={on} onClick={() => { setAmount(String(v)); setReview(null); }}>${v}</Button>; })}<Button type="button" variant="outline" size="sm" disabled={!maxMicro || maxMicro <= 0n} onClick={() => { if (maxMicro) { setAmount((Math.floor(Number(maxMicro) / 1e4) / 100).toFixed(2)); setReview(null); } }}>{t("Máx")}</Button></div>
          {!inRange && <p className="mt-2 text-xs text-destructive">{t("Entre {min} y ${max}.", { min: PREDICT_MIN_USDC, max: PREDICT_MAX_USDC })}</p>}
          {short && <p className="mt-2 text-xs text-muted-foreground">{t("Estás a un paso de jugar: te faltan ${v} para esta ronda.", { v: usdc((play?.total ?? units ?? 0n) - (balance ?? 0n)) })}</p>}
          {inRange && selPrice && !review && <div className="mt-3 rounded-xl bg-secondary/50 p-3 text-center">
            <p className="text-xs text-muted-foreground">{t("Si aciertas recibes aprox.")}</p>
            <p className="font-display text-2xl font-bold text-primary tabular-nums">${(amt / selPrice).toFixed(2)}</p>
          </div>}
          {play && inRange && !review && <dl aria-label={t("Cotización en vivo")} className="mt-3 grid gap-1.5 rounded-xl bg-muted p-3 text-sm">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground"><span className={`h-1.5 w-1.5 rounded-full bg-live ${activationQ.isFetching ? "animate-pulse" : ""}`} />{t("Cotización en vivo")}</p>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Tu jugada")}</dt><dd className="tabular-nums">${usdc(play.stake)}</dd></div>
            {play.reserve > 0n && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Reserva de operaciones")}</dt><dd className="tabular-nums">+${usdc(play.reserve)}</dd></div>}
            <div className="flex justify-between gap-3 border-t border-border pt-1.5"><dt className="font-semibold">{t("Total necesario")}</dt><dd className="font-display text-lg font-bold tabular-nums">~${usdc(play.total)}</dd></div>
            <p className="text-[11px] leading-4 text-muted-foreground">{t("Estimado con el precio actual de la red. Solo recargas la reserva que falta.")}</p>
          </dl>}
          {short && <SolConvertShortcut className="mt-3" />}
          {short && side && <BuyUsdc className="mt-3" label={t("Comprar USDC")} fundingTotalMicro={play?.total ?? units ?? 0n} needMicro={(play?.total ?? units ?? 0n) - (balance ?? 0n)} {...(keepPlay ? { resumePlay: keepPlay } : {})} />}
          {!side && <p className="mt-3 text-center text-xs text-muted-foreground">{t("Elige Sube o Baja para ver tu pago.")}</p>}
          {!wallet ? <p className="mt-3 rounded-xl bg-secondary p-3 text-center text-sm font-semibold">{t("Entra con tu cuenta para predecir en vivo con los dólares de tu wallet.")}</p>
            : !review && !short && <Button disabled className="mt-3 h-12 w-full rounded-xl text-base font-bold">{quoting ? <><Loader2 className="animate-spin" /> {t("Cotizando en la red…")}</> : side ? t(side === "up" ? "Predecir Sube" : "Predecir Baja") : t("Elige Sube o Baja")}</Button>}
          {quoteErr && !needsReserve && (quoteBusy ? <MarketWait className="mt-2 text-muted-foreground" text="La red está muy ocupada en este momento. Seguimos intentando; no se ha movido dinero." /> : <p className="mt-2 text-xs text-destructive">{t("No se pudo cotizar ahora mismo. Reintentando…")}</p>)}
          {wallet && side && balance === null && balanceIssue && <MarketWait className="mt-2 text-muted-foreground" text={balanceIssue === "busy" ? "La red está muy ocupada y aún no pudimos leer tu saldo. Volvemos a intentar en unos segundos; no se ha movido dinero." : "Aún no pudimos leer tu saldo. Seguimos intentando; no se ha movido dinero."} />}
          {wallet && <ActivationSheet open={needsReserve} usdc={balance ?? 0n} needMicro={play && play.reserve > 0n ? play.total : playActivationNeedMicro(units ?? 0n)} {...(keepPlay ? { resumePlay: keepPlay } : {})} onClose={() => setNeedsReserve(false)} onActivated={() => { setNeedsReserve(false); setReview(null); setTimeout(() => setRetryQuote((n) => n + 1), 1500); }} />}
          {side && !review && <Button type="button" variant="ghost" className="mt-2 w-full" onClick={cancelQuote}>{t("Cancelar cotización")}</Button>}
        </section>
  
        {review && <section className="space-y-3 rounded-2xl border-2 border-primary/50 bg-primary/5 p-4 text-sm" aria-label={t("Revisión")}>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">{t("Si aciertas recibes")} {quoting && <Loader2 size={12} className="inline animate-spin align-[-1px]" />}</p>
            <p className="font-display text-3xl font-bold text-primary tabular-nums">${usdc(review.quote.contractsMicro)}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{t("Pones")} ${usdc(review.quote.costMicro)} · {t(review.side === "up" ? "Sube" : "Baja")}</p>
          </div>
          <PredictGuardControl costMicro={review.quote.costMicro} seconds={review.round.window === "5m" ? 300 : review.round.window === "15m" ? 900 : 14_400} disabled={busy === "sign"} />
          <Button size="lg" className="h-12 w-full rounded-xl text-base font-bold" disabled={busy === "sign" || !playable} onClick={confirm}>{busy === "sign" ? <><Loader2 className="animate-spin" /> {t("Aprueba en tu billetera…")}</> : t("Confirmar jugada")}</Button>
          <DetailsToggle>
            <div className="grid gap-1 rounded-xl border border-border p-3">
              <p className="flex justify-between"><span className="text-muted-foreground">{t("Pagas")}</span><strong className="tabular-nums">${usdc(review.quote.costMicro)}</strong></p>
              <p className="flex justify-between"><span className="text-muted-foreground">{t("Ganancia posible")}</span><strong className="tabular-nums">+${usdc(potentialProfit(review.quote))}</strong></p>
              {selPrice ? <p className="flex justify-between"><span className="text-muted-foreground">{t("Precio por contrato")}</span><strong className="tabular-nums">{Math.round(selPrice * 100)}¢ · {(1 / selPrice).toFixed(2)}×</strong></p> : null}
            </div>
            <p className="text-xs text-muted-foreground">{t("Precio real del momento; se actualiza cada 15 s.")} {t("Al expirar el tiempo la posición se cierra sola: si ganas, aparece tu premio para reclamar; si pierdes, desaparece. También puedes vender antes del cierre al precio del momento.")}</p>
          </DetailsToggle>
          <Button type="button" variant="ghost" className="w-full" disabled={busy === "sign"} onClick={cancelOrKeep}>{t("Cancelar cotización")}</Button>
        </section>}
          </>}
        </ActionSheetContent>
      </Dialog>

      <Dialog open={!!placed} onOpenChange={(o) => { if (!o) setPlaced(null); }}>
        <ActionSheetContent closeLabel={t("Cerrar")} className="sm:max-w-sm">
          {placed?.phase === "active" ? <ActionSuccess destination="/portfolio" title={t("¡Predicción activa!")} amount={{ value: placed.cost, unit: "$", label: t(placed.side === "up" ? "Sube" : "Baja") }}
            body={t("Si aciertas, tu premio aparece en Ganancias para cobrarlo.")}
            details={[{ label: t("Si aciertas recibes"), value: `$${placed.payout}` }, { label: t("Comisión de entrada"), value: "$0.00" }]} signature={placed.sig} onClose={() => setPlaced(null)} />
          : placed && <>
            <DialogTitle className="pr-10 font-display text-xl">{placed.phase === "refunded" ? t("Orden no completada") : t("Entrando a la ronda")}</DialogTitle>
            <DialogDescription>{t("Pones ${a} · si aciertas recibes ${b}", { a: placed.cost, b: placed.payout })}</DialogDescription>
            {placed.phase === "confirming" && <><FlowSteps current={2} /><WorkingLine text={t("Confirmando tu entrada a la ronda…")} /></>}
            {placed.phase === "confirming" && placed.late && <p role="status" className="text-sm">{t("Tu orden ya fue enviada y sigue en camino. Puedes cerrar esta ventana sin cancelarla.")} <Link to="/portfolio" className="font-semibold text-primary underline">{t("Ver en Mi Portafolio")}</Link></p>}
            {placed.phase === "refunded" && <p role="status" className="text-sm">{t("El precio cambió antes de entrar a la ronda. Te devolvimos ${v} completos a tu billetera.", { v: placed.cost })}</p>}
            {placed.phase === "slow" && <p role="status" className="text-sm">{t("Tu orden sigue en proceso. Si no logra entrar a la ronda, te devolvemos el dinero y te avisamos en la campanita.")}</p>}
            {placed.phase !== "confirming" && <Button className="w-full" onClick={() => setPlaced(null)}>{t("Entendido")}</Button>}
          </>}
        </ActionSheetContent>
      </Dialog>
      {msg && <Dismissible key={msg.text} onDismiss={() => setMsg(null)} ms={msg.sticky ? Infinity : msg.ok ? 6000 : 10000} className={`rounded-xl border p-3 pr-10 ${msg.ok ? "border-success/30 bg-success/10 text-success" : "border-destructive/30 bg-destructive/10 text-destructive"}`}><p role="status" className="text-sm">{msg.pending && <Loader2 size={14} className="mr-1 inline animate-spin align-[-2px]" />}{msg.text} {msg.wallet && <Link to="/wallet" className="font-semibold underline">{t("Ir a Mi Billetera")}</Link>}{msg.sig && <a className="inline-flex items-center gap-1 underline" href={`https://solscan.io/tx/${msg.sig}`} target="_blank" rel="noopener noreferrer">{t("Ver comprobante")}<ExternalLink size={12} /></a>}</p></Dismissible>}
      {win && <ShareWin headline={t("¡Acerté! +${v}", { v: win })} />}

      {lost.length > 0 && <section className="space-y-2" aria-label={t("Predicciones no acertadas")}>
        {lost.map((p) => <div key={p.pubkey} role="status" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4">
          <p className="font-semibold text-destructive">{t("No acertaste · {a} {s}", { a: assetOfTitle(p.title) ?? "", s: p.side === "up" ? t("Sube") : t("Baja") })}</p>
          <p className="mt-1 text-sm">{t("La ronda cerró en la dirección contraria. Perdiste lo invertido: -${v}.", { v: usdc(p.costMicro) })}</p>
          <Button size="sm" variant="outline" className="mt-3" onClick={() => dismissLost(p.pubkey)}>{t("Entendido")}</Button>
        </div>)}
      </section>}
      {positions.length > 0 && (() => { const here = round ? positions.filter((p) => p.marketId === round.marketId || p.marketId === round.downMarketId || p.eventId === round.eventId) : []; const stake = here.reduce((n, p) => n + BigInt(p.costMicro || "0"), 0n); return <section role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/40 bg-primary/5 p-4 text-sm">
        <p>{here.length > 0 ? t("Tienes una predicción activa en esta ronda: ${v} en {s}", { v: usdc(stake), s: here[0]?.side === "up" ? t("Sube") : t("Baja") }) : t("Tienes {n} predicciones abiertas", { n: positions.length })}</p>
        <Link to="/portfolio" className="font-semibold text-primary underline">{t("Ver en Portafolio")}</Link>
      </section>; })()}
    </div>
  );
}
