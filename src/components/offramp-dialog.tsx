import { useEffect, useState, type ReactNode } from "react";
import { FundsKeptCard } from "@/components/funds-kept-card";
import { Banknote, TriangleAlert, BookOpen, Wallet } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { useI18n } from "@/lib/i18n";
import { WITHDRAWAL_DESTINATIONS, type WithdrawalDestinationId } from "@/lib/withdrawal-destinations";
import { StablecoinWithdraw } from "@/components/stablecoin-withdraw";
import { guideHref } from "@/components/guide-layout";
import { CashAppBtc } from "@/components/cashapp-btc";
import { CoinbaseSell, sellFlagActive } from "@/components/coinbase-sell";

type Provider = "bank" | "cashapp" | WithdrawalDestinationId;

/** Shared withdrawals: Coinbase-hosted bank sell, native dollars, PYUSD conversion and the existing Cash App flow. */
export function OfframpButton({ wallet, trial, trigger }: { wallet: string | null; trial: boolean; trigger?: (open: () => void) => ReactNode }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState<Provider>("bank");
  const [ready, setReady] = useState(false);
  const [kept, setKept] = useState(false);
  const [busy, setBusy] = useState(false);
  const close = () => { setReady(false); setKept(false); setOpen(false); };
  const onOpenChange = (o: boolean) => { if (o) { setOpen(true); return; } if (busy) return; if (ready && !kept) { setKept(true); return; } close(); };
  // Coming back from Coinbase: reopen the withdraw dialog so the signature request appears on its own.
  useEffect(() => {
    if (trial || !wallet) return;
    // Coinbase redirect lands on /wallet?cb_sell=1: open straight to the signature card.
    const q = new URLSearchParams(window.location.search);
    if (q.get("cb_sell") === "1") { q.delete("cb_sell"); window.history.replaceState(null, "", window.location.pathname + (q.size ? `?${q}` : "")); setProvider("bank"); setOpen(true); }
    const back = () => { if (document.visibilityState === "visible" && sellFlagActive()) { setProvider("bank"); setOpen(true); } };
    document.addEventListener("visibilitychange", back); window.addEventListener("focus", back);
    return () => { document.removeEventListener("visibilitychange", back); window.removeEventListener("focus", back); };
  }, [trial, wallet]);
  const options = {
    bank: { icon: "/brands/coinbase.svg", label: "Coinbase", perk: t("A tu saldo de Coinbase · al instante") },
    cashapp: { icon: "/brands/cashapp.svg", label: "Cash App", perk: t("Se convierte a Bitcoin · 15 a 30 min") },
  };
  const destination = WITHDRAWAL_DESTINATIONS.find((d) => d.id === provider);

  return <>
    {trigger ? trigger(() => setOpen(true)) : <Button size="sm" onClick={() => setOpen(true)}><Banknote size={16} />{t("Retirar")}</Button>}
    <Dialog open={open} onOpenChange={onOpenChange}><ActionSheetContent closeLabel={t("Cerrar")}>
      {kept ? <FundsKeptCard where="wallet" onDone={() => onOpenChange(false)} /> : <>
      <DialogHeader><DialogTitle>{t("Retirar")}</DialogTitle><DialogDescription>{t("Elige dónde recibir tus dólares.")}</DialogDescription></DialogHeader>
      <label className="grid gap-1 text-sm"><span className="font-medium">{t("Destino")}</span><select aria-label={t("Destino")} value={provider} disabled={busy} onChange={(e) => { setProvider(e.target.value as Provider); setReady(false); }} className="h-11 w-full rounded-md border border-input bg-background px-3 text-foreground">
        <optgroup label={t("Banco o tarjeta")}><option value="bank">Coinbase · {t("Banco o tarjeta")}</option></optgroup>
        <optgroup label={t("Dólares digitales")}>{WITHDRAWAL_DESTINATIONS.filter((d) => d.mode !== "guide").map((d) => <option key={d.id} value={d.id}>{d.id === "billetera" ? t("Billetera externa") : d.name} · {d.mode === "pyusd" ? "PYUSD" : t("Dólares")}</option>)}</optgroup>
        <optgroup label="Bitcoin"><option value="cashapp">Cash App · Bitcoin</option></optgroup>
        <optgroup label={t("Consultar compatibilidad")}>{WITHDRAWAL_DESTINATIONS.filter((d) => d.mode === "guide").map((d) => <option key={d.id} value={d.id}>{d.name} · {t("Solo guía")}</option>)}</optgroup>
      </select></label>
      <div className="flex items-center gap-2 border-b border-border pb-2 text-sm font-semibold">{provider === "bank" || provider === "cashapp" ? <img src={options[provider].icon} alt="" width={24} height={24} /> : provider === "paypal" ? <img src="/brands/paypal.svg" alt="" width={24} height={24} /> : <Wallet size={20} className="text-primary" />}<span>{destination?.id === "billetera" ? t("Billetera externa") : destination?.name ?? (provider === "bank" || provider === "cashapp" ? options[provider].label : "")}</span></div>
      {(destination || provider === "cashapp") && <Button size="sm" variant="link" asChild className="justify-start px-0"><Link to={guideHref(destination ? `/guias/retirar-${destination.id}` : "/guias/retirar-cash-app-bitcoin", lang)} target="_blank" rel="noopener noreferrer"><BookOpen size={15} />{t("Guía paso a paso")}</Link></Button>}
      {provider === "cashapp" && <p className="flex gap-2 rounded-lg border border-border/80 bg-secondary/60 p-3 text-xs"><TriangleAlert size={14} className="mt-0.5 shrink-0 text-primary" />{t("Cash App solo recibe Bitcoin. Convertimos tus USDC por ti; nunca envíes USDC directo a Cash App.")}</p>}
      {trial ? <p role="status" className="text-sm">{t("En Prueba los créditos son ficticios y no se pueden retirar. Cambia a Real para usar esta opción.")}</p>
        : !wallet ? <p role="status" className="text-sm">{t("Conecta tu wallet para retirar.")}</p>
        : provider === "cashapp" ? <CashAppBtc wallet={wallet} onReadyChange={setReady} onClose={close} />
        : destination?.mode === "guide" ? <p className="text-sm text-muted-foreground">{t("Este destino tiene una guía, pero no un retiro habilitado. No envíes dólares sin comprobar que tu cuenta acepta la moneda y la red.")}</p>
        : destination ? <StablecoinWithdraw key={destination.id} wallet={wallet} destination={destination} onReadyChange={setReady} onBusyChange={setBusy} onClose={close} />
        : <CoinbaseSell wallet={wallet} onReadyChange={setReady} />}
      </>}
    </ActionSheetContent></Dialog>
  </>;
}
