import { describe, expect, it } from "vitest";
import { signerKeys } from "@/lib/pilot-deposit";

describe("transaction status ownership", () => {
  it("counts the co-signing wallet when the treasury pays the network cost", () => {
    // Reserve refill: treasury is fee payer, the person's wallet is the second signer.
    expect(signerKeys(["treasury", "person", "tokenAccount", "program"], 2)).toEqual(["treasury", "person"]);
  });
  it("never counts accounts that did not sign", () => {
    expect(signerKeys(["person", "tokenAccount", "program"], 1)).toEqual(["person"]);
    expect(signerKeys(["person"], 0)).toEqual([]);
  });
});
