import { useState } from "react";
import { ArrowDownToLine, Layers, Plus, Sprout } from "lucide-react";
import { usePositionRows } from "@/hooks/use-position-rows";
import { useStrategyPairs } from "@/hooks/use-strategy-pairs";
import type { ChainPosition } from "@/lib/solana-data";
import { useHideBalances, MASK } from "@/lib/preferences";
import { useT } from "@/lib/i18n";
import { StrategyMarket } from "@/components/strategy-market";
import { StrategyPilot } from "@/components/strategy-pilot";
import { StrategyDeposit } from "@/components/strategy-deposit";
import { HarvestAllDialog } from "@/components/harvest-all-dialog";
import { MultiCloseSheet } from "@/components/multi-close-sheet";
import { TokenIcon } from "@/components/token-icon";
import { Button } from "@/components/ui/button";
import { formatUsd } from "@/lib/position-value";
import { canHarvest } from "@/lib/harvest";

/** Strategy vaults are handled as one: add (default 50/50), harvest both or close both — never one alone. */
export function StrategyPortfolio({ wallet, positions, onChanged }: { wallet: string | null; positions: ChainPosition[]; onChanged?: () => void }) {
  const pairs = useStrategyPairs(wallet, positions);
  if (!wallet || pairs.length === 0) return null;
  return <>{pairs.map((pair, i) => <StrategyPairCard key={pair.btc.address} wallet={wallet} pair={pair} first={i === 0} onChanged={onChanged} />)}</>;
}

function StrategyPairCard({ wallet, pair, first, onChanged }: { wallet: string; pair: { btc: ChainPosition; trump: ChainPosition }; first: boolean; onChanged?: (() => void) | undefined }) {
  const t = useT();
  const [hidden] = useHideBalances();
  const [open, setOpen] = useState<"add" | "harvest" | "close" | null>(null);
  const { rows } = usePositionRows([pair.btc, pair.trump]);
  const row = (a: string) => rows.find((r) => r.p.address === a);
  const vb = row(pair.btc.address)?.value ?? null, vt = row(pair.trump.address)?.value ?? null;
  const fb = row(pair.btc.address)?.fees ?? null, ft = row(pair.trump.address)?.fees ?? null;
  const total = vb != null && vt != null ? vb + vt : null;
  const fees = fb != null && ft != null ? fb + ft : null;
  const pct = (v: number | null) => hidden ? MASK : total == null || total <= 0 || v == null ? "—" : `${(v / total * 100).toFixed(0)}%`;
  const locked = pair.btc.locked || pair.trump.locked;
  const done = () => { setOpen(null); onChanged?.(); };
  return <section id={`strategy-${pair.btc.address}`} data-strategy-card="" aria-label={t("Tu estrategia Bitcoin + TRUMP")} className="mt-4 scroll-mt-20 rounded-2xl bg-[linear-gradient(135deg,#f7931a,#caa75e,#b91c1c)] p-[2px] shadow-lg">
    <div className="rounded-[calc(1rem-2px)] bg-card p-4">
      <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-primary"><Layers size={12} />{t("Estrategia activa")}</span><span className="flex -space-x-1.5"><TokenIcon symbol="BTC" size={22} /><TokenIcon symbol="TRUMP" size={22} /></span></div>
      <h2 className="mt-2 font-display text-lg font-bold">Bitcoin + TRUMP</h2>
      <div className="mt-1 flex items-end justify-between gap-3"><p className="text-xs text-muted-foreground">{t("Valor actual en ambas bóvedas")}</p><p className="font-display text-2xl font-bold tabular-nums">{hidden ? MASK : total == null ? "—" : `≈ ${formatUsd(total)}`}</p></div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">{([["Bitcoin", vb], ["TRUMP", vt]] as const).map(([n, v]) => <div key={n} className="rounded-lg bg-muted/50 p-2"><p className="text-muted-foreground">{n} · <strong className="text-foreground">{pct(v)}</strong></p><p className="mt-0.5 font-display text-sm font-semibold tabular-nums">{hidden ? MASK : v == null ? "—" : `≈ ${formatUsd(v)}`}</p></div>)}</div>
      <p className="mt-2 text-xs font-semibold tabular-nums text-primary">{fees == null ? t("Consultando…") : `+${formatUsd(fees)} ${t("por cosechar")}`}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button className="h-12 rounded-xl font-bold" disabled={locked} onClick={() => setOpen("add")}><Plus size={16} strokeWidth={3} />{t("Añadir dólares")}</Button>
        <Button className="h-12 rounded-xl font-bold" variant="secondary" disabled={!canHarvest(fees)} onClick={() => setOpen("harvest")}><Sprout size={16} />{t("Cosechar")}</Button>
        <Button className="col-span-2 h-12 rounded-xl font-semibold" variant="outline" disabled={locked} onClick={() => setOpen("close")}><ArrowDownToLine size={16} />{t("Retirar o cerrar")}</Button>
      </div>
      <p className="mt-2 text-[11px] leading-4 text-muted-foreground">{t("Las dos bóvedas de tu estrategia se manejan juntas: cosechas, añades o retiras de las dos a la vez; no se pueden separar ni mover.")}</p>
      {first && <div className="mt-3"><StrategyPilot /><StrategyMarket /></div>}
    </div>
    {open === "add" && <StrategyDeposit wallet={wallet} pair={{ btc: pair.btc.address, trump: pair.trump.address }} onClose={done} />}
    {open === "harvest" && <HarvestAllDialog wallet={wallet} targets={[{ position: pair.btc.address, vaultId: "btc" }, { position: pair.trump.address, vaultId: "trump" }]} strategy onClose={done} />}
    {open === "close" && <MultiCloseSheet wallet={wallet} positions={[{ position: pair.btc.address, vaultId: "btc" }, { position: pair.trump.address, vaultId: "trump" }]} together onClose={done} />}
  </section>;
}
