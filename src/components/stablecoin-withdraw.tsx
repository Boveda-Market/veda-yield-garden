import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BellRing, LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { TapAmount } from "@/components/ui/tap-amount";
import { ActionSuccess } from "@/components/action-success";
import { GasRefillCard } from "@/components/gas-refill-card";
import { getRealWallet } from "@/lib/solana.functions";
import { decimalToUnits } from "@/lib/onboarding";
import { useT } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { startTelegramLink, telegramLinkStatus } from "@/lib/telegram-alerts.functions";
import { quoteStablecoinWithdraw, createStablecoinWithdraw, prepareDollarWithdraw, stablecoinWithdrawStatus } from "@/lib/stablecoin-withdraw.functions";
import { compatibleAddress, dollarUnits, quoteFresh, unitDollars, withdrawalAmounts, withdrawalOutcome } from "@/lib/stablecoin-withdraw";
import type { WithdrawalDestination } from "@/lib/withdrawal-destinations";
import { receiveAppLink } from "@/lib/app-links";
import { WITHDRAW_BRANDS } from "@/lib/withdraw-brands";
import { OpenAppCard } from "@/components/open-app-card";

type Quote = Awaited<ReturnType<typeof quoteStablecoinWithdraw>>;
export function StablecoinWithdraw({ wallet, destination, onReadyChange, onBusyChange, onClose }: { wallet: string; destination: WithdrawalDestination; onReadyChange: (ready: boolean) => void; onBusyChange: (busy: boolean) => void; onClose: () => void }) {
  const t = useT(), client = useQueryClient();
  const { signAndSend, getAccessToken } = useBovedaSession();
  const affiliate = useAffiliateReport();
  const read = useServerFn(getRealWallet), quoteFn = useServerFn(quoteStablecoinWithdraw), createFn = useServerFn(createStablecoinWithdraw), prepare = useServerFn(prepareDollarWithdraw), statusFn = useServerFn(stablecoinWithdrawStatus), linkFn = useServerFn(startTelegramLink), linkStatus = useServerFn(telegramLinkStatus);
  const chain = useQuery({ queryKey: ["my-wallet", wallet], queryFn: async () => { const r = await read({ data: { wallet } }); if (!r.success) throw new Error(r.error); return { sol: decimalToUnits(r.data.sol, 9) ?? 0n, usdc: decimalToUnits(r.data.usdc, 6) ?? 0n }; } });
  const [amount, setAmount] = useState(""), [address, setAddress] = useState(""), [checked, setChecked] = useState(false), [busy, setBusy] = useState(false), [quote, setQuote] = useState<Quote | null>(null), [quoting, setQuoting] = useState(false), [error, setError] = useState("");
  const [done, setDone] = useState<{ signature: string; amount: string; shiftId: string | null } | null>(null), [status, setStatus] = useState("waiting"), [telegram, setTelegram] = useState(false), [now, setNow] = useState(0);
  const pyusd = destination.mode === "pyusd";
  const units = dollarUnits(amount), amounts = units ? withdrawalAmounts(amount) : null;
  // Keep the checked transfer's retained reserve plus headroom for a new receiving account.
  const reserveLow = !!chain.data && chain.data.sol < 15_000_000n;
  const enough = !!units && !!chain.data && units <= chain.data.usdc;
  const fresh = !pyusd || (!!quote && quote.gross === amount && quoteFresh(quote.expiresAt, now));
  const canSend = enough && !reserveLow && compatibleAddress(address) && checked && !busy && fresh;
  useEffect(() => { setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  useEffect(() => { onBusyChange(busy); }, [busy, onBusyChange]);
  useEffect(() => { onReadyChange(!done && !busy && !!units && (!pyusd || !!quote)); }, [done, busy, units, pyusd, quote, onReadyChange]);
  useEffect(() => {
    if (!pyusd || busy || done || !units) return;
    setQuote(null);
    let alive = true;
    const run = async () => { setQuoting(true); try { if (destination.id !== "venmo" && destination.id !== "paypal") return; const q = await quoteFn({ data: { wallet, destination: destination.id, amount } }); if (alive) setQuote(q); } catch (e) { if (alive) setError(e instanceof Error ? e.message : t("No se pudo completar la operación.")); } finally { if (alive) setQuoting(false); } };
    const h = setTimeout(() => void run(), 500), i = setInterval(() => void run(), 60_000);
    return () => { alive = false; clearTimeout(h); clearInterval(i); };
  }, [amount, units, pyusd, busy, done, destination.id, wallet, quoteFn, t]);
  useEffect(() => {
    let alive = true;
    const check = async () => { const token = await getAccessToken?.(); if (!token) return; const r = await linkStatus({ data: { token } }); if (alive) setTelegram(r.linked && r.enabled && !r.muted.includes("withdraw")); };
    void check().catch(() => {});
    const i = setInterval(() => void check().catch(() => {}), 10_000);
    return () => { alive = false; clearInterval(i); };
  }, [getAccessToken, linkStatus]);
  useEffect(() => {
    if (!done?.shiftId || withdrawalOutcome(status)) return;
    const shiftId = done.shiftId;
    let alive = true;
    const poll = async () => { try { const s = await statusFn({ data: { shiftId, signature: done.signature } }); if (alive) setStatus(s.status); } catch { /* The saved order remains monitored by the cron. */ } };
    void poll(); const i = setInterval(() => void poll(), 20_000);
    return () => { alive = false; clearInterval(i); };
  }, [done, status, statusFn]);
  async function send() {
    if (!canSend || !amounts || (pyusd && (!quote || !quoteFresh(quote.expiresAt, Date.now())))) return;
    setBusy(true); setError("");
    try {
      const shift = pyusd && quote ? await createFn({ data: { quoteId: quote.quoteId, address: address.trim() } }) : null;
      const tx = await prepare({ data: { wallet, address: shift?.depositAddress ?? address.trim(), amount } });
      if (shift && (Number(tx.depositAmount) !== Number(shift.depositAmount) || !quoteFresh(shift.expiresAt, Date.now()))) throw new Error(t("La cotización cambió. Revisa de nuevo."));
      const signature = await signAndSend(Uint8Array.from(tx.transaction));
      if (amounts.fee > 0n) void affiliate(signature, "withdraw");
      setDone({ signature, amount: shift?.settleAmount ?? unitDollars(amounts.net), shiftId: shift?.shiftId ?? null });
      void client.invalidateQueries({ queryKey: ["my-wallet", wallet] }); void client.invalidateQueries({ queryKey: ["real-solana", wallet] });
    } catch (e) { setError(e instanceof Error ? e.message : t("No se pudo completar la operación.")); setQuote(null); }
    finally { setBusy(false); }
  }
  async function linkTelegram() {
    const tab = window.open("", "_blank");
    try { const token = await getAccessToken?.(); const r = token ? await linkFn({ data: { token } }) : null; if (r?.success && r.url) { if (tab) tab.location.href = r.url; else window.location.href = r.url; } else tab?.close(); } catch { tab?.close(); }
    // Opening Telegram is not proof that the user linked it; linkStatus verifies it.
  }
  if (done && (!done.shiftId || withdrawalOutcome(status))) return <div data-sofia-stop><ActionSuccess destination={null} title={t(status === "refunded" ? "Retiro devuelto" : done.shiftId ? "Envío del proveedor completado" : "Retiro enviado")} body={t(status === "refunded" ? "El proveedor confirmó la devolución de tus dólares a Billetera." : "Consulta la app de destino para comprobar cuándo acredita tu saldo.")} amount={status === "refunded" ? undefined : { value: Number(done.amount).toFixed(2), unit: pyusd ? "PYUSD" : "$" }} signature={done.signature} details={[{ label: t("Destino"), value: destination.name }]} onClose={onClose} /></div>;
  if (done) return <div data-sofia-stop className="grid gap-3 py-3" role="status">
    <p className="flex items-center gap-2 font-semibold"><LoaderCircle className="animate-spin motion-reduce:animate-none" size={18} />{t("Retiro en camino")}</p>
    <p className="text-2xl font-semibold tabular-nums">{Number(done.amount).toFixed(2)} PYUSD</p>
    <p className="text-sm text-muted-foreground">{t("Puedes cerrar esta ventana. El retiro continúa; el destino puede tardar en acreditar tu saldo.")}</p>
    {telegram ? <p className="flex items-start gap-2 text-sm"><BellRing size={16} />{t("Telegram te avisará cuando el proveedor complete el envío o confirme una devolución.")}</p> : <Button variant="outline" onClick={() => void linkTelegram()}><Send size={16} />{t("Avisarme por Telegram")}</Button>}
    <a href={`https://solscan.io/tx/${done.signature}`} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">{t("Ver comprobante")}</a>
    <Button onClick={onClose}>{t("Entendido, cerrar")}</Button>
  </div>;
  return <div className="grid gap-3">
    <p className="text-xs text-muted-foreground">{t(pyusd ? "Recibirás PYUSD, los dólares digitales de PayPal. No se envían al usuario ni al correo de tu cuenta." : "Recibirás dólares digitales. El destino los acredita según sus propias verificaciones y plazos.")}</p>
    <div data-sofia="amount"><TapAmount label={t("Cantidad ($)")} prefix="$" value={amount} disabled={busy} onChange={(v) => setAmount(v.replace(",", ".").replace(/[^\d.]/g, ""))} /></div>
    <div className="flex justify-between text-xs text-muted-foreground"><span>{t("Disponible")}</span><span>${chain.data ? Number(unitDollars(chain.data.usdc)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—"}</span></div>
    <div className="grid grid-cols-3 gap-2">{[0.25, 0.5, 1].map((f) => <Button variant="outline" size="sm" key={f} disabled={!chain.data || busy} onClick={() => { if (chain.data) setAmount((Number(chain.data.usdc / 10_000n) * f / 100).toFixed(2)); }}>{f === 1 ? t("Máx") : `${f * 100}%`}</Button>)}</div>
    {amount && !units && <p className="text-xs text-muted-foreground">{t("Usa una cantidad mayor que cero y hasta $5,000.")}</p>}
    {units && chain.data && !enough && <p className="text-xs text-muted-foreground">{t("Saldo disponible insuficiente para esta cantidad")}</p>}
    {quoting && !quote && <p className="flex gap-2 text-xs"><LoaderCircle size={14} className="animate-spin" />{t("Cotizando…")}</p>}
    {amounts && (!pyusd || quote) && <div className="flex items-center justify-between gap-3 border-y border-border py-3 text-sm"><span>{t("Recibirás")}</span><strong>{Number(pyusd ? quote?.settleAmount ?? 0 : unitDollars(amounts.net)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {pyusd ? "PYUSD" : t("dólares")}</strong></div>}
    {quote && !fresh && <p className="text-xs">{t("La cotización venció. Espera a que se actualice antes de confirmar.")}</p>}
    {(() => { const l = receiveAppLink(destination.id); const b = WITHDRAW_BRANDS[destination.id as keyof typeof WITHDRAW_BRANDS]; return l && b ? <OpenAppCard link={l} name={destination.name} logo={b.logo} /> : null; })()}
    <label data-sofia="address" className="grid gap-1 text-sm"><span>{t("Dirección para recibir")}</span><Input value={address} onChange={(e) => { setAddress(e.target.value.trim()); setChecked(false); }} placeholder={t("Pega la dirección de tu cuenta")} disabled={busy} autoComplete="off" spellCheck={false} /></label>
    {address && !compatibleAddress(address) && <p className="text-xs text-muted-foreground">{t("Esa dirección no es compatible. Copia la indicada en la guía.")}</p>}
    <label data-sofia="check" className="flex items-start gap-2 text-xs leading-5"><Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} disabled={busy} /><span>{t("Verifiqué en la guía la moneda y la red, y copié mi dirección actual. Un destino incorrecto puede causar la pérdida del dinero.")}</span></label>
    {reserveLow && chain.data && <GasRefillCard sol={chain.data.sol} usdc={chain.data.usdc} force target="deposit" onDone={() => void chain.refetch()} />}
    {chain.isError && <Button variant="outline" size="sm" onClick={() => void chain.refetch()}>{t("Volver a consultar saldo")}</Button>}
    {error && <p role="alert" className="text-xs text-muted-foreground">{t(error)}</p>}
    <div data-sofia="confirm" className="sheet-action bg-background py-2"><Button className="w-full" disabled={!canSend} onClick={() => void send()}>{busy ? <LoaderCircle className="animate-spin" size={16} /> : <Send size={16} />}{busy ? t("Preparando y confirmando…") : t("Confirmar retiro")}</Button></div>
  </div>;
}