import { useState } from "react";
import { ArrowDownToLine, Layers, Plus, Sprout } from "lucide-react";
import { usePositionRows } from "@/hooks/use-position-rows";
import { useStrategyPairs } from "@/hooks/use-strategy-pairs";
import type { ChainPosition } from "@/lib/solana-data";
import { useHideBalances, MASK } from "@/lib/preferences";
import { useT } from "@/lib/i18n";
import { Dialog, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { StrategyPilot } from "@/components/strategy-pilot";
import { StrategyDeposit } from "@/components/strategy-deposit";
import { HarvestAllDialog } from "@/components/harvest-all-dialog";
import { MultiCloseSheet } from "@/components/multi-close-sheet";
import { TokenIcon } from "@/components/token-icon";
import { Button } from "@/components/ui/button";
import { formatUsd } from "@/lib/position-value";
import { canHarvest } from "@/lib/harvest";

/** Strategy vaults are handled as one: add (default 50/50), harvest both or close both — never one alone. */
/** Opens as a pop-up card like every other open vault; `show` is the BTC position address of the pair to show. */
export function StrategyPortfolio({ wallet, positions, onChanged, show, onHide, onOpenPosition }: { wallet: string | null; positions: ChainPosition[]; onChanged?: () => void; show: string | null; onHide: () => void; onOpenPosition?: (address: string) => void }) {
  const pairs = useStrategyPairs(wallet, positions);
  if (!wallet || pairs.length === 0) return null;
  return <>{pairs.map((pair, i) => <StrategyPairCard key={pair.btc.address} wallet={wallet} pair={pair} first={i === 0} onChanged={onChanged} visible={show === pair.btc.address} onHide={onHide} onOpenPosition={onOpenPosition} />)}</>;
}

function StrategyPairCard({ wallet, pair, first, onChanged, visible, onHide, onOpenPosition }: { wallet: string; pair: { btc: ChainPosition; trump: ChainPosition }; first: boolean; onChanged?: (() => void) | undefined; visible: boolean; onHide: () => void; onOpenPosition?: ((address: string) => void) | undefined }) {
  const t = useT();
  const [hidden] = useHideBalances();
  const [open, setOpen] = useState<"add" | "harvest" | "close" | null>(null);
  const { rows } = usePositionRows([pair.btc, pair.trump]);
  const row = (a: string) => rows.find((r) => r.p.address === a);
  const vb = row(pair.btc.address)?.value ?? null, vt = row(pair.trump.address)?.value ?? null;
  const ab = row(pair.btc.address)?.apr ?? null, at = row(pair.trump.address)?.apr ?? null;
  const fb = row(pair.btc.address)?.fees ?? null, ft = row(pair.trump.address)?.fees ?? null;
  const total = vb != null && vt != null ? vb + vt : null;
  const fees = fb != null && ft != null ? fb + ft : null;
  const pct = (v: number | null) => hidden ? MASK : total == null || total <= 0 || v == null ? "—" : `${(v / total * 100).toFixed(0)}%`;
  const locked = pair.btc.locked || pair.trump.locked;
  const done = () => { setOpen(null); onChanged?.(); };
  // Actions replace the pop-up (like the individual vault cards) so only one sheet is open at a time.
  const act = (k: "add" | "harvest" | "close") => { onHide(); setOpen(k); };
  return <><Dialog open={visible} onOpenChange={(o) => { if (!o) onHide(); }}><ActionSheetContent hideClose centered className="border-0 bg-transparent p-0 shadow-none w-[calc(100%-1.5rem)] sm:p-0"><DialogTitle className="sr-only">{t("Tu estrategia Bitcoin + TRUMP")}</DialogTitle><DialogDescription className="sr-only">{t("Detalles de tu bóveda")}</DialogDescription><section id={`strategy-${pair.btc.address}`} data-strategy-card="" aria-label={t("Tu estrategia Bitcoin + TRUMP")} className="strategy-duo rounded-2xl p-[2px] shadow-(--shadow-duo)">
    <div className="relative overflow-hidden rounded-[calc(1rem-2px)] bg-card p-3.5">
      <div aria-hidden className="strategy-duo-banner -mx-3.5 -mt-3.5 mb-2.5 grid h-11 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3.5"><span className="flex min-w-0 items-center gap-1.5 font-display text-sm font-black italic uppercase tracking-tight text-duo-foreground"><img src="/tokens/btc.svg" alt="" width={22} height={22} className="h-5 w-5 shrink-0 rounded-full ring-2 ring-duo-foreground/70" />Bitcoin</span><span className="rounded-full bg-duo-foreground px-2 py-0.5 font-display text-xs font-black text-duo-ink">+</span><span className="flex min-w-0 items-center justify-end gap-1.5 font-display text-sm font-black italic uppercase tracking-tight text-duo-foreground">Trump<TokenIcon symbol="TRUMP" size={22} /></span></div>
      <div className="flex items-end justify-between gap-3"><div className="min-w-0"><span className="flex w-fit items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-primary"><Layers size={11} />{t("Estrategia activa")}</span><h2 className="mt-1 font-display text-base font-bold">Bitcoin + TRUMP</h2></div><p className="font-display text-2xl font-bold tabular-nums">{hidden ? MASK : total == null ? "—" : `≈ ${formatUsd(total)}`}</p></div>
      <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">{([["Bitcoin", vb, ab, pair.btc.address], ["TRUMP", vt, at, pair.trump.address]] as const).map(([n, v, apr, addr]) => <button type="button" key={n} disabled={!onOpenPosition} onClick={() => onOpenPosition?.(addr)} aria-label={`${t("Ver rendimiento de")} ${n}`} className={`rounded-lg border-l-4 bg-muted/50 px-2 py-1.5 text-left transition active:scale-95 enabled:hover:bg-muted ${n === "Bitcoin" ? "border-duo-btc" : "border-duo-trump"}`}><span className="flex items-center justify-between gap-1 text-muted-foreground"><span>{n} · <strong className="text-foreground">{pct(v)}</strong></span>{onOpenPosition && <span aria-hidden>→</span>}</span><span className="mt-0.5 flex items-baseline justify-between gap-1"><span className="font-display text-sm font-semibold tabular-nums">{hidden ? MASK : v == null ? "—" : `≈ ${formatUsd(v)}`}</span><span className="text-[11px] font-bold tabular-nums text-primary">{apr == null ? "—" : `${apr.toFixed(1)}% APR`}</span></span></button>)}</div>
      <p className="mt-1.5 text-xs font-semibold tabular-nums text-primary">{fees == null ? t("Consultando…") : `+${formatUsd(fees)} ${t("por cosechar")}`}</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Button className="h-11 rounded-xl px-1 text-xs font-bold" disabled={locked} onClick={() => act("add")}><Plus size={14} strokeWidth={3} />{t("Añadir")}</Button>
        <Button className="h-11 rounded-xl px-1 text-xs font-bold" variant="secondary" disabled={!canHarvest(fees)} onClick={() => act("harvest")}><Sprout size={14} />{t("Cosechar")}</Button>
        <Button className="h-11 rounded-xl px-1 text-xs font-semibold" variant="outline" disabled={locked} onClick={() => act("close")}><ArrowDownToLine size={14} />{t("Retirar")}</Button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="min-w-0 flex-1 text-[11px] leading-4 text-muted-foreground">{t("Toca Bitcoin o TRUMP para ver su rendimiento. Se manejan juntas.")}</p>
        {/* The pop-up has no X (it covered the banner), so this pill is its way out. */}
        <Button variant="outline" className="h-7 shrink-0 rounded-full px-3 text-[11px] font-bold text-muted-foreground" onClick={onHide}>{t("Cerrar")}</Button>
      </div>
      {first && <div className="mt-2"><StrategyPilot /></div>}
    </div>
    </section></ActionSheetContent></Dialog>
    {open === "add" && <StrategyDeposit wallet={wallet} pair={{ btc: pair.btc.address, trump: pair.trump.address }} onClose={done} />}
    {open === "harvest" && <HarvestAllDialog wallet={wallet} targets={[{ position: pair.btc.address, vaultId: "btc" }, { position: pair.trump.address, vaultId: "trump" }]} strategy onClose={done} />}
    {open === "close" && <MultiCloseSheet wallet={wallet} positions={[{ position: pair.btc.address, vaultId: "btc" }, { position: pair.trump.address, vaultId: "trump" }]} together onClose={done} />}
  </>;
}
