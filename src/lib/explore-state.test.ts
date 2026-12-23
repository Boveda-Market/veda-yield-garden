import { describe, expect, it } from "vitest";
import { hasOwnFunds, isEmptyPortfolio, isExploringAccount, walletStage } from "@/lib/explore-state";

describe("Explorar primero (cuentas nuevas en $0)", () => {
  it("Billetera: $0 and no vaults explores first", () => {
    expect(isExploringAccount(0n, 0, false)).toBe(true);
  });
  it("Billetera: any dollars keep the normal layout", () => {
    expect(isExploringAccount(1n, 0, false)).toBe(false);
  });
  it("Billetera: an open vault keeps the normal layout", () => {
    expect(isExploringAccount(0n, 1, false)).toBe(false);
  });
  it("Billetera: waits for vaults to load before deciding", () => {
    expect(isExploringAccount(0n, 0, true)).toBe(false);
  });
  it("Portafolio: no dollars, reserve or vaults hides the $0 chart", () => {
    expect(isEmptyPortfolio("0", "0", 0)).toBe(true);
  });
  it("Portafolio: a leftover reserve of cents still counts as new, like Billetera", () => {
    expect(isEmptyPortfolio("0", "0.009979524", 0)).toBe(true);
    expect(hasOwnFunds(9_979_524n)).toBe(false);
  });
  it("Portafolio: a reserve above 0.01 keeps the chart, like Billetera", () => {
    expect(isEmptyPortfolio("0", "0.02", 0)).toBe(false);
    expect(hasOwnFunds(20_000_000n)).toBe(true);
  });
  it("Portafolio: dollars in the account keep the chart", () => {
    expect(isEmptyPortfolio("5.25", "0", 0)).toBe(false);
  });
  it("Portafolio: a vault keeps the chart even at $0 cash", () => {
    expect(isEmptyPortfolio("0", "0", 1)).toBe(false);
  });
});

describe("hasOwnFunds", () => {
  it("own SOL above 0.01 counts as brought funds", () => { expect(hasOwnFunds(20_000_000n)).toBe(true); expect(hasOwnFunds(10_000_000n)).toBe(false); });
  it("any other coin counts", () => expect(hasOwnFunds(0n, { cbBTC: 5n })).toBe(true));
  it("empty wallet keeps the new-user guides", () => expect(hasOwnFunds(0n, { USDC: 0n, TRUMP: 0n })).toBe(false));
});

describe("walletStage (3-state user classification)", () => {
  it("$0 and 0 SOL with no vaults is explorer", () => {
    expect(walletStage({ usdcMicro: 0n, solLamports: 0n, vaultCount: 0 })).toBe("explorer");
  });
  it("$0 and leftover 0.0099 SOL with no vaults keeps the explorer welcome", () => {
    expect(walletStage({ usdcMicro: 0n, solLamports: 9_979_524n, vaultCount: 0 })).toBe("explorer");
  });
  it("$0 and own SOL above 0.01 is regular", () => {
    expect(walletStage({ usdcMicro: 0n, solLamports: 20_000_000n, vaultCount: 0 })).toBe("regular");
  });
  it("$15 USDC and 0.002 SOL with no vaults is returning", () => {
    expect(walletStage({ usdcMicro: 15_000_000n, solLamports: 2_000_000n, vaultCount: 0 })).toBe("returning");
  });
  it("$15 USDC and 0.015 SOL (below 0.02 deposit target) with no vaults is returning", () => {
    expect(walletStage({ usdcMicro: 15_000_000n, solLamports: 15_000_000n, vaultCount: 0 })).toBe("returning");
  });
  it("$15 USDC and full reserve (0.02+ SOL) with no vaults is regular", () => {
    expect(walletStage({ usdcMicro: 15_000_000n, solLamports: 20_000_000n, vaultCount: 0 })).toBe("regular");
    expect(walletStage({ usdcMicro: 15_000_000n, solLamports: 65_000_000n, vaultCount: 0 })).toBe("regular");
  });
  it("open vault is always regular even at $0 cash and 0 SOL", () => {
    expect(walletStage({ usdcMicro: 0n, solLamports: 0n, vaultCount: 1 })).toBe("regular");
  });
  it("open prediction or other coins count as regular", () => {
    expect(walletStage({ usdcMicro: 15_000_000n, solLamports: 2_000_000n, vaultCount: 0, predictionCount: 1 })).toBe("regular");
    expect(walletStage({ usdcMicro: 15_000_000n, solLamports: 2_000_000n, vaultCount: 0, otherTokens: { cbBTC: 5n } })).toBe("regular");
  });
  it("loading states default to regular so active accounts never flash welcome", () => {
    expect(walletStage({ usdcMicro: 0n, solLamports: 0n, vaultCount: 0, vaultsLoading: true })).toBe("regular");
    expect(walletStage({ usdcMicro: undefined, solLamports: 0n, vaultCount: 0 })).toBe("regular");
    expect(walletStage({ usdcMicro: 0n, solLamports: undefined, vaultCount: 0 })).toBe("regular");
  });
});
