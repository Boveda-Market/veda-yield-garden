import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, ExternalLink, LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { useT } from "@/lib/i18n";
import { solanaAddressSchema } from "@/lib/solana-data";
import { USDC_MINT, buildTransfer, readTokenBalance, toBaseUnits } from "@/lib/wallet-actions";
import { tierPercent, withdrawFee } from "@/lib/fees";
import { maxSellMicro } from "@/lib/full-exit";
import { prepareFullExit, quoteFullExit } from "@/lib/full-exit.functions";
import { holdSessionForExternalFlow } from "@/components/idle-logout";
import { coinbaseSellStatus, startCoinbaseSell } from "@/lib/coinbase-offramp.functions";
import { settleTrialExit } from "@/lib/activation-trial.functions";

export const SELL_FLAG = "boveda:cb-sell-pending";
export const sellFlagActive = () => { try { const v = Number(localStorage.getItem(SELL_FLAG)); return v > 0 && Date.now() - v < 15 * 60_000; } catch { return false; } };
/** Set when the person tapped «Retirar todo»: the pending Coinbase order must then empty the account. Display state only; the server re-checks everything. */
const ALL_FLAG = "boveda:cb-sell-all";
const allFlagActive = () => { try { const v = Number(localStorage.getItem(ALL_FLAG)); return v > 0 && Date.now() - v < 15 * 60_000; } catch { return false; } };
const clearSellFlag = () => { try { localStorage.removeItem(SELL_FLAG); localStorage.removeItem(ALL_FLAG); } catch { /* ignore */ } };
const DISMISSED_KEY = "boveda:cb-sell-dismissed";
const readDismissed = (): string[] => { try { const v = JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(-20) : []; } catch { return []; } };
const addDismissed = (id: string) => { try { localStorage.setItem(DISMISSED_KEY, JSON.stringify([...readDismissed().filter((x) => x !== id), id].slice(-20))); } catch { /* ignore */ } };
type Sell = { id: string; toAddress: string; amount: string; fiat: string | null };
type Quote = { amount: string; usdcMicro: bigint; reserveMicro: bigint; refundMicro: bigint; feeMicro: bigint };
/** Full exit prepared by the server for one Coinbase order: a single treasury-paid transaction, or the reason it cannot go ahead. */
type Full = { sellId: string } & ({ transaction: string; usdcMicro: bigint; reserveMicro: bigint; refundMicro: bigint; feeMicro: bigint; empty: boolean } | { wait: true } | { failed: string } | { changed: true });
const fmt = (v: bigint) => (Number(v) / 1e6).toFixed(2);

