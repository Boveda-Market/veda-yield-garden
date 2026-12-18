import { expect, it } from "vitest";
import { vaultPnl } from "@/lib/vault-pnl";
import { ALL_POOLS } from "@/lib/solana-data";
import type { VaultFlow } from "@/lib/since-deposit";
import type { MeteoraRecord } from "@/lib/meteora-history";

const pool = ALL_POOLS.find((p) => p.id === "nvda")!.pool;
const other = ALL_POOLS.find((p) => p.id === "btc")!.pool;
const deposit: VaultFlow = { signature: "deposit", slot: 1, at: 1, cashMicro: "-10000000", tokens: [], harvestOnly: false, hasWithdraw: false };
const record: MeteoraRecord = { id: "1", signature: "deposit", at: 1, slot: 1, pool, position: "position", kind: "deposit", tokenRaw: "0", usdcRaw: "10000000" };
it("reports a gain in dollars and percent for the NVIDIA pilot", () => {
  expect(vaultPnl([pool], [deposit], [record], {}, 10.2, true)).toMatchObject({ changeMicro: 200000n, percent: 2 });
});
it("reports losses rather than clamping to zero", () => {
  expect(vaultPnl([pool], [deposit], [record], {}, 9, true)).toMatchObject({ changeMicro: -1000000n, percent: -10 });
});
it("does not count reinvested harvested interest as a new deposit", () => {
  const harvest = { ...deposit, signature: "harvest", slot: 2, cashMicro: "1000000", harvestOnly: true };
  const reinvest = { ...deposit, signature: "reinvest", slot: 3, cashMicro: "-1000000" };
  const records = [record, { ...record, id: "2", signature: "harvest", slot: 2, kind: "harvest" as const, usdcRaw: "1000000" }, { ...record, id: "3", signature: "reinvest", slot: 3, usdcRaw: "1000000" }];
  expect(vaultPnl([pool], [deposit, harvest, reinvest], records, {}, 11, true)).toMatchObject({ depositedMicro: 10000000n, changeMicro: 1000000n, percent: 10 });
});
it("keeps incomplete history and missing valuations unavailable", () => {
  expect(vaultPnl([pool], [deposit], [record], {}, 10, false)).toBeNull();
  expect(vaultPnl([pool], [deposit], [record], {}, null, true)).toBeNull();
  expect(vaultPnl([pool], [], [record], {}, 10, true)).toBeNull();
});
it("does not allocate mixed-vault cash flows to a single vault", () => {
  expect(vaultPnl([pool], [deposit], [record, { ...record, id: "2", pool: other }], {}, 10, true)).toBeNull();
});
it("supports a combined strategy when both vaults are included", () => {
  expect(vaultPnl([pool, other], [deposit], [record, { ...record, id: "2", pool: other }], {}, 10.5, true)).toMatchObject({ changeMicro: 500000n, percent: 5 });
});
it("refuses unknown historical token prices", () => {
  expect(vaultPnl([pool], [{ ...deposit, tokens: [{ pool, raw: "1" }] }], [record], {}, 10, true)).toBeNull();
});
it("does not silently omit recordless rebalance cash flows", () => {
  expect(vaultPnl([pool], [deposit, { ...deposit, signature: "rebalance", slot: 2, cashMicro: "-100000" }], [record], {}, 10, true)).toBeNull();
});