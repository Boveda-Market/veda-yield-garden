import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { POSTS, postHead } from "@/components/blog-layout";
import { heroCover } from "@/components/blog-hero";
import { Page } from "@/content/blog/meteora-directo-vs-boveda";

let english = false;
vi.mock("@tanstack/react-router", () => ({ Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a> }));
vi.mock("@/components/blog-layout", async (original) => ({
  ...await original<typeof import("@/components/blog-layout")>(),
  PostLayout: ({ es, enBody }: { es: React.ReactNode; enBody: React.ReactNode }) => <article>{english ? enBody : es}</article>,
}));
afterEach(cleanup);
const path = "/blog/meteora-directo-vs-boveda";
describe("artículo bilingüe de Meteora directo y Bóveda", () => {
  for (const en of [false, true]) {
    it(`conserva distinciones y enlaces reales en ${en ? "EN" : "ES"}`, () => {
      english = en;
      render(<Page />);
      expect(screen.getByRole("heading", { name: en ? "First: creating a pool is not the same as opening a position" : "Primero: abrir un pool no es lo mismo que abrir una posición" })).toBeTruthy();
      expect(screen.getByText(en ? /digital dollars \(stablecoins\)/ : /dólares digitales \(stablecoins\)/)).toBeTruthy();
      expect(screen.getByText(en ? /at least five minutes/ : /al menos cinco minutos/)).toBeTruthy();
      expect(screen.getByText(en ? /does not promise an immediate response/ : /no promete respuesta inmediata/)).toBeTruthy();
      expect(screen.getByText(en ? /they are not a universal guarantee/ : /no son una garantía universal/)).toBeTruthy();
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
    expect(post?.toEn).toBe("/en/blog/meteora-direct-vs-boveda");
    expect(heroCover(path)?.capEs).toContain("no garantiza ganancias");
    for (const lang of ["es", "en"] as const) {
      const head = postHead(lang, path);
      const image = head.meta.find((entry) => "property" in entry && entry.property === "og:image");
      expect(image && "content" in image ? image.content : "").toMatch(/^https:\/\//);
      const route = lang === "es" ? path : post?.toEn;
      expect(readFileSync(`src/routes${route}.tsx`, "utf8")).toContain('sitemap: true');
    }
  });
});
