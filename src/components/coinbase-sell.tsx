import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, ExternalLink, LoaderCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useReceiptRefresh } from "@/hooks/use-receipt-refresh";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { useT } from "@/lib/i18n";
import { solanaAddressSchema } from "@/lib/solana-data";
import { USDC_MINT, buildTransfer, readTokenBalance, toBaseUnits } from "@/lib/wallet-actions";
import { tierPercent, withdrawFee } from "@/lib/fees";
import { holdSessionForExternalFlow } from "@/components/idle-logout";
import { coinbaseSellStatus, startCoinbaseSell } from "@/lib/coinbase-offramp.functions";
import { DepositProgress } from "@/components/deposit-progress";
import { CoinbaseAmount } from "@/components/coinbase-amount";
import { coinbaseAmountText, coinbaseAmountUnits, maxCoinbaseAmount } from "@/lib/coinbase-amount";
import { retryTemporary } from "@/lib/safe-send-retry";
import { navigateToCoinbase } from "@/lib/coinbase-navigation";
import { CoinbaseDelayNotice } from "@/components/coinbase-delay-notice";

export const SELL_FLAG = "boveda:cb-sell-pending";
export const sellFlagActive = () => { try { const v = Number(localStorage.getItem(SELL_FLAG)); return v > 0 && Date.now() - v < 15 * 60_000; } catch { return false; } };
export const clearSellFlag = () => { try { localStorage.removeItem(SELL_FLAG); localStorage.removeItem("boveda:cb-sell-all"); } catch { /* ignore */ } };
const DISMISSED_KEY = "boveda:cb-sell-dismissed";
const readDismissed = (): string[] => { try { const v = JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(-20) : []; } catch { return []; } };
const addDismissed = (id: string) => { try { localStorage.setItem(DISMISSED_KEY, JSON.stringify([...readDismissed().filter((x) => x !== id), id].slice(-20))); } catch { /* ignore */ } };
type Sell = { id: string; toAddress: string; amount: string; fiat: string | null };
export const resumableSell = (sell: Sell | null | undefined) => !!sell && !readDismissed().includes(sell.id) && solanaAddressSchema.safeParse(sell.toAddress).success && (toBaseUnits(sell.amount, "USDC") ?? 0n) > 0n;
const fmt = (v: bigint) => (Number(v) / 1e6).toFixed(2);

