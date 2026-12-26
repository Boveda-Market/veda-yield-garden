import { describe, expect, it } from "vitest";
import { activationFee, activationKind, activationKindFor, activationShortfallMicro, usedPools, gasIsLow, refillCharge, refillLamports, playRefillLamports, vaultRefillLamports, treasuryCanRefill } from "@/lib/gas-refill";
import { depositPortion } from "@/lib/deposit-funding";

describe("existing vault deposit reserve", () => {
  it("keeps all $2.098815 available with the observed 0.043716292 SOL reserve", () => {
    const missing = vaultRefillLamports(43_716_292n, true);
    expect(missing).toBe(0n);
    expect(depositPortion(2_098_815n, missing === 0n ? 0n : refillCharge(1_237_859n), 100n)).toBe(2_098_815n);
  });
  it("needs no refill at the existing-position floor", () => expect(vaultRefillLamports(10_000_000n, true)).toBe(0n));
  it("only refills to 0.01 SOL below that floor, including above the standard low threshold", () => {
    expect(vaultRefillLamports(5_000_000n, true)).toBe(5_000_000n);
    expect(vaultRefillLamports(0n, true)).toBe(10_000_000n);
    expect(vaultRefillLamports(9_999_999n, true)).toBe(1n);
  });
  it("retains new-position rent for a new or closed vault", () => {
    expect(vaultRefillLamports(43_716_292n, false)).toBe(21_283_708n);
    expect(vaultRefillLamports(0n, false)).toBe(65_000_000n);
  });
});

describe("gas refill", () => {
  it("is low below 0.003 SOL", () => { expect(gasIsLow(2_999_999n)).toBe(true); expect(gasIsLow(3_000_000n)).toBe(false); });
  it("tops up to the 0.01 SOL reserve", () => { expect(refillLamports(0n)).toBe(10_000_000n); expect(refillLamports(1_000_000n)).toBe(9_000_000n); expect(refillLamports(5_000_000n)).toBe(0n); });
  it("charges market + 10% + 0.25 USDC", () => { expect(refillCharge(4_000_000n)).toBe(4_650_000n); expect(refillCharge(8_000_000n)).toBe(9_050_000n); expect(refillCharge(10_000_000n)).toBe(11_250_000n); });
  it("the treasury earns at least 0.25 USDC on the smallest refill", () => { expect(refillCharge(1_000n)).toBe(251_100n); });
  it("tops a regular-vault deposit up to 0.02 SOL", () => { expect(refillLamports(2_500_000n, "deposit")).toBe(17_500_000n); expect(refillLamports(20_000_000n, "deposit")).toBe(0n); });
  it("treasury sponsors only while keeping its 0.003 SOL floor", () => { expect(treasuryCanRefill(13_000_000n, 10_000_000n, 3_000_000n)).toBe(true); expect(treasuryCanRefill(20_000_000n, 38_800_000n, 3_000_000n)).toBe(false); });
});

describe("first-time activation", () => {
  it("charges no fixed activation fee on the first vault or any later one", () => { expect(activationFee("new")).toBe(0n); expect(activationFee("reopen")).toBe(0n); });
  it("a $20 first deposit with a $4 reserve costs $24.65 in total", () => expect(20_000_000n + refillCharge(4_000_000n)).toBe(24_650_000n));
  it("delivers 0.065 SOL from an empty wallet", () => expect(refillLamports(0n, "vault")).toBe(65_000_000n));
  it("asks for the missing dollars below $20", () => {
    expect(activationShortfallMicro(12_000_000n)).toBe(8_000_000n);
    expect(activationShortfallMicro(20_000_000n)).toBe(0n);
  });
});


describe("Doble o Nada activation need", () => {
  it("asks for the bet plus $10 when the account still has to be activated", async () => {
    const { playActivationNeedMicro } = await import("@/lib/gas-refill");
    expect(playActivationNeedMicro(10_000_000n)).toBe(20_000_000n);
  });
});

describe("activation kind", () => {
  const GTA6 = "99bL7ZdcQxcrkdJDKGoGpAhqZUMYEHzhMvtNadiZJpE8", TRUMP = "3C5YE97HADPDxZehYq9Cis8AXr9aNyrUsczKzE1nDbW9";
  it("first vault ever is recognized as new", () => expect(activationKind(false, [], GTA6)).toBe("new"));
  it("a vault opened before, closed and reopened pays no activation", () => expect(activationKind(false, [GTA6], GTA6)).toBe("reopen"));
  it("reopening still free while another vault is open", () => expect(activationKind(true, [GTA6, TRUMP], GTA6)).toBe("reopen"));
  it("a new vault for an account that already had one pays no activation", () => expect(activationKind(false, [TRUMP], GTA6)).toBe("reopen"));
  it("a new vault while another is open pays no activation", () => expect(activationKind(true, [], GTA6)).toBe("reopen"));
});

describe("activation outside opening a vault", () => {
  const GTA6 = "99bL7ZdcQxcrkdJDKGoGpAhqZUMYEHzhMvtNadiZJpE8";
  it("a play or Billetera refill by an account that had a vault pays no activation", () => expect(activationKindFor(false, [GTA6])).toBe("reopen"));
  it("a brand-new account is recognized as new", () => expect(activationKindFor(false, [])).toBe("new"));
});

describe("activation when moving between vaults", () => {
  const GTA6 = "99bL7ZdcQxcrkdJDKGoGpAhqZUMYEHzhMvtNadiZJpE8", TRUMP = "3C5YE97HADPDxZehYq9Cis8AXr9aNyrUsczKzE1nDbW9";
  it("moving 100% into a vault never opened before pays no activation", () => expect(activationKindFor(false, [TRUMP], GTA6, true)).toBe("reopen"));
  it("without a move, an additional vault is free too", () => expect(activationKindFor(false, [TRUMP], GTA6, false)).toBe("reopen"));
});

describe("vault history proves a vault was opened", () => {
  const G = "99bL7ZdcQxcrkdJDKGoGpAhqZUMYEHzhMvtNadiZJpE8";
  it("a vault with only harvests in history counts as opened before (no $2)", () => expect(activationKind(false, usedPools([{ kind: "harvest", pool: G }]), G)).toBe("reopen"));
  it("withdraw and close also count", () => expect(usedPools([{ kind: "withdraw", pool: "a" }, { kind: "close", pool: "b" }]).sort()).toEqual(["a", "b"]));
  it("records without a pool are ignored", () => expect(usedPools([{ kind: "deposit" }])).toEqual([]));
});

describe("refill preparation failures", () => {
  it("mentions dollars only when the exchange simulation failed", async () => {
    const { refillFailureMessage } = await import("@/lib/gas-refill");
    expect(refillFailureMessage(new Error("simulation failed"))).toContain("suficientes dólares");
    for (const error of [new Error("quote"), new Error("429 Too Many Requests"), new Error("La consulta de Solana no está disponible"), "unknown"]) {
      const message = refillFailureMessage(error);
      expect(message).toBe("No se pudo preparar la recarga. Inténtalo de nuevo.");
      expect(/suficientes|saldo/i.test(message)).toBe(false);
    }
  });
});

describe("play-only reserve", () => {
  it.each([[0n, 10_000_000n], [5_000_000n, 5_000_000n], [9_999_999n, 1n], [10_000_000n, 0n], [65_000_000n, 0n]])("only tops up to 0.01 SOL from %s", (balance, missing) => {
    expect(playRefillLamports(balance)).toBe(missing);
  });
});
