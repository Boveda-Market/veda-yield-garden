import type { ChainPosition } from "@/lib/solana-data";
import { livePairs, type StrategyPair } from "@/lib/strategy-pairs";

export const STRATEGY_COMPANION_MIN_MICRO = 500_000n;

/** SDK price is raw dollars per raw vault token; value without floating-point rounding. */
export function strategyFeesMicro(tokenRaw: bigint, usdcRaw: bigint, rawPrice: string): bigint {
  const match = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(rawPrice);
  if (!match || tokenRaw < 0n || usdcRaw < 0n) throw new Error("Invalid fee valuation");
  const fraction = match[2] ?? "";
  const exponent = Number(match[3] ?? "0") - fraction.length;
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 100) throw new Error("Invalid price");
  const digits = BigInt(`${match[1]}${fraction}`);
  const value = exponent >= 0 ? tokenRaw * digits * 10n ** BigInt(exponent) : tokenRaw * digits / 10n ** BigInt(-exponent);
  return usdcRaw + value;
}

export const strategyCompanionWorthIt = (grossMicro: bigint) => grossMicro >= STRATEGY_COMPANION_MIN_MICRO;

/** Original pass snapshot prevents the second leg taking fees from a just-recentered first leg. */
export function strategyCompanion(pairs: readonly StrategyPair[], positions: readonly ChainPosition[], target: string, pending: ReadonlySet<string>, since: string, lastRebalanced: ReadonlyMap<string, string | null>) {
  const pair = livePairs(pairs, positions).find(p => p.btc.address === target || p.trump.address === target);
  if (!pair) return null;
  const main = pair.btc.address === target ? pair.btc : pair.trump;
  const companion = main === pair.btc ? pair.trump : pair.btc;
  if (!main.outOfRange || companion.outOfRange || main.locked || companion.locked || pending.has(main.address) || pending.has(companion.address)) return null;
  const recent = lastRebalanced.get(companion.address);
  if (recent && Date.parse(recent) >= Date.parse(since)) return null;
  return companion;
}

/** Previously available dollars are never part of the earned credit. */
export function strategyCreditAvailable(balance: bigint, floor: bigint, credit: bigint) {
  return credit > 0n && floor >= 0n && balance >= floor + credit;
}