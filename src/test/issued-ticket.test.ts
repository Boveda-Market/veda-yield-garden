import { beforeAll, describe, expect, it } from "vitest";
import { newVipCode } from "@/lib/affiliate";

beforeAll(() => { process.env["PRIVY_APP_SECRET"] = "test-secret-value-123"; });

describe("owner-bound tickets", () => {
  it("accept only the user the order was prepared for", async () => {
    const { issueTicket, ticketValid } = await import("@/lib/issued-ticket.server");
    const t = await issueTicket("predict-order", "did:privy:alice", "Order111");
    expect(await ticketValid("predict-order", "did:privy:alice", "Order111", t)).toBe(true);
    expect(await ticketValid("predict-order", "did:privy:bob", "Order111", t)).toBe(false);
    expect(await ticketValid("predict-order", "did:privy:alice", "Order222", t)).toBe(false);
  });
});

describe("VIP codes", () => {
  it("must be 12–16 letters and numbers", () => {
    expect(newVipCode.safeParse("VIP90").success).toBe(false);
    expect(newVipCode.safeParse("ABCDEFGHIJKL").success).toBe(false);
    expect(newVipCode.safeParse("K7Q2M9X4P1R8").success).toBe(true);
  });
});