/** Coinbase-hosted sell: user picks bank/card at Coinbase, then signs one USDC transfer (+tiered fee) to Coinbase's deposit address. */
export function CoinbaseSell({ wallet, reserveUsd, onReadyChange }: { wallet: string; reserveUsd?: number | null | undefined; onReadyChange?: (ready: boolean) => void }) {
  const t = useT();
  const { signAndSend } = useBovedaSession();
  const reportAffiliate = useAffiliateReport();
  const startFn = useServerFn(startCoinbaseSell);
  const statusFn = useServerFn(coinbaseSellStatus);
  const [phase, setPhase] = useState<"idle" | "opening" | "waiting" | "ready" | "sending" | "done">("idle");
  const [sell, setSell] = useState<Sell | null>(null);
  const [sig, setSig] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<bigint | null>(null);
  const [amount, setAmount] = useState("");
  const edited = useRef(false);
  const selected = coinbaseAmountUnits(amount);
  const affordable = selected !== null && balance !== null && selected + withdrawFee(selected) <= balance;
  useEffect(() => { if (balance !== null && !edited.current) setAmount(coinbaseAmountText(maxCoinbaseAmount(balance))); }, [balance]);
  useEffect(() => { onReadyChange?.(phase === "ready"); }, [phase, onReadyChange]);
  const timer = useRef<number | null>(null);
  const release = useRef<(() => void) | null>(null);
  const hold = () => { release.current?.(); release.current = holdSessionForExternalFlow(); };
  const unhold = () => { release.current?.(); release.current = null; };
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); release.current?.(); }, []);
  const dismissed = useRef<string | null>(null);
  const autoSign = useRef<string | null>(null);
  const sending = useRef(false);
  const paid = useRef<string | null>(null);
  const phaseRef = useRef(phase); phaseRef.current = phase;
  async function check() {
    if (phaseRef.current !== "idle" && phaseRef.current !== "waiting") return false;
    const s = await statusFn().catch(() => null);
    // Several checks can overlap (polling, focus, visibility): only the first may open the review.
    if (phaseRef.current !== "idle" && phaseRef.current !== "waiting") return false;
    if (s?.success && s.sell && s.sell.id !== dismissed.current && resumableSell(s.sell)) {
      if (timer.current) window.clearInterval(timer.current);
      phaseRef.current = "ready"; setSell(s.sell); setPhase("ready"); autoSign.current = s.sell.id; return true;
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

  async function open() {
    if (!affordable || !selected) return;
    setError(null); setPhase("opening");
    try { localStorage.setItem(SELL_FLAG, String(Date.now())); } catch { /* ignore */ }
    hold();
    const r = await startFn({ data: { wallet, amount: coinbaseAmountText(selected), origin: window.location.origin } });
    if (!r.success) { unhold(); setError(t(r.error)); setPhase("idle"); return; }
    navigateToCoinbase(r.url);
    setPhase("waiting");
    let n = 0;
    timer.current = window.setInterval(async () => {
      if (++n > 120) { window.clearInterval(timer.current!); unhold(); setPhase("idle"); return; }
      await check();
    }, 5000);
  }

  const units = sell ? toBaseUnits(sell.amount, "USDC") : null;
  const fee = units ? withdrawFee(units) : 0n;
  const total = units ? units + fee : 0n;
  const short = balance != null && total > balance;

  async function send() {
    if (!sell || !units) return;
    // One payment per Coinbase order: a second call while one is in flight, or after it was paid, never signs again.
    if (balance == null || short || sending.current || paid.current === sell.id) return;
    sending.current = true;
    setPhase("sending"); setError(null);
    try {
      for (let attempt = 0; ; attempt++) {
        try {
          // Preparation can safely retry because no signature or broadcast has happened yet.
          const transaction = await retryTemporary(() => buildTransfer({ from: wallet, to: sell.toAddress, asset: "USDC", amount: units, fee }));
          const s = await signAndSend(transaction); paid.current = sell.id; addDismissed(sell.id); setSig(s); setPhase("done"); clearSellFlag(); unhold(); if (fee > 0n) void reportAffiliate(s, "withdraw");
          return;
        } catch (e) {
          // Only a signer that never connected is retried on its own: nothing was signed or sent in that case.
          if (e instanceof Error && e.name === "SignerNotReady" && attempt < 2) continue;
          const m = e instanceof Error ? e.message : ""; setError(m && m.length <= 140 ? m : t("No se pudo completar el retiro. Revisa tu saldo antes de intentarlo de nuevo.")); setPhase("ready"); return;
        }
      }
    }
    finally { sending.current = false; }
  }

  useReceiptRefresh(phase === "done" && !!sig, sig);
  // The Coinbase order is the confirmation: send once per pending sell on return, with no extra button.
  useEffect(() => {
    if (phase === "ready" && sell && units && !short && balance != null && autoSign.current === sell.id) { autoSign.current = null; void send(); }
  }, [phase, sell, balance]); // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === "done" && sig) return <><div data-sofia-stop role="status" className="grid gap-2 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm"><p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={16} />{t("¡Listo! El dinero llegará a tu saldo de Coinbase.")}</p><a className="text-xs underline" href={`https://solscan.io/tx/${sig}`} target="_blank" rel="noopener noreferrer">{t("Ver comprobante")}</a></div><CoinbaseDelayNotice withdrawal /></>;

  if ((phase === "ready" || phase === "sending") && sell && units) return <div data-sofia-stop={phase === "sending" ? "" : undefined} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
    <CoinbaseDelayNotice withdrawal />
    <div className="grid gap-1 rounded-lg border p-3 text-xs">
      <div className="flex justify-between"><span>{t("Vendes en Coinbase")}</span><span>{fmt(units)} USDC</span></div>
      <div className="flex justify-between"><span>{t("Comisión de Bóveda Market ({p}%)", { p: String(tierPercent(units || 0n, "withdraw")) })}</span><span>{fmt(fee)} USDC</span></div>
      <div className="flex justify-between"><span>{t("Costo de red")}</span><span>{"< $0.01"}</span></div>
      <div className="flex justify-between text-sm"><span>{t("Sale de tu wallet")}</span><b>{fmt(total)} USDC</b></div>
      {sell.fiat && <div className="flex justify-between text-sm"><span>{t("Recibes en tu saldo de Coinbase")}</span><b>{sell.fiat}</b></div>}
    </div>
    {short && <p className="text-xs text-muted-foreground">{t("Saldo disponible insuficiente para esta cantidad")}</p>}
    {error && <p role="alert" className="min-w-0 break-words text-sm text-muted-foreground">{error}</p>}
    {!short && !error && <div data-sofia="confirm"><DepositProgress stage={phase === "sending" ? 2 : 1} text={phase === "sending" ? t("Enviando tu retiro a Coinbase…") : t("Preparando tu retiro…")} steps={[t("Preparar"), t("Enviar")]} label={t("Progreso del retiro")} /></div>}
    {!short && error && <Button data-sofia="confirm" disabled={balance == null} onClick={() => void send()}><RotateCw size={16} />{t("Reintentar")}</Button>}
    <Button variant="ghost" size="sm" disabled={phase === "sending"} onClick={() => { dismissed.current = sell.id; addDismissed(sell.id); autoSign.current = null; if (timer.current) window.clearInterval(timer.current); clearSellFlag(); setSell(null); setError(null); setPhase("idle"); unhold(); }}>{t("Descartar y empezar de nuevo")}</Button>
  </div>;

  return <div data-sofia-stop={phase !== "idle" ? "" : undefined} className="grid gap-2">
    <CoinbaseAmount value={amount} onChange={(value) => { edited.current = true; setAmount(value); }} balance={balance} reserveUsd={reserveUsd} disabled={phase !== "idle"} />
    <CoinbaseDelayNotice withdrawal />
    <Button data-sofia="guide" onClick={() => void open()} disabled={!affordable || phase === "opening" || phase === "waiting"}>{phase === "idle" ? <ExternalLink size={16} /> : <LoaderCircle className="animate-spin" size={16} />}{phase === "waiting" ? t("Termina en Coinbase y vuelve aquí…") : phase === "opening" ? t("Abriendo Coinbase…") : t("Retirar {amount} a Coinbase", { amount: `$${amount}` })}</Button>
    <p className="text-xs text-muted-foreground">{t("Continúa en Coinbase con este monto. Al volver, tu retiro se envía solo.")}</p>
    {error && <p role="alert" className="min-w-0 break-words text-sm text-muted-foreground">{error}</p>}
  </div>;
}
