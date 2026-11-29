import { usePositionRows } from "@/hooks/use-position-rows";
import type { ChainPosition } from "@/lib/solana-data";
import { useHideBalances, MASK } from "@/lib/preferences";
import { useT } from "@/lib/i18n";
import { StrategyMarket } from "@/components/strategy-market";
import { StrategyPilot } from "@/components/strategy-pilot";
import { formatUsd } from "@/lib/position-value";

/** Owning both vaults does not imply a 50/50 purchase. Always show the current, verified weights. */
export function StrategyPortfolio({ positions }: { positions: ChainPosition[] }) {
  const t = useT();
  const [hidden] = useHideBalances();
  const mine = positions.filter((p) => p.vaultId === "btc" || p.vaultId === "trump");
  const { rows } = usePositionRows(mine);
  if (!mine.some((p) => p.vaultId === "btc") || !mine.some((p) => p.vaultId === "trump")) return null;
  const complete = rows.length === mine.length && rows.every((r) => r.value != null);
  const total = complete ? rows.reduce((n, r) => n + (r.value ?? 0), 0) : null;
  return <section className="mt-4 border-y border-border py-4" aria-label={t("Bitcoin y TRUMP en tu portafolio")}>
    <h2 className="font-display text-base font-bold">Bitcoin + TRUMP</h2>
    <div className="mt-2 flex items-end justify-between gap-3"><p className="text-xs text-muted-foreground">{t("Valor actual en ambas bóvedas")}</p><p className="font-display text-xl font-bold tabular-nums">{hidden ? MASK : total == null ? "—" : formatUsd(total)}</p></div>
    <div className="my-3 grid grid-cols-2 gap-2 text-xs">{(["btc", "trump"] as const).map((id) => { const value = rows.filter((r) => r.p.vaultId === id).reduce((n, r) => n + (r.value ?? 0), 0); return <p key={id}>{id === "btc" ? "Bitcoin" : "TRUMP"}<strong className="ml-2 tabular-nums">{hidden ? MASK : total == null || total <= 0 ? "—" : `${(value / total * 100).toFixed(1)}%`}</strong></p>; })}</div>
    <StrategyPilot />
    <StrategyMarket />
  </section>;
}
