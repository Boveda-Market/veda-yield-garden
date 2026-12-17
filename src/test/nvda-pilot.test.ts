import { describe, expect, it } from "vitest";
import { ExtensionType } from "@solana/spl-token";
import { CHAIN_POOLS, OPERATOR_PILOT_POOLS, isDlmmVault, isOperableVault, isPilotVault } from "@/lib/solana-data";
import { OPERATOR_PILOT_VAULTS, VAULTS, VAULT_DISPLAY_ORDER, findVault } from "@/lib/vaults";
import { DEPOSIT_VAULTS, PILOT_VAULTS } from "@/lib/pilot-deposit";
import { vaultGiftQuoteInput } from "@/lib/vault-gifts";
import { PILOT_TOKEN_2022_EXTENSIONS, pilotMintSafe, token2022ExtensionsSafe } from "@/lib/dlmm.server";
import { isOperatorWallet } from "@/lib/trade-guard.server";
import { agentDepositInput } from "@/lib/agent-access";
import { OPERATOR_PRIVY_IDS, isPilotOperatorSession } from "@/lib/operators";
import { FEE_WALLET } from "@/lib/fees";

const live = { types: [ExtensionType.MetadataPointer, ExtensionType.PermanentDelegate, ExtensionType.DefaultAccountState, ExtensionType.ScaledUiAmountConfig, ExtensionType.PausableConfig, ExtensionType.ConfidentialTransferMint, ExtensionType.TransferHook, ExtensionType.TokenMetadata], hookProgram: null, paused: false, defaultState: 1 };

describe("Bóveda NVIDIA: operator-only pilot", () => {
  it("stays out of every public list", () => {
    expect(VAULTS.some((v) => v.id === "nvda")).toBe(false);
    expect(CHAIN_POOLS.some((p) => (p.id as string) === "nvda")).toBe(false);
    expect((PILOT_VAULTS as readonly string[]).includes("nvda")).toBe(false);
    expect(VAULT_DISPLAY_ORDER).not.toContain("nvda");
  });
  it("is operable only as a pilot, with matching pool on both registries", () => {
    expect(isPilotVault("nvda") && isDlmmVault("nvda") && isOperableVault("nvda")).toBe(true);
    expect(isPilotVault("btc")).toBe(false);
    expect((DEPOSIT_VAULTS as readonly string[]).includes("nvda")).toBe(true);
    expect(findVault("nvda")?.pool).toBe(OPERATOR_PILOT_POOLS[0].pool);
    expect(OPERATOR_PILOT_VAULTS.map((v) => v.id)).toEqual(OPERATOR_PILOT_POOLS.map((p) => p.id));
  });
  it("is refused by the agents API and hidden from the treasury session", () => {
    const w = "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin";
    expect(agentDepositInput.safeParse({ wallet: w, vaultId: "btc", amount: "25" }).success).toBe(true);
    expect(agentDepositInput.safeParse({ wallet: w, vaultId: "nvda", amount: "25" }).success).toBe(false);
    expect(isPilotOperatorSession({ userId: OPERATOR_PRIVY_IDS[0]!, walletAddress: w })).toBe(true);
    expect(isPilotOperatorSession({ userId: OPERATOR_PRIVY_IDS[0]!, walletAddress: FEE_WALLET })).toBe(false);
    expect(isPilotOperatorSession({ userId: "did:privy:someone", walletAddress: w })).toBe(false);
  });
  it("cannot be gifted", () => {
    expect(vaultGiftQuoteInput.safeParse({ vault: "btc", amount: "25" }).success).toBe(true);
    expect(vaultGiftQuoteInput.safeParse({ vault: "nvda", amount: "25" }).success).toBe(false);
  });
  it("accepts the token only with its known issuer controls in a usable state", () => {
    expect(pilotMintSafe(live)).toBe(true);
    expect(pilotMintSafe({ ...live, types: [...live.types, ExtensionType.TransferFeeConfig] })).toBe(false);
    expect(pilotMintSafe({ ...live, hookProgram: "Hook111111111111111111111111111111111111111" })).toBe(false);
    expect(pilotMintSafe({ ...live, paused: true })).toBe(false);
    expect(pilotMintSafe({ ...live, defaultState: 2 })).toBe(false);
  });
  it("keeps public vaults on metadata-only tokens", () => {
    expect(PILOT_TOKEN_2022_EXTENSIONS).toContain(ExtensionType.PermanentDelegate);
    expect(token2022ExtensionsSafe([ExtensionType.MetadataPointer, ExtensionType.TokenMetadata])).toBe(true);
    for (const t of [ExtensionType.PermanentDelegate, ExtensionType.TransferHook, ExtensionType.PausableConfig]) expect(token2022ExtensionsSafe([t])).toBe(false);
  });
  it("refuses any wallet when operator accounts cannot be verified", async () => {
    const saved = process.env["PRIVY_APP_SECRET"];
    delete process.env["PRIVY_APP_SECRET"];
    try { expect(await isOperatorWallet("9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin")).toBe(false); }
    finally { if (saved !== undefined) process.env["PRIVY_APP_SECRET"] = saved; }
  });
});
