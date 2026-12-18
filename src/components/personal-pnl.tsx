import { useT } from "@/lib/i18n";
import { MASK, useHideBalances } from "@/lib/preferences";
import { formatUsd } from "@/lib/position-value";
import type { sinceDeposit } from "@/lib/since-deposit";

export function PersonalPnl({ result }: { result: ReturnType<typeof sinceDeposit> }) {
  const t = useT();
  const [hidden] = useHideBalances();
  const change = result ? Number(result.changeMicro) / 1e6 : null;
  const up = (change ?? 0) >= 0;
  return <span className={`mt-1 block text-[11px] font-semibold tabular-nums ${change === null ? "text-muted-foreground" : up ? "text-primary" : "text-destructive"}`}>
    {t("PNL estimado")}: {hidden ? MASK : change === null ? "—" : `${up ? "+" : "−"}${formatUsd(Math.abs(change))}${result?.percent != null ? ` (${up ? "+" : "−"}${Math.abs(result.percent).toFixed(2)}%)` : ""}`}
  </span>;
}