import { describe, expect, it } from "vitest";
import { agentDepositInput, createAgentLimiter } from "@/lib/agent-access";

const wallet = "So11111111111111111111111111111111111111112";
describe("agent composition boundaries", () => {
  it("accepts only supported deposits and the existing automatic slippage", () => {
    expect(agentDepositInput.safeParse({ wallet, vaultId: "btc", amount: "20" }).success).toBe(true);
    for (const extra of [{ slippage: 99 }, { destination: wallet }, { privateKey: "never" }, { migrate: true }, { programId: wallet }]) {
      expect(agentDepositInput.safeParse({ wallet, vaultId: "btc", amount: "20", ...extra }).success).toBe(false);
    }
    expect(agentDepositInput.safeParse({ wallet, vaultId: "unknown", amount: "20" }).success).toBe(false);
  });
  it("keeps deposits within the shared 0.50–5000 dollar bounds", () => {
    expect(agentDepositInput.safeParse({ wallet, vaultId: "btc", amount: "0.49" }).success).toBe(false);
    expect(agentDepositInput.safeParse({ wallet, vaultId: "btc", amount: "5000.01" }).success).toBe(false);
    expect(agentDepositInput.safeParse({ wallet, vaultId: "btc", amount: "0.50" }).success).toBe(true);
  });
  it("limits composition to four calls per minute and prevents concurrent work", () => {
    const acquire = createAgentLimiter();
    const first = acquire("owner", 1000);
    expect(first).not.toBeNull();
    expect(acquire("owner", 1001)).toBeNull();
    first?.();
    for (let i = 0; i < 3; i++) { const release = acquire("owner", 1002 + i); expect(release).not.toBeNull(); release?.(); }
    expect(acquire("owner", 2000)).toBeNull();
    const next = acquire("owner", 61000); expect(next).not.toBeNull(); next?.();
  });
});