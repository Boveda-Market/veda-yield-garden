import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { POSTS, postHead } from "@/components/blog-layout";
import { heroCover } from "@/components/blog-hero";
import { Page } from "@/content/blog/minar-bitcoin-en-casa-vs-boveda";

let english = false;
vi.mock("@tanstack/react-router", () => ({ Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a> }));
vi.mock("@/components/blog-layout", async (original) => ({
  ...await original<typeof import("@/components/blog-layout")>(),
  PostLayout: ({ es, enBody }: { es: React.ReactNode; enBody: React.ReactNode }) => <article>{english ? enBody : es}</article>,
}));
afterEach(cleanup);
const path = "/blog/minar-bitcoin-en-casa-vs-boveda";
describe("artículo bilingüe de minería y liquidez", () => {
  for (const en of [false, true]) {
    it(`conserva distinciones y enlaces reales en ${en ? "EN" : "ES"}`, () => {
      english = en;
      render(<Page />);
      expect(screen.getByText(en ? /Bóveda Market does not mine Bitcoin/ : /Bóveda Market no mina Bitcoin/)).toBeTruthy();
      expect(screen.getByRole("heading", { name: en ? "cbBTC: represented Bitcoin, not native Bitcoin" : "cbBTC: Bitcoin representado, no Bitcoin nativo" })).toBeTruthy();
      expect(screen.getByRole("heading", { name: en ? "The other trap: “mining without machines” and pig butchering" : "La otra trampa: «minar sin máquinas» y el pig butchering" })).toBeTruthy();
      expect(screen.getByText(en ? /a different risk, not necessarily a smaller one/ : /un riesgo diferente, no necesariamente menor/)).toBeTruthy();
      for (const link of screen.getAllByRole("link")) {
        const href = link.getAttribute("href") ?? "";
        if (!href.startsWith("/")) continue;
        expect(href.startsWith("/en/"), href).toBe(en);
        expect(existsSync(`src/routes${href}.tsx`), `missing route ${href}`).toBe(true);
      }
    });
  }
  it("registra las dos rutas, la portada y metadatos localizados", () => {
    const post = POSTS.find((entry) => entry.to === path);
    expect(post?.toEn).toBe("/en/blog/home-bitcoin-mining-vs-vault");
    expect(heroCover(path)?.capEs).toContain("no mina Bitcoin");
    for (const lang of ["es", "en"] as const) {
      const head = postHead(lang, path);
      const image = head.meta.find((entry) => "property" in entry && entry.property === "og:image");
      expect(image && "content" in image ? image.content : "").toMatch(/^https:\/\//);
      const route = lang === "es" ? path : post?.toEn;
      expect(readFileSync(`src/routes${route}.tsx`, "utf8")).toContain('sitemap: true');
    }
  });
});
