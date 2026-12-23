import { TapAmount } from "@/components/ui/tap-amount";
import { useEffect, useState } from "react";
import { Bitcoin, BellRing, CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { GasRefillCard } from "@/components/gas-refill-card";
import { gasIsLow } from "@/lib/gas-refill";
import { decimalToUnits } from "@/lib/onboarding";
import { getRealWallet } from "@/lib/solana.functions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { tierPercent, withdrawFee } from "@/lib/fees";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useReceiptRefresh } from "@/hooks/use-receipt-refresh";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { useT } from "@/lib/i18n";
import { BTC_OFFRAMP_MAX_USDC, BTC_OFFRAMP_MIN_USDC, amountAllowed, isBtcAddress, providerCost } from "@/lib/btc-offramp";
import { btcWithdrawStatus, createBtcWithdraw, quoteBtcWithdraw, trackBtcWithdraw } from "@/lib/btc-offramp.functions";
import { startTelegramLink } from "@/lib/telegram-alerts.functions";
import { USDC_MINT, buildTransfer, readTokenBalance, toBaseUnits } from "@/lib/wallet-actions";

type Quote = Awaited<ReturnType<typeof quoteBtcWithdraw>>;

/** Cash App: swap USDC to native Bitcoin via provider and deliver to the user's Cash App BTC address. One wallet signature. */
export function CashAppBtc({ wallet, onReadyChange, onClose, onBusyChange }: { onBusyChange?: (busy: boolean) => void; wallet: string; onReadyChange?: (ready: boolean) => void; onClose?: () => void }) {
  const t = useT();
  const { signAndSend, getAccessToken } = useBovedaSession();
  const trackFn = useServerFn(trackBtcWithdraw);
  const linkFn = useServerFn(startTelegramLink);
  const [telegram, setTelegram] = useState<"unknown" | "linked" | "missing">("unknown");
  const reportAffiliate = useAffiliateReport();
  const quoteFn = useServerFn(quoteBtcWithdraw);
  const createFn = useServerFn(createBtcWithdraw);
  const statusFn = useServerFn(btcWithdrawStatus);
  const [addr, setAddr] = useState("");
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { onBusyChange?.(busy); }, [busy, onBusyChange]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ sig: string; shiftId: string; btc: string } | null>(null);
  const [status, setStatus] = useState<string>("waiting");
  const [balance, setBalance] = useState<number | null>(null);
  const readWallet = useServerFn(getRealWallet);
  // Same key as Billetera, so a reserve refill here refreshes both screens.
  const chain = useQuery({ queryKey: ["my-wallet", wallet], queryFn: async () => {
    const r = await readWallet({ data: { wallet } });
    if (!r.success) throw new Error(r.error);
    return { sol: decimalToUnits(r.data.sol, 9) ?? 0n, usdc: decimalToUnits(r.data.usdc, 6) ?? 0n };
  } });
  const reserveLow = !!chain.data && gasIsLow(chain.data.sol);
  useEffect(() => { onReadyChange?.(!!quote && !done && !busy); }, [quote, done, busy, onReadyChange]);
  useEffect(() => { readTokenBalance(wallet, USDC_MINT).then((b) => setBalance(Number(b) / 1e6)).catch(() => setBalance(null)); }, [wallet, done]);
  const pick = (f: number) => { if (balance == null) return; setAmount((Math.floor(balance * f * 100) / 100).toFixed(2)); };

  const n = Number(amount);
  const amountOk = amountAllowed(n);
  const addrOk = isBtcAddress(addr);
  const grossUnits = /^\d+(\.\d{1,6})?$/.test(amount) ? toBaseUnits(amount, "USDC") : null;
  const feeUnits = grossUnits ? withdrawFee(grossUnits) : 0n;
  const netAmount = grossUnits ? (Number(grossUnits - feeUnits) / 1e6).toFixed(6) : "";

  useEffect(() => {
    setQuote(null); setError(null);
    if (!amountOk || !/^\d+(\.\d{1,6})?$/.test(amount)) return;
    let alive = true;
    const run = () => { setQuoting(true); quoteFn({ data: { amount: netAmount } }).then((q) => { if (alive) setQuote(q); }).catch((e) => { if (alive) setError(e instanceof Error ? e.message : String(e)); }).finally(() => { if (alive) setQuoting(false); }); };
    const h = setTimeout(run, 500); const r = setInterval(run, 60_000);
    return () => { alive = false; clearTimeout(h); clearInterval(r); };
  }, [amount, amountOk, netAmount, quoteFn]);

  useEffect(() => {
    if (!done || status === "settled" || status === "refunded") return;
    const i = setInterval(() => { statusFn({ data: { shiftId: done.shiftId } }).then((s) => setStatus(s.status)).catch(() => {}); }, 20_000);
    return () => clearInterval(i);
  }, [done, status, statusFn]);

  const cost = quote ? providerCost(Number(quote.depositAmount), Number(quote.settleAmount), quote.usdcPerBtc) : null;
  const canSend = !!quote && addrOk && checked && !busy && !reserveLow && (balance == null || n <= balance);

  async function send() {
    if (!quote || !canSend) return;
    setBusy(true); setError(null);
    try {
      const shift = await createFn({ data: { quoteId: quote.quoteId, btcAddress: addr.trim(), wallet } });
      if (shift.depositAmount !== quote.depositAmount) throw new Error(t("La cotización cambió. Revisa de nuevo."));
      const units = toBaseUnits(shift.depositAmount, "USDC");
      if (!units) throw new Error(t("Monto no válido"));
      const sig = await signAndSend(await buildTransfer({ from: wallet, to: shift.depositAddress, asset: "USDC", amount: units, fee: feeUnits }));
      if (feeUnits > 0n) void reportAffiliate(sig, "withdraw");
      setDone({ sig, shiftId: shift.shiftId, btc: shift.settleAmount }); setStatus("waiting");
      // Telegram follows the withdrawal from here, so the person can close the app.
      void trackFn({ data: { shiftId: shift.shiftId, signature: sig, btc: shift.settleAmount } }).then((r) => setTelegram(r.linked ? "linked" : "missing")).catch(() => setTelegram("missing"));
    } catch (e) { setError(e instanceof Error ? e.message : t("No se pudo completar la operación.")); }
    finally { setBusy(false); }
  }

  // A refund returns the USDC later, so a status change reads again.
  useReceiptRefresh(!!done, status === "refunded");

  async function linkTelegram() {
    const tab = window.open("", "_blank");
    try {
      const token = await getAccessToken?.();
      const r = token ? await linkFn({ data: { token } }) : null;
      if (r?.success && r.url) { if (tab) tab.location.href = r.url; else window.location.href = r.url; setTelegram("linked"); } else tab?.close();
    } catch { tab?.close(); }
  }

  if (done) {
    const label = status === "settled" ? t("¡Listo! El Bitcoin ya fue enviado a tu Cash App.") : status === "refunded" ? t("El proveedor devolvió tus USDC a tu wallet.") : t("USDC enviados. Tu Bitcoin llegará a Cash App en unos 15 a 30 minutos.");
    return <div data-sofia-stop role="status" className="grid gap-2 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm">
      <p className="flex items-center gap-2 font-semibold">{status === "settled" ? <CheckCircle2 size={16} /> : <LoaderCircle size={16} className="animate-spin" />}{label}</p>
      <p className="text-xs">{t("Recibirás")} ≈ {done.btc} BTC</p>
      <a className="text-xs underline" href={`https://solscan.io/tx/${done.sig}`} target="_blank" rel="noopener noreferrer">{t("Ver comprobante")}</a>
      {status !== "settled" && status !== "refunded" && telegram === "linked" && <p className="flex items-start gap-2 rounded-md bg-background/60 p-2 text-xs"><BellRing size={14} className="mt-0.5 shrink-0 text-primary" />{t("Puedes cerrar esta ventana. Te avisaremos por Telegram cuando tu Bitcoin llegue a Cash App.")}</p>}
      {status !== "settled" && status !== "refunded" && telegram === "missing" && <div className="grid gap-2 rounded-md bg-background/60 p-2 text-xs"><p>{t("Tu retiro sigue en curso aunque cierres la app. Vincula Telegram y te avisamos cuando llegue.")}</p><Button size="sm" variant="outline" onClick={() => void linkTelegram()}><Send size={14} />{t("Avisarme por Telegram")}</Button></div>}
      {onClose && <Button size="sm" onClick={onClose}>{status === "settled" || status === "refunded" ? t("Cerrar") : t("Entendido, cerrar")}</Button>}
      <Button size="sm" variant="outline" onClick={() => { setDone(null); setAmount(""); setChecked(false); setTelegram("unknown"); }}>{t("Hacer otro retiro")}</Button>
    </div>;
  }

  return <div className="grid gap-3">
    <p className="text-xs text-muted-foreground">{t("Convertimos tus USDC a Bitcoin y lo enviamos directo a tu Cash App. Solo firmas una vez.")}</p>
    <div data-sofia="amount" className="grid gap-1 text-sm"><span className="font-medium">{t("Cantidad ($)")}</span><TapAmount label={t("Cantidad ($)")} prefix="$" value={amount} disabled={busy} onChange={(v) => setAmount(v.replace(",", ".").replace(/[^\d.]/g, ""))} /></div>
    <div className="flex items-center justify-between text-xs text-muted-foreground"><span>{t("Disponible")}: {balance == null ? "…" : `${balance.toFixed(2)} USDC`}</span></div>
    <div className="grid grid-cols-4 gap-2">{[[0.25,"25%"],[0.5,"50%"],[0.75,"75%"],[1,t("Máx")]].map(([f,l]) => <Button key={String(l)} type="button" size="sm" variant="outline" disabled={busy || !balance} onClick={() => pick(f as number)}>{l}</Button>)}</div>
    {amount && !amountOk && <p className="text-xs text-muted-foreground">{t("Mínimo")} {BTC_OFFRAMP_MIN_USDC} USDC · {t("Máximo")} {BTC_OFFRAMP_MAX_USDC} USDC</p>}
    {balance != null && n > balance && <p className="text-xs text-muted-foreground">{t("Saldo disponible insuficiente para esta cantidad")}</p>}
    {quoting && !quote && <p className="flex items-center gap-2 text-xs"><LoaderCircle size={14} className="animate-spin" />{t("Cotizando…")}</p>}
    {quote && cost && <div className="grid gap-1 rounded-lg border p-3 text-sm">
      <div className="flex justify-between"><span>{t("Envías")}</span><b>{(Number(quote.depositAmount) + Number(feeUnits) / 1e6).toFixed(2)} USDC</b></div>
      <div className="flex justify-between"><span>{t("Llega a Cash App")}</span><b className="flex items-center gap-1"><Bitcoin size={14} />{quote.settleAmount} BTC</b></div>
      <div className="flex justify-between text-xs text-muted-foreground"><span>{t("Valor aproximado")}</span><span>≈ ${cost.value.toFixed(2)}</span></div>
      <div className="flex justify-between text-xs"><span>{t("Costo del cambio y red Bitcoin")}</span><span>≈ ${cost.cost.toFixed(2)} ({cost.pct.toFixed(1)}%)</span></div>
      <div className="flex justify-between text-xs"><span>{t("Comisión de Bóveda Market ({p}%)", { p: String(tierPercent(grossUnits || 0n, "withdraw")) })}</span><span>${(Number(feeUnits) / 1e6).toFixed(2)}</span></div>
      <p className="pt-1 text-xs text-muted-foreground">{t("El precio queda fijo unos minutos. Tarda de 15 a 30 minutos por las confirmaciones de Bitcoin. Si algo falla, el proveedor devuelve tus USDC a tu wallet.")}</p>
    </div>}
    <label data-sofia="address" className="grid gap-1 text-sm"><span className="font-medium">{t("Dirección de Bitcoin de tu Cash App")}</span><Input value={addr} onChange={(e) => setAddr(e.target.value.trim())} placeholder="bc1q…" disabled={busy} autoComplete="off" spellCheck={false} /></label>
    <p className="text-xs text-muted-foreground">{t("En Cash App: Dinero → Bitcoin → Depositar bitcoin. Copia la dirección (no uses Lightning).")}</p>
    {addr && !addrOk && <p className="text-xs text-muted-foreground">{t("Esa no es una dirección de Bitcoin válida.")}</p>}
    <label data-sofia="check" className="flex items-start gap-2 text-xs leading-5"><Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} disabled={busy} /><span>{t("Revisé que es mi dirección de Bitcoin de Cash App. Si es incorrecta, el dinero no se puede recuperar.")}</span></label>
    {reserveLow && chain.data && <GasRefillCard sol={chain.data.sol} usdc={chain.data.usdc} force onDone={() => void chain.refetch()} />}
    {error && <p role="alert" className="text-sm text-muted-foreground">{error}</p>}
    <Button data-sofia="confirm" disabled={!canSend} onClick={() => void send()}>{busy ? <LoaderCircle className="animate-spin" size={16} /> : <Bitcoin size={16} />}{busy ? t("Firma en tu wallet…") : t("Enviar a Cash App")}</Button>
    <p className="text-xs text-muted-foreground">{t("El cambio a Bitcoin lo hace SideShift, un servicio externo. El mínimo de")} {BTC_OFFRAMP_MIN_USDC} {t("USDC evita que el costo fijo de la red Bitcoin se coma tu retiro.")}</p>
  </div>;
}
