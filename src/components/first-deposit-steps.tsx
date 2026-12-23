import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TapAmount } from "@/components/ui/tap-amount";
import { BuyUsdc } from "@/components/buy-usdc";
import { useT } from "@/lib/i18n";
import { decimalToUnits } from "@/lib/onboarding";
import { clearPendingDeposit, clearResumeDeposit } from "@/lib/resume-deposit";
import { FIRST_DEPOSIT_PRESETS, firstDepositTotal } from "@/lib/first-deposit";
import type { Vault } from "@/lib/vaults";
import { SofiaGuide } from "@/components/sofia-guide";
import { FIRST_FUND_STEPS, FIRST_FUND_METHOD_STEPS } from "@/lib/sofia-guide";
import { clearWalletJourney, readWalletJourney } from "@/lib/wallet-journey";
import { DepositAutopilot } from "@/components/deposit-autopilot";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { OperationsReserveHelp } from "@/components/operations-reserve-help";
import { LoaderCircle } from "lucide-react";

const usd = (m: bigint) => `$${(Number(m) / 1e6).toFixed(2)}`;

export function ActivationQuoteWait({ loading, onRetry }: { loading: boolean; onRetry?: () => void }) {
  const t = useT();
  return <div role={loading ? "status" : "alert"} className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl bg-muted p-4 text-center text-sm text-muted-foreground">
    {loading && <LoaderCircle aria-hidden="true" className="h-6 w-6 animate-spin text-primary motion-reduce:animate-none" />}
    <p>{t(loading ? "Calculando activación y reserva…" : "No pudimos cargar la cotización. Inténtalo de nuevo.")}</p>
    {!loading && onRetry && <Button type="button" variant="outline" onClick={onRetry}>{t("Reintentar")}</Button>}
  </div>;
}

/** Steps 1–2 of 3 for a wallet holding no dollars: pick amount → buy the exact total on Coinbase. Step 3 is the resumed deposit card. */
export function StepDots({ step }: { step: 1 | 2 | 3 }) {
  const t = useT();
  return <div className="flex items-center gap-2" aria-label={t("Paso {n} de 3", { n: String(step) })}>
    {[1, 2, 3].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-primary" : "bg-muted"}`} />)}
    <span className="shrink-0 text-xs font-semibold text-muted-foreground">{t("Paso {n} de 3", { n: String(step) })}</span>
  </div>;
}

export function FirstDepositSteps({ vault, amount, setAmount, fee, reserve = 0n, quoteState = "ready", onRetry, onClose }: { vault: Vault; amount: string; setAmount: (v: string) => void; fee: bigint; reserve?: bigint; quoteState?: "loading" | "ready" | "error"; onRetry?: () => void; onClose: () => void }) {
  const t = useT();
  const [step, setStep] = useState<1 | 2>(1);
  const session = useBovedaSession();
  const pilotRequired = session.beginnerGuides === true && !!session.autopilot;
  const [pilotReady, setPilotReady] = useState(false);
  const typed = decimalToUnits(amount || "0", 6);
  const valid = typed != null && typed >= 500_000n && typed <= 5_000_000_000n;
  const total = valid && quoteState === "ready" ? firstDepositTotal(typed, fee + reserve) : null;
  const cancel = () => { clearWalletJourney(); clearPendingDeposit(); clearResumeDeposit(); onClose(); };
  return <SofiaGuide steps={step === 1 ? FIRST_FUND_STEPS : FIRST_FUND_METHOD_STEPS} stage={`first-fund-${step}`} autoStart={vault.id === "btc" && readWalletJourney() === "deposit"} className="grid gap-4">
    <StepDots step={step} />
    {step === 1 ? <>
      <p className="font-display text-lg font-bold">{t("¿Con cuánto quieres comenzar en {v}?", { v: t(vault.name) })}</p>
      <div data-sofia="first-amount" className="grid gap-2 rounded-xl border border-border p-4">
        <TapAmount label={t("Cantidad ($)")} prefix="$" value={amount} onChange={(v) => setAmount(v.replace(/,/g, ".").replace(/[^\d.]/g, ""))} />
        <div className="grid grid-cols-4 gap-2">{FIRST_DEPOSIT_PRESETS.map((v) => <Button key={v} type="button" size="sm" variant={amount === v ? "default" : "secondary"} onClick={() => setAmount(v)}>${v}</Button>)}</div>
        <p className="text-xs text-muted-foreground">{t("Entre $0.50 y $5,000.")}</p>
      </div>
      {quoteState !== "ready" ? <ActivationQuoteWait loading={quoteState === "loading"} {...(onRetry ? { onRetry } : {})} /> : total != null && typed != null && <dl data-sofia="first-total" className="grid min-h-36 gap-2 rounded-xl bg-muted p-4 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">{t("Para tu bóveda")}</dt><dd className="tabular-nums">{usd(typed)}</dd></div>
        {fee > 0n && <div className="flex justify-between gap-3"><dt className="min-w-0 text-muted-foreground">{t("Cargo de activación")}</dt><dd className="shrink-0 tabular-nums">+{usd(fee)}</dd></div>}
        {reserve > 0n && <div className="flex items-center justify-between gap-3"><dt className="min-w-0 text-muted-foreground"><OperationsReserveHelp /></dt><dd className="shrink-0 tabular-nums">+{usd(reserve)}</dd></div>}
        <div className="flex justify-between border-t border-border pt-2 font-semibold"><dt>{t("Total a fondear")}</dt><dd className="tabular-nums">{usd(total)}</dd></div>
      </dl>}
    </> : <>
      <p className="font-display text-lg font-bold">{t("Añade {x} a tu billetera", { x: total != null ? usd(total) : "" })}</p>
      <p className="text-sm text-muted-foreground">{t("Compra dólares o tráelos desde otra app. Cuando lleguen, revisarás una cotización nueva para abrir tu bóveda.")}</p>
    </>}
    <DepositAutopilot hideStatus authorization={pilotRequired} onAuthorizedChange={setPilotReady} />
    <div data-sheet-actions="" className="sticky -bottom-5 z-10 -mx-5 -mb-5 grid gap-2 border-t border-border bg-background/95 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
      {step === 1 ? <div className="grid grid-cols-[auto_1fr] gap-2">
        <Button type="button" variant="outline" size="lg" onClick={cancel}>{t("Cancelar")}</Button>
        <Button data-sofia="first-continue" type="button" size="lg" disabled={total == null || (pilotRequired && !pilotReady)} onClick={() => setStep(2)}>{t("Continuar")}</Button>
      </div> : <>
        {total != null && <div data-sofia="first-funding"><BuyUsdc className="w-full" resume={{ vaultId: vault.id, amount }} needMicro={total} label={t("Añadir dólares para continuar")} /></div>}
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="ghost" onClick={() => setStep(1)}>{t("Atrás")}</Button>
          <Button type="button" variant="outline" onClick={cancel}>{t("Cancelar")}</Button>
        </div>
      </>}
    </div>
  </SofiaGuide>;
}