/** Coinbase-hosted sell: user picks bank/card at Coinbase, then signs one USDC transfer (+tiered fee) to Coinbase's deposit address. */
export function CoinbaseSell({ wallet, onReadyChange, noVaults = false }: { wallet: string; onReadyChange?: (ready: boolean) => void; noVaults?: boolean }) {
  const t = useT();
  const { signAndSend } = useBovedaSession();
  const reportAffiliate = useAffiliateReport();
  const startFn = useServerFn(startCoinbaseSell);
  const statusFn = useServerFn(coinbaseSellStatus);
  const quoteFn = useServerFn(quoteFullExit);
  const fullFn = useServerFn(prepareFullExit);
  const settleFn = useServerFn(settleTrialExit);
  const [quote, setQuote] = useState<Quote | "loading" | null>(noVaults ? "loading" : null);
  const [all, setAll] = useState(false);
  const [full, setFull] = useState<Full | null>(null);
  const [receipt, setReceipt] = useState<{ sellMicro: bigint; refundMicro: bigint; empty: boolean } | null>(null);
  const [phase, setPhase] = useState<"idle" | "opening" | "waiting" | "ready" | "sending" | "done">("idle");
  const [sell, setSell] = useState<Sell | null>(null);
  const [sig, setSig] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<bigint | null>(null);
  useEffect(() => { onReadyChange?.(phase === "ready"); }, [phase, onReadyChange]);
  const timer = useRef<number | null>(null);
  const release = useRef<(() => void) | null>(null);
  const hold = () => { release.current?.(); release.current = holdSessionForExternalFlow(); };
  const unhold = () => { release.current?.(); release.current = null; };
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); release.current?.(); }, []);
  const dismissed = useRef<string | null>(null);
  const autoSign = useRef<string | null>(null);
  const phaseRef = useRef(phase); phaseRef.current = phase;
  async function check() {
    if (phaseRef.current !== "idle" && phaseRef.current !== "waiting") return false;
    const s = await statusFn().catch(() => null);
    if (s?.success && s.sell && s.sell.id !== dismissed.current && !readDismissed().includes(s.sell.id) && solanaAddressSchema.safeParse(s.sell.toAddress).success && toBaseUnits(s.sell.amount, "USDC")) {
      if (timer.current) window.clearInterval(timer.current);
      setSell(s.sell); setPhase("ready"); autoSign.current = s.sell.id; return true;
    }
    return false;
  }
  useEffect(() => {
    // Coinbase may take a few seconds to register the order after redirect: retry briefly.
    let tries = 0; let stop = false;
    const poll = async () => { if (stop || ++tries > 8) return; if (!(await check()) && sellFlagActive()) window.setTimeout(poll, 3000); };
    void poll();
    const onBack = () => { if (document.visibilityState === "visible") void check(); };
    document.addEventListener("visibilitychange", onBack); window.addEventListener("focus", onBack);
    return () => { document.removeEventListener("visibilitychange", onBack); window.removeEventListener("focus", onBack); stop = true; };
  }, []);
  useEffect(() => { readTokenBalance(wallet, USDC_MINT).then(setBalance).catch(() => setBalance(null)); }, [wallet, sig]);
  useEffect(() => { setAll(allFlagActive()); }, []);
  // «Retirar todo» is quoted only with every vault closed; with a vault open nothing about it is shown.
  useEffect(() => {
    if (!noVaults) { setQuote(null); return; }
    let live = true;
    setQuote("loading");
    quoteFn({ data: { wallet } }).then((q) => { if (live) setQuote(q.available ? { amount: q.amount, usdcMicro: BigInt(q.usdcMicro), reserveMicro: BigInt(q.reserveMicro), refundMicro: BigInt(q.refundMicro), feeMicro: BigInt(q.feeMicro) } : null); }).catch(() => { if (live) setQuote(null); });
    return () => { live = false; };
  }, [noVaults, wallet]); // eslint-disable-line react-hooks/exhaustive-deps

  async function open(amount?: string) {
    setError(null); setPhase("opening"); setAll(!!amount);
    try { localStorage.setItem(SELL_FLAG, String(Date.now())); if (amount) localStorage.setItem(ALL_FLAG, String(Date.now())); else localStorage.removeItem(ALL_FLAG); } catch { /* ignore */ }
    const popup = window.open("", "_blank");
    hold();
    const r = await startFn({ data: { wallet, origin: window.location.origin, ...(amount ? { amount } : {}) } });
    if (!r.success) { popup?.close(); unhold(); setError(t(r.error)); setPhase("idle"); return; }
    if (popup) popup.location.href = r.url; else window.location.href = r.url;
    setPhase("waiting");
    let n = 0;
    timer.current = window.setInterval(async () => {
      if (++n > 120) { window.clearInterval(timer.current!); unhold(); setPhase("idle"); return; }
      await check();
    }, 5000);
  }

  const units = sell ? toBaseUnits(sell.amount, "USDC") : null;
  const sellId = sell?.id ?? null;
  // «Retirar todo»: the server checks the order against the whole account and prepares the single transaction; nothing is signed until it answers.
  async function checkFull(id: string) {
    setFull(null);
    const r = await fullFn({ data: { wallet } }).catch(() => null);
    if (!r || !r.success) { setFull({ sellId: id, failed: r && !r.success ? r.error : "No se pudo preparar tu retiro. Inténtalo de nuevo en unos minutos. No se movió dinero." }); return; }
    if (!r.ready) { setFull(r.reason === "pending" ? { sellId: id, wait: true } : { sellId: id, changed: true }); return; }
    if (r.sellId !== id) { setFull({ sellId: id, changed: true }); return; }
    setFull({ sellId: id, transaction: r.transaction, usdcMicro: BigInt(r.usdcMicro), reserveMicro: BigInt(r.reserveMicro), refundMicro: BigInt(r.refundMicro), feeMicro: BigInt(r.feeMicro), empty: r.empty });
  }
  useEffect(() => { if (sellId && all) void checkFull(sellId); else setFull(null); }, [sellId, all]); // eslint-disable-line react-hooks/exhaustive-deps
  const exit = all && full && sell && full.sellId === sell.id ? full : null;
  const whole = exit && "transaction" in exit ? exit : null;
  const blocked = exit && !("transaction" in exit) ? exit : null;
  const fee = units ? (whole ? whole.feeMicro : withdrawFee(units)) : 0n;
  const total = units ? units + fee : 0n;
  // A full exit is checked by the server; a partial sale must fit in the dollars available.
  const short = !all && balance != null && total > balance;
  const canSell = balance != null ? maxSellMicro(balance, false) : 0n;
  const waiting = all && !exit;

  async function send() {
    if (!sell || !units) return;
    if (all && !whole) return;
    setPhase("sending"); setError(null);
    try {
      if (whole) {
        const s = await signAndSend(Uint8Array.from(atob(whole.transaction), (c) => c.charCodeAt(0)));
        setReceipt({ sellMicro: units, refundMicro: whole.refundMicro, empty: whole.empty }); setSig(s); setPhase("done"); clearSellFlag(); unhold();
        if (whole.refundMicro > 0n) void settleFn().catch(() => {});
        return;
      }
      const s = await signAndSend(await buildTransfer({ from: wallet, to: sell.toAddress, asset: "USDC", amount: units, fee })); setSig(s); setPhase("done"); clearSellFlag(); unhold(); if (fee > 0n) void reportAffiliate(s, "withdraw");
    }
    catch (e) { setError(e instanceof Error ? e.message : t("No se pudo completar la operación.")); setPhase("ready"); if (whole) void settleFn().catch(() => {}).then(() => checkFull(sell.id)); }
  }

  // Pop the wallet signature automatically once per pending sell (review details stay visible).
  useEffect(() => {
    if (phase === "ready" && sell && units && !waiting && !blocked && !short && (all || balance != null) && autoSign.current === sell.id) { autoSign.current = null; void send(); }
  }, [phase, sell, balance, exit, all]); // eslint-disable-line react-hooks/exhaustive-deps

  const usd = (v: bigint) => `$${fmt(v)}`;
  const row = (label: string, value: string, strong = false) => <div className={`flex justify-between gap-3 ${strong ? "font-semibold text-primary" : ""}`}><span>{label}</span><span className="tabular-nums">{value}</span></div>;
  const parts = (p: { usdcMicro: bigint; reserveMicro: bigint; refundMicro: bigint; feeMicro: bigint }) => <>
    {row(t("Dólares disponibles"), usd(p.usdcMicro))}
    {p.reserveMicro > 0n && row(t("Reserva de operaciones convertida"), `+${usd(p.reserveMicro)}`)}
    {p.refundMicro > 0n && row(t("Devolución de tu activación"), `+${usd(p.refundMicro)}`, true)}
    {p.feeMicro > 0n && row(t("Tarifa de retiro"), `−${usd(p.feeMicro)}`)}
  </>;

  if (phase === "done" && sig) return <div data-sofia-stop role="status" className="grid gap-2 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm">
    <p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={16} className="shrink-0" />{receipt ? t("¡Listo! {amount} van camino a tu saldo de Coinbase.", { amount: usd(receipt.sellMicro) }) : t("¡Listo! El dinero llegará a tu saldo de Coinbase.")}</p>
    {receipt?.empty && <p className="text-xs">{t("Tu Billetera quedó en $0.")}</p>}
    {receipt && receipt.refundMicro > 0n && <p className="text-xs">{t("Incluye los {amount} de tu activación y no pagaste tarifa de retiro.", { amount: usd(receipt.refundMicro) })}</p>}
    <a className="text-xs underline" href={`https://solscan.io/tx/${sig}`} target="_blank" rel="noopener noreferrer">{t("Ver comprobante")}</a>
  </div>;

  const discard = () => { if (!sell) return; dismissed.current = sell.id; addDismissed(sell.id); autoSign.current = null; if (timer.current) window.clearInterval(timer.current); clearSellFlag(); setAll(false); setFull(null); setSell(null); setError(null); setPhase("idle"); unhold(); };

  if ((phase === "ready" || phase === "sending") && sell && units) return <div data-sofia-stop={phase === "sending" ? "" : undefined} className="grid gap-3">
    {all ? <div className="grid gap-1 rounded-lg border p-3 text-xs">
      <div className="flex items-baseline justify-between gap-3 text-sm"><span>{t("Llegan a Coinbase")}</span><b className="text-xl tabular-nums">{usd(units)}</b></div>
      {whole ? parts(whole) : waiting && <p role="status" className="flex items-center gap-2 text-muted-foreground"><LoaderCircle className="animate-spin" size={14} />{t("Preparando tu retiro…")}</p>}
    </div> : <div className="grid gap-1 rounded-lg border p-3 text-xs">
      <div className="flex justify-between"><span>{t("Vendes en Coinbase")}</span><span>{fmt(units)} USDC</span></div>
      <div className="flex justify-between"><span>{t("Comisión de Bóveda Market ({p}%)", { p: String(tierPercent(units || 0n, "withdraw")) })}</span><span>{fmt(fee)} USDC</span></div>
      <div className="flex justify-between"><span>{t("Costo de red")}</span><span>{"< $0.01"}</span></div>
      <div className="flex justify-between text-sm"><span>{t("Sale de tu wallet")}</span><b>{fmt(total)} USDC</b></div>
      {sell.fiat && <div className="flex justify-between text-sm"><span>{t("Recibes en tu saldo de Coinbase")}</span><b>{sell.fiat}</b></div>}
    </div>}
    {blocked && <p role="status" className="text-xs text-muted-foreground">{"wait" in blocked ? t("Tu retiro ya está en curso. Espera un minuto y vuelve a intentarlo.") : "failed" in blocked ? t(blocked.failed) : t("El monto de Coinbase ya no coincide con todo tu saldo. Empieza de nuevo para retirar todo. No se movió dinero.")}</p>}
    {blocked && !("changed" in blocked) && <Button variant="outline" size="sm" onClick={() => void checkFull(sell.id)}>{t("Reintentar")}</Button>}
    {short && <p className="text-xs text-muted-foreground">{canSell > 0n ? t("Tu saldo no alcanza para esta cantidad más la tarifa. Puedes vender hasta {amount}.", { amount: usd(canSell) }) : t("Saldo disponible insuficiente para esta cantidad")}</p>}
    {error && <p role="alert" className="text-sm text-muted-foreground">{error}</p>}
    <Button data-sofia="confirm" disabled={short || phase === "sending" || waiting || !!blocked} onClick={() => void send()}>{phase === "sending" ? <LoaderCircle className="animate-spin" size={16} /> : <Send size={16} />}{phase === "sending" ? t("Firma en tu wallet…") : t("Confirmar retiro")}</Button>
    <Button variant="ghost" size="sm" disabled={phase === "sending"} onClick={discard}>{t("Descartar y empezar de nuevo")}</Button>
  </div>;

  const offer = phase === "idle" && quote && quote !== "loading" ? quote : null;
  return <div data-sofia-stop={phase !== "idle" ? "" : undefined} className="grid gap-2">
    {phase === "idle" && quote === "loading" && <p role="status" className="flex items-center gap-2 text-xs text-muted-foreground"><LoaderCircle className="animate-spin" size={14} />{t("Calculando tu retiro…")}</p>}
    {offer && <div className="grid gap-1 rounded-lg border p-3 text-xs">
      <div className="flex items-baseline justify-between gap-3 text-sm"><span>{t("Llegan a Coinbase")}</span><b className="text-xl tabular-nums">{`$${offer.amount}`}</b></div>
      {parts(offer)}
    </div>}
    {offer && <Button data-sofia="guide" onClick={() => void open(offer.amount)}><ExternalLink size={16} />{t("Retirar todo a Coinbase")}</Button>}
    <Button {...(offer ? { variant: "outline" as const } : { "data-sofia": "guide" })} onClick={() => void open()} disabled={phase === "opening" || phase === "waiting" || quote === "loading"}>{phase === "idle" ? (offer ? null : <ExternalLink size={16} />) : <LoaderCircle className="animate-spin" size={16} />}{phase === "waiting" ? t("Termina en Coinbase y vuelve aquí…") : offer ? t("Retirar una parte") : t("Retirar a mi saldo de Coinbase")}</Button>
    <p className="text-xs text-muted-foreground">{t("Tu saldo de Coinbase ya viene elegido: el dinero queda disponible al instante. Vuelve a Bóveda Market y confirma.")}</p>
    {error && <p role="alert" className="text-sm text-muted-foreground">{error}</p>}
  </div>;
}
