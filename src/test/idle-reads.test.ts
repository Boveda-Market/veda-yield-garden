import { describe, expect, it } from "vitest";
import { firstPlayFundsPollMs, firstPlayReservePollMs, playBalancePolls } from "@/lib/idle-reads";

describe("idle wallet reads", () => {
  it("does not repeat the Doble o Nada balance while the person only looks", () => {
    expect(playBalancePolls({ balanceKnown: true, ticketOpen: false, short: false })).toBe(false);
    expect(playBalancePolls({ balanceKnown: true, ticketOpen: true, short: false })).toBe(false);
  });
  it("keeps reading while the balance is unknown or an open ticket waits for a top-up", () => {
    expect(playBalancePolls({ balanceKnown: false, ticketOpen: false, short: false })).toBe(true);
    expect(playBalancePolls({ balanceKnown: true, ticketOpen: true, short: true })).toBe(true);
  });
  it("checks the first play quickly only after returning from a purchase", () => {
    expect(firstPlayFundsPollMs(false)).toBe(false);
    expect(firstPlayFundsPollMs(true)).toBe(5_000);
    expect(firstPlayReservePollMs(false)).toBe(false);
    expect(firstPlayReservePollMs(true)).toBe(20_000);
  });
});
