import { afterEach, describe, expect, it } from "vitest";
import { sessionWalletAddress, SOLANA_CREATE_ON_LOGIN } from "@/lib/session-wallet";
import { currentPrivyToken, setPrivyTokenGetter } from "@/lib/privy-token";

const OWN = "5WbsuG4T4FrtwYDCB7YWTDxLj47yqAwAJD9o4Rk886nu";

describe("wallet shown right after sign-in", () => {
  it("does not automatically create another wallet for external-wallet accounts", () => {
    expect(SOLANA_CREATE_ON_LOGIN).toBe("users-without-wallets");
  });
  it.each(["phantom", "solflare", "backpack", "jupiter", "okx_wallet", "coinbase_wallet", "wallet_connect"])("keeps the linked %s wallet when an extra embedded wallet exists", (walletClientType) => {
    const external = { type: "wallet", chainType: "solana", walletClientType, address: "ExternalWallet" };
    const own = { type: "wallet", chainType: "solana", walletClientType: "privy", address: OWN };
    expect(sessionWalletAddress([{ address: OWN }, { address: external.address }], true, [own, external])).toBe(external.address);
    expect(sessionWalletAddress([{ address: "UnlinkedWallet" }, { address: OWN }], true, [own, external])).toBeNull();
  });
  it.each(["google_oauth", "email", "passkey"])("preserves the protected wallet for %s accounts with a linked extension", (type) => {
    expect(sessionWalletAddress([{ address: "ExternalWallet" }], true, [
      { type },
      { type: "wallet", chainType: "solana", walletClientType: "phantom", address: "ExternalWallet" },
      { type: "wallet", chainType: "solana", walletClientType: "privy-v2", address: OWN },
    ])).toBe(OWN);
  });
  it("uses the account's own protected wallet while the signer list is still empty", () => {
    expect(sessionWalletAddress([], true, [{ type: "wallet", chainType: "solana", walletClientType: "privy", address: OWN }])).toBe(OWN);
  });
  it("keeps the protected wallet even when an unlinked browser extension connects first", () => {
    expect(sessionWalletAddress([{ address: "Other1111111111111111111111111111111111111" }], true, [{ type: "wallet", chainType: "solana", walletClientType: "privy", address: OWN }])).toBe(OWN);
  });
  it("uses a linked external wallet for wallet sign-in, never an unlinked one", () => {
    const EXT = "Ext11111111111111111111111111111111111111111";
    expect(sessionWalletAddress([{ address: "Other1111111111111111111111111111111111111" }, { address: EXT }], true, [{ type: "wallet", chainType: "solana", walletClientType: "phantom", address: EXT }])).toBe(EXT);
    expect(sessionWalletAddress([{ address: "Other1111111111111111111111111111111111111" }], true, [])).toBeNull();
  });
  it("never shows a wallet when signed out or for an external-only account", () => {
    expect(sessionWalletAddress([], false, [{ type: "wallet", chainType: "solana", walletClientType: "privy", address: OWN }])).toBeNull();
    expect(sessionWalletAddress([], true, [{ type: "wallet", chainType: "solana", walletClientType: "phantom", address: OWN }])).toBeNull();
  });
});

describe("session token right after sign-in", () => {
  afterEach(() => setPrivyTokenGetter(null));
  it("waits for a token that is briefly unavailable instead of sending the read signed out", async () => {
    let calls = 0;
    setPrivyTokenGetter(async () => (++calls < 3 ? null : "token-ready"));
    expect(await currentPrivyToken([1, 1, 1])).toBe("token-ready");
  });
  it("returns at once when signed out", async () => {
    expect(await currentPrivyToken([1000])).toBeNull();
  });
});
