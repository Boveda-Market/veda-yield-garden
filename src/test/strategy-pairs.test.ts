import { describe, it, expect } from "vitest";
import { livePairs } from "@/lib/strategy-pairs";
import type { ChainPosition } from "@/lib/solana-data";
const pos = (address: string, vaultId: string) => ({ address, vaultId } as unknown as ChainPosition);
describe("strategy pairs", () => {
  it("groups only when both positions are open in the right vaults", () => {
    expect(livePairs([{ btc: "B", trump: "T" }], [pos("B", "btc"), pos("T", "trump")])).toHaveLength(1);
    expect(livePairs([{ btc: "B", trump: "T" }], [pos("B", "btc")])).toHaveLength(0);
    expect(livePairs([{ btc: "T", trump: "B" }], [pos("B", "btc"), pos("T", "trump")])).toHaveLength(0);
  });
  it("never puts one position in two pairs", () => {
    expect(livePairs([{ btc: "B", trump: "T" }, { btc: "B", trump: "T2" }], [pos("B", "btc"), pos("T", "trump"), pos("T2", "trump")])).toHaveLength(1);
  });
});
