import { describe, expect, it } from "vitest";
import { walletExtrasUsd } from "@/lib/wallet-holdings";

describe("walletExtrasUsd", () => {
  it("counts the network reserve at market price", () => {
    const r = walletExtrasUsd(63_232_839n, [], { SOL: 73.47 });
    expect(r.reserve).toBeCloseTo(4.6457, 3);
  });
  it("adds leftover coins at their price and stable dollars 1:1", () => {
    const r = walletExtrasUsd(0n, [{ symbol: "TRUMP", decimals: 6, raw: 109_787n }, { symbol: "JupUSD", decimals: 6, raw: 2_000_000n }], { TRUMP: 0.9, JupUSD: 1 });
    expect(r.coins).toBeCloseTo(0.0988 + 2, 3);
  });
  it("leaves out coins without a known price instead of guessing", () => {
    const r = walletExtrasUsd(1_000_000_000n, [{ symbol: "X", decimals: 6, raw: 5_000_000n }], {});
    expect(r.total).toBe(0);
  });
});

import { balanceTotalUsd, openPlaysUsd } from "@/lib/wallet-holdings";
import { readFileSync } from "node:fs";
describe("Balance total is one composition in Billetera and Mi Portafolio", () => {
  it("counts open Doble o Nada plays at their sell-now value, never finished ones", () => {
    expect(openPlaysUsd([{ status: "open", valueMicro: "2500000" }, { status: "open", valueMicro: "500000" }, { status: "closed", valueMicro: "9000000" }])).toBe(3);
  });
  it("counts plays as 0 while any open play has no value yet", () => {
    expect(openPlaysUsd([{ status: "open", valueMicro: "2500000" }, { status: "open", valueMicro: null }])).toBe(0);
    expect(openPlaysUsd([])).toBe(0);
  });
  it("adds dollars, held coins, vaults, pending interest and open plays", () => {
    expect(balanceTotalUsd({ cashUsd: 10, heldUsd: 2, vaultsUsd: 50, feesUsd: 1.5, playsUsd: 3 })).toBe(66.5);
  });
  it("both screens build the figure with the shared helper", () => {
    expect(readFileSync("src/components/wallet-panel.tsx", "utf8").match(/balanceTotalUsd\(/g)?.length).toBe(2);
    expect(readFileSync("src/components/portfolio-summary.tsx", "utf8")).toContain("balanceTotalUsd({");
  });
});
