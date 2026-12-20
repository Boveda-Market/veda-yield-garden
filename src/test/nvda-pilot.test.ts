import { describe, expect, it, vi } from "vitest";

// Stand-in for the private gift records: answers only the filters the access rule sends.
const giftRows = vi.hoisted(() => ({ value: [] as { claimed_wallet: string; vault_id: string; status: string }[], fail: false }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => {
    const filters: Record<string, string> = {};
    const query = {
      select: () => query,
      eq: (column: string, value: string) => { filters[column] = value; return query; },
      limit: async () => giftRows.fail ? { data: null, error: { message: "down" } } : { data: giftRows.value.filter((row) => Object.entries(filters).every(([k, v]) => (row as Record<string, string>)[k] === v)), error: null },
    };
    return query;
  } },
}));
import { ExtensionType } from "@solana/spl-token";
import { CHAIN_POOLS, OPERATOR_PILOT_POOLS, isDlmmVault, isOperableVault, isPilotVault } from "@/lib/solana-data";
import { OPERATOR_PILOT_VAULTS, VAULTS, VAULT_DISPLAY_ORDER, findVault, pilotVaultVisible } from "@/lib/vaults";
import { DEPOSIT_VAULTS, PILOT_VAULTS } from "@/lib/pilot-deposit";
import { vaultGiftQuoteInput } from "@/lib/vault-gifts";
import { readFileSync } from "node:fs";
import { PublicKey } from "@solana/web3.js";
import { PILOT_TOKEN_2022_EXTENSIONS, pilotMintSafe, pilotMintState, token2022ExtensionsSafe } from "@/lib/dlmm.server";
import { isOperatorWallet, openPilotVaults, pilotVaultAccess } from "@/lib/trade-guard.server";
import { canSendGiftVault, giftOpensVault, giftVaultsFor } from "@/lib/gift-vaults";
import { agentOpenApi } from "@/lib/agent-openapi";
import { OPERATOR_PRIVY_IDS, isPilotOperatorSession } from "@/lib/operators";
import { FEE_WALLET } from "@/lib/fees";

const live = { types: [ExtensionType.MetadataPointer, ExtensionType.PermanentDelegate, ExtensionType.DefaultAccountState, ExtensionType.ScaledUiAmountConfig, ExtensionType.PausableConfig, ExtensionType.ConfidentialTransferMint, ExtensionType.TransferHook, ExtensionType.TokenMetadata], hookProgram: null, paused: false, defaultState: 1 };

