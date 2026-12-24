import { describe, expect, it } from "vitest";
import { homeSeoHead, HOME_FAQS, HOME_STEPS } from "./home-seo";
import { translate } from "./i18n";

describe("homepage SEO", () => {
  for (const lang of ["es", "en"] as const) {
    it(`uses the main ${lang} canonical and both language alternates`, () => {
      const head = homeSeoHead(lang);
      expect(head.links.find((link) => link.rel === "canonical")?.href).toBe(`https://bovedamarket.app${lang === "en" ? "/en" : "/"}`);
      expect(head.links.filter((link) => link.rel === "alternate")).toHaveLength(3);
    });
    it(`keeps ${lang} structured questions and instructions identical to visible content`, () => {
      const script = homeSeoHead(lang).scripts[0]!;
      const graph = JSON.parse(script.children)["@graph"];
      const faq = graph.find((item: Record<string, unknown>) => item["@type"] === "FAQPage");
      expect(faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text])).toEqual(HOME_FAQS.map(({ q, a }) => [translate(lang, q), translate(lang, a)]));
      const how = graph.find((item: Record<string, unknown>) => item["@type"] === "HowTo");
      expect(how.step.map((item: { name: string; text: string }) => [item.name, item.text])).toEqual(HOME_STEPS.map(([name, text]) => [translate(lang, name), translate(lang, text)]));
      expect(graph.some((item: Record<string, unknown>) => item["@type"] === "Organization")).toBe(true);
    });
  }
});