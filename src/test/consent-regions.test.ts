import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  vi.stubGlobal("consentAskEverywhere", false);
  Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
});
afterEach(() => { vi.unstubAllGlobals(); });

function region(country: string) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(`h=${location.hostname}\nloc=${country}\n`)));
}

describe("regional analytics consent", () => {
  it.each(["PR", "US"])("allows analytics by default in %s without a banner", async (country) => {
    region(country);
    const { canTrack, needsAnswer } = await import("@/lib/consent");
    expect(await canTrack("analytics")).toBe(true);
    expect(await needsAnswer(["analytics"])).toBe(false);
  });
  it.each(["ES", "FR", "DE", "GB"])("requires a banner and acceptance in %s", async (country) => {
    region(country);
    const { canTrack, needsAnswer, saveChoices } = await import("@/lib/consent");
    expect(await canTrack("analytics")).toBe(false);
    expect(await needsAnswer(["analytics"])).toBe(true);
    saveChoices({ analytics: "granted" });
    expect(await canTrack("analytics")).toBe(true);
  });
  it("respects rejection in Puerto Rico", async () => {
    region("PR");
    const { canTrack, saveChoices } = await import("@/lib/consent");
    saveChoices({ analytics: "denied" });
    expect(await canTrack("analytics")).toBe(false);
  });
  it("respects the browser privacy signal in the US", async () => {
    region("US");
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    const { canTrack } = await import("@/lib/consent");
    expect(await canTrack("analytics")).toBe(false);
  });
  it("requires consent if the region cannot be verified", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Unavailable")));
    const { canTrack, needsAnswer } = await import("@/lib/consent");
    expect(await canTrack("analytics")).toBe(false);
    expect(await needsAnswer(["analytics"])).toBe(true);
  });
});