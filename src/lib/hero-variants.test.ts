import { describe, it, expect } from "vitest";
import { pickHeroVariant, HERO_VARIANTS, HERO_WEIGHTS, HERO_SLUGS, legacyHeroRedirect } from "./hero-variants";
const idx = (t?: string) => HERO_VARIANTS.findIndex((v) => v.theme === t);
const share = (i: number) => HERO_WEIGHTS[i] ?? 0;
describe("pickHeroVariant", () => {
  it("each version has its own address", () => { expect(HERO_SLUGS.length).toBe(HERO_VARIANTS.length); expect(HERO_SLUGS[idx("calm")]).toBe("sin-ansiedad"); expect(HERO_SLUGS[idx("bitcoin")]).toBe("bitcoin"); expect(HERO_SLUGS[idx("gta6")]).toBe("gta6"); expect(HERO_SLUGS[idx("smart")]).toBe("bovedas-inteligentes"); });
  it("old ?v= links move to the new address and keep ?ref=", () => { expect(legacyHeroRedirect("?v=1&ref=AB")).toBe("/gta6?ref=AB"); expect(legacyHeroRedirect("?v=4")).toBe("/sin-ansiedad"); expect(legacyHeroRedirect("?v=99")).toBe("/"); expect(legacyHeroRedirect("?ref=AB")).toBeNull(); });
  it("uses only the dollar-interest homepage", () => {
    HERO_VARIANTS.forEach((_, i) => expect(share(i)).toBe(i === idx("bold") ? 1 : 0));
    expect(HERO_WEIGHTS.reduce((a, b) => a + b, 0)).toBe(1);
  });
  it("ignores previous homepage choices without removing their addresses", () => {
    expect(HERO_SLUGS[idx("bitcoin")]).toBe("bitcoin");
    expect(HERO_SLUGS[idx("trump")]).toBe("trump");
    expect(HERO_SLUGS[idx("gta6")]).toBe("gta6");
    HERO_VARIANTS.forEach((_, i) => expect(pickHeroVariant(null, String(i), 0.6)).toBe(idx("bold")));
  });
  it("forced campaign links still work", () => expect(pickHeroVariant("4", "1", 0)).toBe(4));
  it("always selects the same homepage for new visitors", () => {
    for (const random of [0, 0.3, 0.6, 0.9, 1]) expect(pickHeroVariant(null, null, random)).toBe(idx("bold"));
  });
  it("ignores invalid values", () => expect(pickHeroVariant("99", "x", 0.6)).toBe(idx("bold")));
});
