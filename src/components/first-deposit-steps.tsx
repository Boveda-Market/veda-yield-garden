import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TapAmount } from "@/components/ui/tap-amount";
import { BuyUsdc } from "@/components/buy-usdc";
import { useT } from "@/lib/i18n";
import { decimalToUnits, unitsToDecimal } from "@/lib/onboarding";
import { clearPendingDeposit, clearResumeDeposit } from "@/lib/resume-deposit";
import { FIRST_DEPOSIT_PRESETS, firstDepositTotal } from "@/lib/first-deposit";
import type { Vault } from "@/lib/vaults";
import { SofiaGuide } from "@/components/sofia-guide";
import { FIRST_FUND_STEPS } from "@/lib/sofia-guide";
import { clearWalletJourney, readWalletJourney } from "@/lib/wallet-journey";
import { DepositAutopilot } from "@/components/deposit-autopilot";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { OperationsReserveHelp } from "@/components/operations-reserve-help";
import { depositFunding, depositPortion } from "@/lib/deposit-funding";

const usd = (m: bigint) => `$${(Number(m) / 1e6).toFixed(2)}`;

/** Quote wait: an animated bar while the quote loads or retries on its own; a manual retry only after the automatic ones run out. */
export function ActivationQuoteWait({ loading, retrying = false, compact = false, onRetry }: { loading: boolean; retrying?: boolean; compact?: boolean; onRetry?: () => void }) {
  const t = useT();
  return <div role={loading ? "status" : "alert"} className={`flex ${compact ? "min-h-28" : "min-h-36"} flex-col items-center justify-center gap-3 rounded-xl bg-muted p-4 text-center text-sm text-muted-foreground`}>
    {loading && <div aria-hidden="true" data-testid="quote-wait-bar" className="wait-bar relative h-2 w-full max-w-56 overflow-hidden rounded-full bg-primary/40" />}
    <p>{t(loading ? (retrying ? "La conexión va lenta. Seguimos intentando solos…" : "Calculando la reserva de operaciones…") : "No pudimos cargar la cotización. Inténtalo de nuevo.")}</p>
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

export function FirstDepositSteps({ vault, amount, setAmount, reserve = 0n, available = 0n, position, quoteState = "ready", onRetry, onClose }: { vault: Vault; amount: string; setAmount: (v: string) => void; reserve?: bigint; available?: bigint; position?: string | undefined; quoteState?: "loading" | "ready" | "error"; onRetry?: () => void; onClose: () => void }) {
  const t = useT();
  const session = useBovedaSession();
  const pilotRequired = session.beginnerGuides === true && !!session.autopilot;
  const [pilotReady, setPilotReady] = useState(false);
  const typed = decimalToUnits(amount || "0", 6);
  const valid = typed != null && typed >= 500_000n && typed <= 5_000_000_000n;
  const total = valid && quoteState === "ready" ? firstDepositTotal(typed, reserve) : null;
  const funding = total != null && typed != null ? depositFunding(typed, reserve, available) : null;
  const cancel = () => { clearWalletJourney(); clearPendingDeposit(); clearResumeDeposit(); onClose(); };
  return <SofiaGuide steps={FIRST_FUND_STEPS} stage="first-fund-1" allowAutoOffer={available === 0n} autoStart={available === 0n && vault.id === "btc" && readWalletJourney() === "deposit"} className="grid gap-2 sm:gap-3">
    <StepDots step={1} />
    <>
      <p className="font-display text-lg font-bold">{t("¿Con cuánto quieres comenzar en {v}?", { v: t(vault.name) })}</p>
      <div data-sofia="first-amount" className="grid gap-2 rounded-xl border border-border p-3">
        <TapAmount label={t("Cantidad ($)")} prefix="$" value={amount} onChange={(v) => setAmount(v.replace(/,/g, ".").replace(/[^\d.]/g, ""))} />
        <div className="grid grid-cols-4 gap-2">{available > 0n ? ([25n, 50n, 75n, 100n] as const).map((p) => <Button key={p.toString()} type="button" size="sm" variant="secondary" disabled={quoteState !== "ready"} onClick={() => setAmount(unitsToDecimal(depositPortion(available, reserve, p), 6))}>{p === 100n ? t("Máx") : `${p}%`}</Button>) : FIRST_DEPOSIT_PRESETS.map((v) => <Button key={v} type="button" size="sm" variant={amount === v ? "default" : "secondary"} onClick={() => setAmount(v)}>${v}</Button>)}</div>
      </div>
      {quoteState !== "ready" ? <ActivationQuoteWait compact loading={quoteState === "loading"} {...(onRetry ? { onRetry } : {})} /> : total != null && typed != null && <dl data-sofia="first-total" className="grid min-h-28 gap-1.5 rounded-xl bg-muted p-3 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">{t("Para tu bóveda")}</dt><dd className="tabular-nums">{usd(typed)}</dd></div>
        {reserve > 0n && <div className="flex items-center justify-between gap-3"><dt className="min-w-0 text-muted-foreground"><OperationsReserveHelp /></dt><dd className="shrink-0 tabular-nums">+{usd(reserve)}</dd></div>}
        <div className="flex justify-between border-t border-border pt-2 font-semibold"><dt>{t("Total a fondear")}</dt><dd className="tabular-nums">{usd(total)}</dd></div>
        {available > 0n && <div className="flex justify-between"><dt>{t("Ya tienes en Billetera")}</dt><dd>−{usd(available)}</dd></div>}
        {funding && <div className="flex justify-between font-semibold"><dt>{t("Sugerido para Coinbase")}</dt><dd>{usd(funding.buy)}</dd></div>}
      </dl>}
      <div className="grid gap-1 text-xs leading-4 text-muted-foreground">
        <p>{t("Los montos son estimados y puedes recibir un poco menos. Redondeamos al dólar entero; lo que sobre queda en Billetera.")}</p>
        <p>{t("Al recibir tus USDC de Coinbase, continuaremos con la reserva y la apertura de tu bóveda, hasta el monto elegido. Tu billetera mantiene las aprobaciones de seguridad.")}</p>
      </div>
    </>
    <div data-sheet-actions="" className="sticky -bottom-5 z-10 -mx-5 -mb-5 grid gap-2 border-t border-border bg-background/95 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
      <DepositAutopilot hideStatus authorization={pilotRequired} onAuthorizedChange={setPilotReady} />
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <Button type="button" variant="outline" size="lg" onClick={cancel}>{t("Cancelar")}</Button>
        <div data-sofia="first-continue"><BuyUsdc className="[&_button]:h-12 [&_button]:w-full" resume={{ vaultId: vault.id, amount, ...(position ? { position } : {}) }} fundingTotalMicro={total ?? undefined} needMicro={funding?.missing} disabled={total == null || (pilotRequired && !pilotReady)} label={t("Continuar")} /></div>
      </div>
    </div>
  </SofiaGuide>;
}
