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

import { balanceTotalUsd } from "@/lib/wallet-holdings";
import { readFileSync } from "node:fs";
describe("Balance total is one composition in Billetera and Mi Portafolio", () => {
  it("adds dollars, held coins, vaults and pending interest", () => {
    expect(balanceTotalUsd({ cashUsd: 10, heldUsd: 2, vaultsUsd: 50, feesUsd: 1.5 })).toBe(63.5);
  });
  it("leaves open Doble o Nada plays out: a $5 play drops the total by $5 until a prize is claimed", () => {
    const before = balanceTotalUsd({ cashUsd: 20, heldUsd: 0, vaultsUsd: 0, feesUsd: 0 });
    const afterPlay = balanceTotalUsd({ cashUsd: 15, heldUsd: 0, vaultsUsd: 0, feesUsd: 0, ...({ playsUsd: 5 } as object) });
    expect(before - afterPlay).toBe(5);
    for (const file of ["src/components/wallet-panel.tsx", "src/components/portfolio-summary.tsx"]) expect(readFileSync(file, "utf8")).not.toMatch(/playsUsd|predictionsMicro/);
  });
  it("both screens build the figure with the shared helper", () => {
    expect(readFileSync("src/components/wallet-panel.tsx", "utf8").match(/balanceTotalUsd\(/g)?.length).toBe(2);
    expect(readFileSync("src/components/portfolio-summary.tsx", "utf8")).toContain("balanceTotalUsd({");
  });
});
