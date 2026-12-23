import { useT } from "@/lib/i18n";
import { HotBanner } from "@/components/hot-vault-card";
import { OperationsReserveHelp } from "@/components/operations-reserve-help";
import { ActivationQuoteWait } from "@/components/first-deposit-steps";
import type { Vault } from "@/lib/vaults";
import type { depositQuote } from "@/lib/deposit-quote";

const usd = (value: bigint) => `$${(Number(value) / 1e6).toFixed(2)}`;

/** Review only: live balances and quote come from the existing deposit flow. */
export function PendingDepositQuote({ vault, balance, quote, loading, onRetry }: {
  vault: Vault; balance: bigint | undefined; quote: ReturnType<typeof depositQuote> | null;
  loading: boolean; onRetry: () => void;
}) {
  const t = useT();
  const arrived = balance != null && balance > 0n;
  return <div className="grid gap-2" data-testid="pending-deposit-quote">
    <div className="overflow-hidden rounded-2xl border border-hot/30"><HotBanner vault={vault} className="py-3 pr-3" /></div>
    <div>
      <p className="font-display text-xl font-bold leading-tight">{t(arrived ? "Tu dinero ya está en Billetera" : "Confirmando tu saldo…")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t("Solo falta autorizar tu depósito.")}</p>
    </div>
    {!quote ? <ActivationQuoteWait loading={loading} onRetry={onRetry} /> : <>
      <div className="rounded-2xl border border-hot/25 bg-hot/5 px-4 py-3">
        <p className="text-xs font-medium text-muted-foreground">{t("Llega a tu bóveda")}</p>
        <p className="font-display text-4xl font-bold tabular-nums text-primary">≈ {usd(quote.inVault)}</p>
        <p className="mt-1 text-xs text-muted-foreground">{t("Estimado después del cambio.")}</p>
      </div>
      <dl aria-label={t("Cotización en vivo")} className="grid gap-2 text-sm">
        {quote.fee > 0n && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Cargo de activación")}</dt><dd className="shrink-0 tabular-nums">{usd(quote.fee)}</dd></div>}
        {quote.fee === 0n && quote.reserve === 0n && <p className="text-xs font-medium text-primary">{t("Tu activación ya está lista: este depósito no tiene cargo de activación.")}</p>}
        {quote.reserve > 0n && <div className="flex items-center justify-between gap-3"><dt className="min-w-0 text-muted-foreground"><OperationsReserveHelp /></dt><dd className="shrink-0 tabular-nums">{usd(quote.reserve)}</dd></div>}
        {quote.swapCost > 0n && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Costo del cambio (estimado)")}</dt><dd className="shrink-0 tabular-nums">{usd(quote.swapCost)}</dd></div>}
        <div className="flex justify-between gap-3 border-t border-border pt-2 font-semibold"><dt>{t("Total de tu saldo que usarás")}</dt><dd className="shrink-0 tabular-nums">{usd(quote.total)}</dd></div>
      </dl>
      {quote.net < 500_000n && <p role="alert" className="text-xs text-destructive">{t("Necesitas más saldo para cubrir la activación, la reserva y el depósito mínimo.")}</p>}
    </>}
    <p className="text-xs leading-4 text-muted-foreground">{t("El valor de tu bóveda puede subir o bajar con el mercado.")}</p>
  </div>;
}