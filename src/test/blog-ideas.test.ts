import { describe, expect, it } from "vitest";
import { exploreInput, buildQueries, groupByIntent, parseSuggest, seedFor, WEEKLY_SEEDS } from "@/lib/blog-ideas";

describe("blog ideas", () => {
  it("builds question phrases for every intent", () => {
    const q = buildQueries("bitcoin", "es");
    expect(q).toContainEqual({ intent: "dudas", q: "qué es bitcoin" });
    expect(q).toContainEqual({ intent: "comparativas", q: "bitcoin vs" });
  });
  it("reads suggestion JSON and ignores bad shapes", () => {
    expect(parseSuggest(["x", ["a", "", 3, "b"]])).toEqual(["a", "b"]);
    expect(parseSuggest({})).toEqual([]);
  });
  it("drops accent/case duplicates and the bare query", () => {
    const g = groupByIntent([{ intent: "dudas", q: "qué es bitcoin", list: ["qué es bitcoin", "Que es Bitcoin cash", "qué es bitcoin cash"] }]);
    expect(g.dudas).toEqual(["Que es Bitcoin cash"]);
  });
  it("rotates the weekly topic", () => {
    const w = 7 * 86_400_000;
    expect(seedFor(0)).toBe(WEEKLY_SEEDS[0]);
    expect(seedFor(w)).toBe(WEEKLY_SEEDS[1]);
  });
  it("searches Puerto Rico by default and rejects unknown countries", () => {
    const base = { token: "x".repeat(30), seed: "bitcoin", lang: "es", existing: [] };
    expect(exploreInput.parse(base).country).toBe("pr");
    expect(exploreInput.parse({ ...base, country: "mx" }).country).toBe("mx");
    expect(() => exploreInput.parse({ ...base, country: "zz" })).toThrow();
  });
});