describe("Bóveda NVIDIA: operator and gift-only pilot", () => {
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
  it("is absent from the agents API and hidden from the treasury session", () => {
    const w = "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin";
    expect(JSON.stringify(agentOpenApi)).toContain('"btc"');
    expect(JSON.stringify(agentOpenApi)).not.toContain('"nvda"');
    expect(isPilotOperatorSession({ userId: OPERATOR_PRIVY_IDS[0]!, walletAddress: w })).toBe(true);
    expect(isPilotOperatorSession({ userId: OPERATOR_PRIVY_IDS[0]!, walletAddress: FEE_WALLET })).toBe(false);
    expect(isPilotOperatorSession({ userId: "did:privy:someone", walletAddress: w })).toBe(false);
  });
  it("can be sent as a gift only by an operator account", () => {
    expect(vaultGiftQuoteInput.safeParse({ vault: "nvda", amount: "25" }).success).toBe(true);
    expect(canSendGiftVault("nvda", true)).toBe(true);
    expect(canSendGiftVault("nvda", false)).toBe(false);
    expect(canSendGiftVault("btc", false) && canSendGiftVault("trump", false)).toBe(true);
    expect(giftVaultsFor(false)).toEqual(["btc", "trump"]);
    expect(giftVaultsFor(true)).toEqual(["btc", "trump", "nvda"]);
  });
  it("opens for a recipient only once the gift arrival is confirmed", () => {
    expect(giftOpensVault("claimed")).toBe(true);
    for (const status of ["awaiting_funding", "funding", "pending", "claiming", "cancelling", "cancelled", "review"]) expect(giftOpensVault(status)).toBe(false);
  });
  it("shows in the Bóvedas list of a recipient before any deposit, and of nobody else", async () => {
    const saved = process.env["PRIVY_APP_SECRET"];
    delete process.env["PRIVY_APP_SECRET"];
    try {
      const friend = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU", stranger = "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T";
      giftRows.value = [{ claimed_wallet: friend, vault_id: "nvda", status: "pending" }];
      expect(await openPilotVaults(friend)).toEqual([]);
      giftRows.value = [{ claimed_wallet: friend, vault_id: "nvda", status: "claimed" }];
      expect(await openPilotVaults(friend)).toEqual(["nvda"]);
      expect(await openPilotVaults(stranger)).toEqual([]);
      expect(await openPilotVaults(FEE_WALLET)).toEqual([]);
    } finally { giftRows.value = []; if (saved !== undefined) process.env["PRIVY_APP_SECRET"] = saved; }
    // Received but not yet activated: the vault is listed so the gift can still be opened later.
    expect(pilotVaultVisible("nvda", false, { positions: [], pilotVaults: ["nvda"] })).toBe(true);
    expect(pilotVaultVisible("nvda", false, { positions: [{ vaultId: "nvda" }] })).toBe(true);
    expect(pilotVaultVisible("nvda", true, null)).toBe(true);
    expect(pilotVaultVisible("nvda", false, { positions: [{ vaultId: "btc" }] })).toBe(false);
    expect(pilotVaultVisible("nvda", false, null)).toBe(false);
  });
  it("opens for a non-operator wallet only with its own confirmed gift of that vault", async () => {
    const saved = process.env["PRIVY_APP_SECRET"];
    delete process.env["PRIVY_APP_SECRET"];
    try {
      const friend = "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin", stranger = "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T";
      giftRows.value = [];
      expect(await pilotVaultAccess(friend, "nvda")).toBe(false);
      giftRows.value = [{ claimed_wallet: friend, vault_id: "nvda", status: "claimed" }, { claimed_wallet: stranger, vault_id: "btc", status: "claimed" }];
      expect(await pilotVaultAccess(friend, "nvda")).toBe(true);
      expect(await pilotVaultAccess(stranger, "nvda")).toBe(false);
      giftRows.fail = true;
      expect(await pilotVaultAccess(stranger, "nvda")).toBe(false);
      expect(await pilotVaultAccess(FEE_WALLET, "nvda")).toBe(false);
    } finally { giftRows.fail = false; giftRows.value = []; if (saved !== undefined) process.env["PRIVY_APP_SECRET"] = saved; }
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
  // The token's extension list as stored on-chain: [type u16][length u16][data] repeated.
  const tlv = (entries: [ExtensionType, Buffer][]) => Buffer.concat(entries.map(([type, data]) => { const head = Buffer.alloc(4); head.writeUInt16LE(type, 0); head.writeUInt16LE(data.length, 2); return Buffer.concat([head, data]); }));
  const authority = new PublicKey("9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin").toBuffer();
  const state = (hook: Buffer, paused: number, account: number) => pilotMintState({ tlvData: tlv([[ExtensionType.TransferHook, hook], [ExtensionType.PausableConfig, Buffer.concat([authority, Buffer.from([paused])])], [ExtensionType.DefaultAccountState, Buffer.from([account])]]) });
  it("reads the live token state: no hook installed, not paused, new accounts usable", () => {
    const s = state(Buffer.concat([authority, Buffer.alloc(32)]), 0, 1);
    expect(s).toMatchObject({ hookProgram: null, paused: false, defaultState: 1 });
    expect(pilotMintSafe(s)).toBe(true);
  });
  it("blocks the pilot when the issuer pauses, installs a hook or freezes new accounts", () => {
    expect(pilotMintSafe(state(Buffer.concat([authority, Buffer.alloc(32)]), 1, 1))).toBe(false);
    expect(pilotMintSafe(state(Buffer.concat([authority, authority]), 0, 1))).toBe(false);
    expect(pilotMintSafe(state(Buffer.concat([authority, Buffer.alloc(32)]), 0, 2))).toBe(false);
    expect(pilotMintSafe(state(Buffer.alloc(10), 0, 1))).toBe(false);
  });
  it("never imports the token library readers that crash vault reads on the published app", () => {
    const source = readFileSync("src/lib/dlmm.server.ts", "utf8").split("\n").filter((l) => l.startsWith("import ")).join("\n");
    for (const name of ["getTransferHook", "getPausableConfig", "getDefaultAccountState"]) expect(source).not.toContain(name);
  });
});
