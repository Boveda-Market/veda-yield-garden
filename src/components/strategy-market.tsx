import { useT } from "@/lib/i18n";
import { STRATEGY_VAULTS } from "@/lib/strategies";
import { MarketPulse } from "@/components/market-pulse";

/** Market reference only (no chart): price changes and activity for both strategy coins. */
export function StrategyMarket() {
  const t = useT();
  return <MarketPulse vaults={[...STRATEGY_VAULTS]} title={t("Pulso Bitcoin + TRUMP")} />;
}
