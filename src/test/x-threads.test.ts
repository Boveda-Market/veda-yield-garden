import { describe, expect, it } from "vitest";
import { threadProblems, xLength } from "@/lib/x-threads";

describe("X threads", () => {
  it("counts a link as 23 characters", () => { expect(xLength("hola https://bovedamarket.app/blog/un-articulo-muy-largo-de-verdad")).toBe(5 + 23); });
  it("blocks a post over 280 characters", () => { expect(threadProblems(["a".repeat(281), "fin https://bovedamarket.app/blog/x"])).toContain("El post 1 pasa de 280 caracteres."); });
  it("blocks a link in the first post", () => { expect(threadProblems(["mira https://bovedamarket.app", "fin"]).some((p) => p.startsWith("El primer post"))).toBe(true); });
  it("requires the article link in the last post", () => { expect(threadProblems(["gancho", "cierre"], "https://bovedamarket.app/blog/x")).toContain("El último post debe llevar el enlace al artículo."); });
  it("accepts a valid thread", () => { expect(threadProblems(["gancho", "dato", "Lee más: https://bovedamarket.app/blog/x"], "https://bovedamarket.app/blog/x")).toEqual([]); });
});
