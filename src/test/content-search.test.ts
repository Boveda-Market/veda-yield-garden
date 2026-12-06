import { describe, expect, it } from "vitest";
import { normalizeSearch, searchContent } from "@/lib/content-search";
import { POSTS } from "@/components/blog-layout";
import { GUIDES } from "@/components/guide-layout";

describe("blog and guide search", () => {
  it("ignores accents and letter case", () => {
    const results = searchContent(POSTS, "DOLARES", "es");
    expect(results.some((post) => post.to === "/blog/ahorrar-en-bitcoin-o-dolares-digitales")).toBe(true);
    expect(normalizeSearch("  Dólares  ")).toBe("dolares");
  });

  it("requires every word and searches descriptions as well as titles", () => {
    const results = searchContent(POSTS, "bitcoin comisiones", "es");
    expect(results.some((post) => post.to === "/blog/retirar-bitcoin-a-cash-app")).toBe(true);
    expect(searchContent(POSTS, "bitcoin palabraquenoexiste", "es")).toEqual([]);
  });

  it("finds practical cross-links by service", () => {
    const results = searchContent(GUIDES, "cash app", "es");
    expect(results.some((guide) => guide.to === "/guias/retirar-cash-app-bitcoin")).toBe(true);
    expect(results.some((guide) => guide.to === "/guias/bitcoin-cash-app-boveda")).toBe(true);
  });

  it("uses the active language and returns everything for a blank search", () => {
    expect(searchContent(POSTS, "impermanent loss", "en").some((post) => post.to === "/blog/seguridad-defi-perdida-impermanente-llaves")).toBe(true);
    expect(searchContent(POSTS, "impermanent loss", "es")).toEqual([]);
    expect(searchContent(GUIDES, "   ", "en")).toHaveLength(GUIDES.length);
  });
});
