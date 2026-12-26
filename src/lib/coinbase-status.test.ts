import { afterEach, describe, expect, it, vi } from "vitest";
import { hasCoinbaseFundingDelay, readCoinbaseFundingDelay } from "./coinbase-status";
const feed = (name: string, status = "investigating") => ({ incidents: [{ name, status }] });
afterEach(() => vi.unstubAllGlobals());
describe("relevant official Coinbase incidents", () => {
  it("detects delayed Solana sends/receives even when buys are unaffected", () => {
    expect(hasCoinbaseFundingDelay(feed("Delayed Sends and Receives - Solana Network"))).toBe(true);
  });
  it("detects an identified global purchase incident", () => {
    expect(hasCoinbaseFundingDelay(feed("Delayed Cryptocurrency Purchases", "identified"))).toBe(true);
  });
  it("ignores other chains and unrelated service incidents", () => {
    for (const name of ["Disabled Sends/Receives - SEIEVM Network", "Delayed USDC Sends - Base Network", "Delayed buys on Ethereum", "Login issues", "Solana staking rewards delayed"]) expect(hasCoinbaseFundingDelay(feed(name))).toBe(false);
  });
  it("removes the warning after resolution or an empty feed", () => {
    expect(hasCoinbaseFundingDelay(feed("Delayed Sends and Receives - Solana Network", "resolved"))).toBe(false);
    expect(hasCoinbaseFundingDelay({ incidents: [] })).toBe(false);
  });
  it("ignores malformed payloads", () => {
    for (const value of [null, {}, { incidents: "error" }, { incidents: [null, {}, { name: 3, status: "investigating" }] }]) expect(hasCoinbaseFundingDelay(value)).toBe(false);
  });
  it("shows no warning when the status request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await readCoinbaseFundingDelay()).toBe(false);
  });
  it("reads only public status without credentials or referrer", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => feed("Delayed Sends and Receives - Solana Network") });
    vi.stubGlobal("fetch", fetcher);
    expect(await readCoinbaseFundingDelay()).toBe(true);
    expect(fetcher).toHaveBeenCalledWith("https://status.coinbase.com/api/v2/incidents/unresolved.json", expect.objectContaining({ credentials: "omit", referrerPolicy: "no-referrer" }));
  });
});
