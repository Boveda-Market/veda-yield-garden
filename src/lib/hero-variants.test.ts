import { describe, expect, it } from "vitest";
import {
  engageHomeRotation,
  HERO_SLUGS,
  HERO_VARIANTS,
  HERO_WEIGHTS,
  HOME_ROTATION_MS,
  ROTATING_HOME_SLUGS,
  heroIndex,
  legacyHeroRedirect,
  parseHomeRotation,
  resolveHomeRotation,
} from "./hero-variants";

const idx = (theme?: string) => HERO_VARIANTS.findIndex((variant) => variant.theme === theme);
const saved = (slug: (typeof ROTATING_HOME_SLUGS)[number], assignedAt: number, engaged = false) => JSON.stringify({ slug, assignedAt, engaged, source: "rotation" });

describe("homepage rotation", () => {
  it("gives each approved version its own address", () => {
    expect(HERO_SLUGS.length).toBe(HERO_VARIANTS.length);
    expect(HERO_SLUGS[idx("reserve")]).toBe("reserva-bitcoin");
    expect(HERO_SLUGS[idx("private")]).toBe("reserva-privada");
    expect(HERO_SLUGS[idx("accessible")]).toBe("reserva-accesible");
  });

  it("keeps old campaign redirects and referral parameters", () => {
    expect(legacyHeroRedirect("?v=1&ref=AB")).toBe("/gta6?ref=AB");
    expect(legacyHeroRedirect("?v=4")).toBe("/sin-ansiedad");
    expect(legacyHeroRedirect("?v=99")).toBe("/");
    expect(legacyHeroRedirect("?ref=AB")).toBeNull();
  });

  it("assigns 25% of new visits to each of exactly four versions", () => {
    expect(ROTATING_HOME_SLUGS).toHaveLength(4);
    expect(HERO_WEIGHTS.reduce((a, b) => a + b, 0)).toBe(1);
    for (const slug of ROTATING_HOME_SLUGS) expect(HERO_WEIGHTS[heroIndex(slug)]).toBe(0.25);
    expect(resolveHomeRotation(null, 1_000, 0).slug).toBe("reserva-bitcoin");
    expect(resolveHomeRotation(null, 1_000, 0.25).slug).toBe("reserva-privada");
    expect(resolveHomeRotation(null, 1_000, 0.5).slug).toBe("reserva-accesible");
    expect(resolveHomeRotation(null, 1_000, 0.75).slug).toBe("gana-dinero");
  });

  it("keeps the same version and assignment time on reloads within 30 minutes", () => {
    const raw = saved("reserva-privada", 10_000);
    expect(resolveHomeRotation(raw, 10_000 + HOME_ROTATION_MS - 1, 0)).toEqual(parseHomeRotation(raw));
  });

  it("rotates after 30 minutes without repeating the version just seen", () => {
    const raw = saved("reserva-bitcoin", 10_000);
    for (const rand of [0, 0.3, 0.6, 0.99, 1]) {
      const next = resolveHomeRotation(raw, 10_000 + HOME_ROTATION_MS, rand);
      expect(next.slug).not.toBe("reserva-bitcoin");
      expect(next.assignedAt).toBe(10_000 + HOME_ROTATION_MS);
      expect(next.engaged).toBe(false);
    }
  });

  it("keeps an engaged version permanently, even after the rotation window", () => {
    const engaged = engageHomeRotation(saved("reserva-accesible", 10_000), "reserva-accesible", 20_000, "rotation");
    expect(engaged.engaged).toBe(true);
    expect(resolveHomeRotation(JSON.stringify(engaged), 10_000 + HOME_ROTATION_MS * 100, 0)).toEqual(engaged);
  });

  it("pins a version chosen from a dedicated campaign address", () => {
    const engaged = engageHomeRotation(null, "reserva-privada", 50_000, "direct");
    expect(engaged).toEqual({ slug: "reserva-privada", assignedAt: 50_000, engaged: true, source: "direct" });
  });

  it("rejects invalid or obsolete stored values instead of showing another campaign", () => {
    expect(parseHomeRotation("3")).toBeNull();
    expect(parseHomeRotation("not-json")).toBeNull();
    expect(parseHomeRotation(JSON.stringify({ slug: "bitcoin", assignedAt: 1, engaged: false, source: "rotation" }))).toBeNull();
    expect(ROTATING_HOME_SLUGS).toContain(resolveHomeRotation("3", 1_000, 0.5).slug);
  });
});
