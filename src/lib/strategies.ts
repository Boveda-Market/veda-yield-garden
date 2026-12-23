import { activationFee, activationKind } from "@/lib/gas-refill";
import { decimalToUnits } from "@/lib/onboarding";
import type { PoolCandle } from "@/lib/pool-candles";

export const STRATEGY_ID = "btc-trump";
/** Enabled for the owner-authorized live trial after both production preflights passed; every operation still requires fresh simulation and wallet signature. */
export const STRATEGY_LIVE_ENABLED = true;
export const STRATEGY_VAULTS = ["btc", "trump"] as const;
export type StrategyVault = typeof STRATEGY_VAULTS[number];
export const STRATEGY_MIN_LEG = 500_000n;
export const STRATEGY_MAX = 5_000_000_000n;

/** One-tap split presets: percentage in Bitcoin, the rest in TRUMP. */
export const STRATEGY_SPLITS = [
  { id: "equilibrada", label: "Equilibrada", btc: 50 },
  { id: "refugio", label: "Refugio", btc: 70 },
  { id: "rendimiento", label: "Rendimiento", btc: 30 },
  { id: "personalizada", label: "Personalizada", btc: 60 },
] as const;
export const STRATEGY_CUSTOM_PCTS = [60, 40] as const;
const ALLOWED_PCTS = new Set<number>([50, 70, 30, 60, 40]);

/** Integer split by percentage; indivisible micro-dollars stay available, never added to one side. */
export function strategyBudget(amount: string, charge: bigint, balance: bigint, btcPct = 50) {
  const typed = decimalToUnits(amount, 6);
  if (!ALLOWED_PCTS.has(btcPct) || typed == null || typed <= 0n || typed > STRATEGY_MAX || charge < 0n || balance < 0n) return null;
  const onTop = typed + charge <= balance;
  const net = onTop ? typed : typed - charge;
  if (typed > balance || net <= 0n) return null;
  const btc = (net * BigInt(btcPct)) / 100n;
  const trump = (net * BigInt(100 - btcPct)) / 100n;
  if (btc < STRATEGY_MIN_LEG || trump < STRATEGY_MIN_LEG) return null;
  return { btc, trump, net: btc + trump, charge, total: btc + trump + charge, remainder: net - btc - trump, onTop };
}

/** Always zero: openings carry no activation fee (kept for the combined-quote caller). */
export function strategyActivationFees(hasOpen: boolean, pastPools: readonly string[], pools: readonly [string, string]) {
  const first = activationKind(hasOpen, pastPools, pools[0]);
  const second = activationKind(true, [...pastPools, pools[0]], pools[1]);
  return activationFee(first) + activationFee(second);
}

/** Each new position needs its existing vault-ready reserve; existing legs need operational headroom. */
export function strategyReserveTarget(openIds: readonly string[]) {
  return STRATEGY_VAULTS.reduce((sum, id) => sum + (openIds.includes(id) ? 15_000_000n : 65_000_000n), 0n);
}

/** Base-100 market reference, not LP performance. Only exact common hours; never fill gaps with invented values. */
export function strategyMarketIndex(a: readonly PoolCandle[], b: readonly PoolCandle[]) {
  const valid = (c: PoolCandle) => Number.isFinite(c.t) && Number.isFinite(c.c) && c.c > 0;
  const left = new Map(a.filter(valid).map((c) => [c.t, c.c]));
  const right = new Map(b.filter(valid).map((c) => [c.t, c.c]));
  const times = [...left.keys()].filter((t) => right.has(t)).sort((x, y) => x - y);
  const first = times[0];
  if (first == null || times.length < 2) return [];
  const a0 = left.get(first), b0 = right.get(first);
  if (!a0 || !b0) return [];
  return times.flatMap((t) => { const x = left.get(t), y = right.get(t); return x && y ? [{ t, v: 50 * (x / a0 + y / b0) }] : []; });
}

export function strategyPilotState(input: { available: boolean; verified: boolean; enabled: boolean; serviceOn: boolean | null }) {
  if (!input.available) return "unavailable";
  if (!input.verified || input.serviceOn == null) return "checking";
  if (!input.serviceOn) return "paused";
  return input.enabled ? "active" : "preparing";
}
