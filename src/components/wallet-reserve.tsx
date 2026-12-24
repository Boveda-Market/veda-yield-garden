import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useT } from "@/lib/i18n";
import { formatUsd } from "@/lib/position-value";
import { MASK } from "@/lib/preferences";

/** Uses the same valuation as the wallet total; null means the price is unavailable. */
export function WalletReserve({ value, hidden }: { value: number | null; hidden: boolean }) {
  const t = useT();
  return <Popover>
    <PopoverTrigger asChild>
      <button type="button" aria-label={t("Ver explicación de la reserva")} className="inline-flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-muted px-2 py-2 text-xs text-foreground">
        <span className="inline-flex items-center gap-1 text-muted-foreground">{t("Reserva")}<Info size={12} className="shrink-0" aria-hidden /></span>
        <span className="font-medium tabular-nums">{hidden ? MASK : value === null ? "—" : formatUsd(value)}</span>
      </button>
    </PopoverTrigger>
    <PopoverContent className="max-w-[calc(100vw-2rem)] space-y-2 text-sm" collisionPadding={16}>
      <p className="font-semibold">{t("Reserva de operaciones")}</p>
      <p className="leading-5 text-muted-foreground">{t("Es el saldo que tu cuenta utiliza para cubrir los costos de sus movimientos. Ya está incluido en tu balance total; no es dinero trabajando en una bóveda.")}</p>
      <p className="text-xs leading-5 text-muted-foreground">{t("Se muestra en dólares al precio actual, por lo que su valor puede cambiar.")}</p>
    </PopoverContent>
  </Popover>;
}