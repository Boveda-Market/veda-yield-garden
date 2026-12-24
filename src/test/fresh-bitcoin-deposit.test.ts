import { beforeEach, describe, expect, it } from "vitest";
import { startFreshBitcoinDeposit } from "@/lib/wallet-journey";
import { peekPendingDeposit, peekResumeDeposit, saveResumeDeposit, saveResumePlay, peekResumePlay } from "@/lib/resume-deposit";
import { strategyJournalKey, type StrategyJournal } from "@/lib/strategy-flow";

const wallet = "93bF1K1dWMJseMuf15WLaNt1diVGACQ9gUFA7szsSbs7";
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
describe("explicit new reserve starts only a display draft", () => {
  it("replaces the old Coinbase amount but retains balances, history and unrelated play", () => {
    localStorage.setItem("unrelated-history", "keep");
    saveResumeDeposit({ vaultId: "btc", amount: "5", baseline: "1000000" });
    saveResumePlay({ market: "btc", window: "5m", side: "up", amount: "2" });
    expect(startFreshBitcoinDeposit(wallet)).toBe(true);
    expect(peekResumeDeposit()).toBeNull();
    expect(peekPendingDeposit()).toMatchObject({ vaultId: "btc", amount: "10" });
    expect(localStorage.getItem("unrelated-history")).toBe("keep");
    expect(peekResumePlay()?.amount).toBe("2");
  });
  it("retains a strategy receipt and its draft instead of hiding a signed deposit", () => {
    const journal: StrategyJournal = { version: 1, wallet, at: 1, charge: "0", steps: [
      { id: "reserve", state: "ready", amount: "0" },
      { id: "btc-center", state: "ready", amount: "0" },
      { id: "btc", state: "pending", amount: "25000000", signature: "2".repeat(88), blockhash: wallet },
      { id: "trump-center", state: "ready", amount: "0" },
      { id: "trump", state: "ready", amount: "25000000" },
    ] };
    const receipt = JSON.stringify(journal);
    localStorage.setItem(strategyJournalKey(wallet), receipt);
    saveResumeDeposit({ vaultId: "btc-trump", amount: "50" });
    expect(startFreshBitcoinDeposit(wallet)).toBe(false);
    expect(localStorage.getItem(strategyJournalKey(wallet))).toBe(receipt);
    expect(peekResumeDeposit()?.amount).toBe("50");
    expect(peekPendingDeposit()).toBeNull();
  });
});