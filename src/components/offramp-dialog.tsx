import { useEffect, useRef, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { FundsKeptCard } from "@/components/funds-kept-card";
import { Banknote, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { useI18n } from "@/lib/i18n";
import type { WithdrawOption } from "@/lib/withdraw-brands";
import { WITHDRAWAL_DESTINATIONS } from "@/lib/withdrawal-destinations";
import { StablecoinWithdraw } from "@/components/stablecoin-withdraw";
import { WithdrawPicker, WithdrawBrandHeader, MoneyGuidesRow } from "@/components/withdraw-picker";
import { CashAppBtc } from "@/components/cashapp-btc";
import { CoinbaseSell, clearSellFlag, resumableSell, sellFlagActive } from "@/components/coinbase-sell";
import { coinbaseSellStatus } from "@/lib/coinbase-offramp.functions";
import { MoneygramCash, useMoneygramAccess } from "@/components/moneygram-cash";

import { SofiaGuide } from "./sofia-guide";
import { BANK_STEPS, WITHDRAW_STEPS } from "@/lib/sofia-guide";

type Provider = WithdrawOption;
const RETURN_CHECKS = 8;
const RETURN_CHECK_MS = 3000;

/** Shared withdrawals: Coinbase-hosted bank sell, native dollars, PYUSD conversion and the existing Cash App flow. */
export function OfframpButton({ wallet, trial, trigger, reserveUsd }: { wallet: string | null; trial: boolean; trigger?: (open: () => void) => ReactNode; reserveUsd?: number | null | undefined }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState<Provider>("bank");
  const [ready, setReady] = useState(false);
  const [kept, setKept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(true);
  const statusFn = useServerFn(coinbaseSellStatus);
  const resumeVersion = useRef(0);
  const close = () => { resumeVersion.current++; clearSellFlag(); setReady(false); setKept(false); setOpen(false); setPicking(true); };
  const onOpenChange = (o: boolean) => { if (o) { setOpen(true); return; } if (busy) return; if (ready && !kept) { setKept(true); return; } close(); };
  // Coming back from Coinbase: reopen the withdraw dialog so the signature request appears on its own.
  useEffect(() => {
    if (trial || !wallet) return;
    // Coinbase redirect lands on /wallet?cb_sell=1: open straight to the signature card.
    const q = new URLSearchParams(window.location.search);
    let stopped = false;
    let checking = false;
    let timer: number | undefined;
    const resume = async (redirect = false): Promise<"found" | "empty" | "failed" | "stale"> => {
      if (checking) return "failed";
      if (!redirect && !sellFlagActive()) return "stale";
      checking = true;
      const version = resumeVersion.current;
      const result = await statusFn().catch(() => null);
      checking = false;
      if (stopped || version !== resumeVersion.current) return "stale";
      if (!result?.success) return "failed";
      // A browser flag is only a hint, never proof of a pending order for this account.
      if (resumableSell(result.sell)) { clearSellFlag(); setProvider("bank"); setPicking(false); setOpen(true); return "found"; }
      if (!redirect) clearSellFlag();
      return "empty";
    };
    const redirected = q.get("cb_sell") === "1";
    if (redirected) { q.delete("cb_sell"); window.history.replaceState(window.history.state, "", window.location.pathname + (q.size ? `?${q}` : "") + window.location.hash); }
    // Coinbase may take a few seconds to list the order after the redirect, and one lookup can fail:
    // keep checking briefly so the promised automatic send still starts. Read-only; nothing is signed here.
    let tries = 0;
    const poll = async () => {
      if (stopped) return;
      const outcome = await resume(redirected);
      if (!redirected || outcome === "found" || outcome === "stale" || stopped) return;
      if (++tries >= RETURN_CHECKS) { if (outcome === "empty") clearSellFlag(); return; }
      timer = window.setTimeout(() => void poll(), RETURN_CHECK_MS);
    };
    void poll();
    const back = () => { if (document.visibilityState === "visible") void resume(); };
    document.addEventListener("visibilitychange", back); window.addEventListener("focus", back);
    return () => { stopped = true; if (timer) window.clearTimeout(timer); document.removeEventListener("visibilitychange", back); window.removeEventListener("focus", back); };
  }, [trial, wallet, statusFn]);
  const destination = WITHDRAWAL_DESTINATIONS.find((d) => d.id === provider);
  const cash = useMoneygramAccess(wallet, open && !trial).data?.available === true;

  return <>
    {trigger ? trigger(() => setOpen(true)) : <Button size="sm" onClick={() => setOpen(true)}><Banknote size={16} />{t("Retirar")}</Button>}
    <Dialog open={open} onOpenChange={onOpenChange}><ActionSheetContent closeLabel={t("Cerrar")}>
      {kept ? <FundsKeptCard where="wallet" onDone={() => onOpenChange(false)} /> : <>
      <SofiaGuide reserveClose steps={!picking && provider === "bank" ? BANK_STEPS : WITHDRAW_STEPS} stage={picking ? "withdraw-pick" : `withdraw-${provider}`} blocked={busy || trial || !wallet}><DialogHeader><DialogTitle>{t("Retirar")}</DialogTitle><DialogDescription>{t("Elige dónde recibir tus dólares.")}</DialogDescription></DialogHeader>
      {picking ? <><WithdrawPicker cash={cash} disabled={busy} onPick={(o) => { setProvider(o); setReady(false); setPicking(false); }} /><MoneyGuidesRow /></> : <WithdrawBrandHeader option={provider} disabled={busy} onChange={() => { setReady(false); setPicking(true); }} />}
      {!picking && <>
      {provider === "cashapp" && <p className="flex gap-2 rounded-lg border border-border/80 bg-secondary/60 p-3 text-xs"><TriangleAlert size={14} className="mt-0.5 shrink-0 text-primary" />{t("Cash App solo recibe Bitcoin. Convertimos tus USDC por ti; nunca envíes USDC directo a Cash App.")}</p>}
      {trial ? <p role="status" className="text-sm">{t("En Prueba los créditos son ficticios y no se pueden retirar. Cambia a Real para usar esta opción.")}</p>
        : !wallet ? <p role="status" className="text-sm">{t("Conecta tu wallet para retirar.")}</p>
        : provider === "cashapp" ? <CashAppBtc wallet={wallet} onBusyChange={setBusy} onReadyChange={setReady} onClose={close} />
        : provider === "moneygram" ? <MoneygramCash wallet={wallet} flow="cash-out" onBusyChange={setBusy} onReadyChange={setReady} onClose={close} />
        : destination ? <StablecoinWithdraw key={destination.id} wallet={wallet} destination={destination} onReadyChange={setReady} onBusyChange={setBusy} onClose={close} />
        : <CoinbaseSell wallet={wallet} reserveUsd={reserveUsd} onReadyChange={setReady} />}
      </>}
      </SofiaGuide></>}
    </ActionSheetContent></Dialog>
  </>;
}
