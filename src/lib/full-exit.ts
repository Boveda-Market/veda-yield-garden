import { withdrawFee } from "@/lib/fees";

/** «Retirar todo a Coinbase»: with every vault closed, the dollars, the operations reserve and (inside the 90-day trial) the $5 activation leave in one Coinbase sale. */
/** The treasury buys back at most this much reserve per exit, so the option stays a reserve refund and not a SOL desk. */
export const EXIT_RESERVE_MAX_LAMPORTS = 100_000_000n;
/** A wallet holding more SOL than the cap keeps at least a rent-exempt remainder (a system account may hold zero, never a dust balance). */
export const EXIT_RESERVE_KEEP_LAMPORTS = 1_000_000n;
/** The treasury pays the reserve's market value minus 1%, which covers the price moving while the person is at Coinbase. */
export const EXIT_RESERVE_MARGIN_BPS = 100n;
/** The price may move while the person confirms at Coinbase: the treasury tops up at most this share of the reserve value. */
export const EXIT_DRIFT_BPS = 300n;
/** Cents that a two-decimal Coinbase order cannot express may stay behind (under $0.10). */
export const EXIT_DUST_MICRO = 99_999n;
/** Coinbase sales under this are not offered. */
export const EXIT_MIN_SELL_MICRO = 2_000_000n;
const CENT = 10_000n;

/** Lamports of reserve the treasury buys back: everything, or the cap when the wallet holds more. */
export function exitReserveLamports(balance: bigint) {
  if (balance <= 0n) return 0n;
  if (balance <= EXIT_RESERVE_MAX_LAMPORTS) return balance;
  return balance - EXIT_RESERVE_MAX_LAMPORTS >= EXIT_RESERVE_KEEP_LAMPORTS ? EXIT_RESERVE_MAX_LAMPORTS : balance - EXIT_RESERVE_KEEP_LAMPORTS;
}

/** Dollars the treasury pays for the reserve, from its market value. */
export function exitReserveValue(marketMicro: bigint) { return marketMicro > 0n ? marketMicro - (marketMicro * EXIT_RESERVE_MARGIN_BPS + 9_999n) / 10_000n : 0n; }

/** Largest Coinbase order (whole cents) whose amount plus withdrawal fee fits in what the account has. Inside the trial there is no fee. */
export function maxSellMicro(availableMicro: bigint, free: boolean) {
  if (availableMicro <= 0n) return 0n;
  let sell = (availableMicro / CENT) * CENT;
  if (free) return sell;
  while (sell > 0n && sell + withdrawFee(sell) > availableMicro) {
    const over = sell + withdrawFee(sell) - availableMicro;
    sell -= ((over + CENT - 1n) / CENT) * CENT;
  }
  if (sell < 0n) sell = 0n;
  while (sell + CENT + withdrawFee(sell + CENT) <= availableMicro) sell += CENT;
  return sell;
}

export type FullExitPlan =
  | { ok: true; feeMicro: bigint; reservePayMicro: bigint; refundMicro: bigint; leftoverMicro: bigint }
  | { ok: false; reason: "vaults" | "changed" };

/**
 * Checks the order Coinbase reports against the whole account. It only goes ahead when every vault is closed and the order takes
 * everything (dust aside); the treasury pays the reserve its value, plus a small top-up when the price moved since the order was created.
 */
export function planFullExit(input: { openVaults: number; usdcMicro: bigint; reserveMicro: bigint; refundMicro: bigint; sellMicro: bigint }): FullExitPlan {
  if (input.openVaults > 0) return { ok: false, reason: "vaults" };
  if (input.sellMicro < EXIT_MIN_SELL_MICRO) return { ok: false, reason: "changed" };
  const feeMicro = input.refundMicro > 0n ? 0n : withdrawFee(input.sellMicro);
  const out = input.sellMicro + feeMicro;
  const have = input.usdcMicro + input.refundMicro + input.reserveMicro;
  if (out <= have) {
    const leftoverMicro = have - out;
    return leftoverMicro <= EXIT_DUST_MICRO ? { ok: true, feeMicro, reservePayMicro: input.reserveMicro, refundMicro: input.refundMicro, leftoverMicro } : { ok: false, reason: "changed" };
  }
  const topUp = out - have;
  if (input.reserveMicro <= 0n || topUp > (input.reserveMicro * EXIT_DRIFT_BPS) / 10_000n) return { ok: false, reason: "changed" };
  return { ok: true, feeMicro, reservePayMicro: input.reserveMicro + topUp, refundMicro: input.refundMicro, leftoverMicro: 0n };
}

/** Two-decimal dollar amount for a Coinbase order. */
export function sellAmountText(sellMicro: bigint) { const cents = sellMicro / CENT; return `${cents / 100n}.${(cents % 100n).toString().padStart(2, "0")}`; }
