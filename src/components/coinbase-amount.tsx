import { Button } from "@/components/ui/button";
import { TapAmount } from "@/components/ui/tap-amount";
import { OperationsReserveHelp } from "@/components/operations-reserve-help";
import { coinbaseAmountUnits, coinbasePortion, maxCoinbaseAmount } from "@/lib/coinbase-amount";
import { withdrawFee } from "@/lib/fees";
import { useT } from "@/lib/i18n";

export function CoinbaseAmount({ value, onChange, balance, reserveUsd, disabled }: {
  value: string; onChange: (value: string) => void; balance: bigint | null;
  reserveUsd?: number | null | undefined; disabled: boolean;
}) {
  const t = useT();
  const maximum = maxCoinbaseAmount(balance ?? 0n);
  const units = coinbaseAmountUnits(value);
  const fee = units ? withdrawFee(units) : 0n;
  const short = units !== null && balance !== null && units + fee > balance;
  const money = (v: bigint) => `$${(Number(v) / 1e6).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return <div className="grid gap-1.5">
    <p className="text-xs text-muted-foreground">{t("Monto a retirar")}</p>
    <TapAmount value={value} onChange={onChange} label={t("Monto a retirar")} prefix="$" disabled={disabled || balance === null} />
    <div className="grid grid-cols-3 gap-2">
      {[25, 50, 100].map((p) => <Button key={p} type="button" size="sm" variant="outline" className="min-h-11" disabled={disabled || balance === null || maximum === 0n} onClick={() => onChange(coinbasePortion(maximum, p))}>{p === 100 ? t("Máximo") : `${p}%`}</Button>)}
    </div>
    <p role="status" className="text-xs text-muted-foreground">{balance === null ? t("Cargando tu saldo…") : t("Máximo disponible: {amount}", { amount: money(maximum) })}</p>
    <div className="grid gap-1 rounded-xl border bg-secondary/40 px-3 py-2 text-xs">
      <div className="flex justify-between gap-2"><span>{t("Envías a Coinbase")}</span><b>{units ? money(units) : "—"}</b></div>
      <div className="flex justify-between gap-2"><span>{t("Tarifa de retiro")}</span><span>{units ? money(fee) : "—"}</span></div>
      <div className="flex items-center justify-between gap-2 border-t pt-1"><OperationsReserveHelp /><b className="shrink-0 tabular-nums">{reserveUsd !== null && reserveUsd !== undefined && Number.isFinite(reserveUsd) ? `≈ $${reserveUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}</b></div>
      <p className="text-muted-foreground">{t("La reserva de operaciones se queda en Billetera.")}</p>
    </div>
    {short && <p role="alert" className="text-xs text-destructive">{t("El monto y la tarifa superan tu saldo. Elige Máximo o una cantidad menor.")}</p>}
  </div>;
}