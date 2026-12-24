import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { en } from "@/i18n/en";
import { LanguageProvider, translate } from "@/lib/i18n";
import { HERO_VARIANTS } from "@/lib/hero-variants";
import { BitcoinSections } from "@/components/home-bitcoin";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children?: import("react").ReactNode; to?: string }) => <a href={to}>{children}</a>,
}));

afterEach(cleanup);

/** Read display data, not imports, styles, icons or component implementation. */
function displayKeys(path: string, names: readonly string[]): string[] {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const keys: string[] = [];
  const found = new Set<string>();
  function collect(node: ts.Node) {
    if (ts.isPropertyAssignment(node) && node.name.getText(source) === "icon") return;
    if (ts.isStringLiteral(node)) { keys.push(node.text); return; }
    ts.forEachChild(node, collect);
  }
  function visit(node: ts.Node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && names.includes(node.name.text) && node.initializer) {
      found.add(node.name.text);
      collect(node.initializer);
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  expect([...found].sort(), `${path}: display data must remain covered`).toEqual([...names].sort());
  expect(keys.length).toBeGreaterThan(0);
  return [...new Set(keys)];
}

function missingTranslations(keys: readonly string[], dictionary: Record<string, string>): string[] {
  return keys.filter((key) => !dictionary[key]?.trim());
}

describe("Home Spanish/English translation parity", () => {
  it.each([
    ["src/components/home-bitcoin.tsx", ["HOW", "COMPARE", "PILLARS", "TRUMP_PILLARS"]],
    ["src/components/home-sections.tsx", ["CALM", "FLOWS"]],
  ] as const)("covers dynamic display data in %s", (path, names) => {
    const keys = displayKeys(path, names);
    expect(missingTranslations(keys, en)).toEqual([]);
    for (const key of keys) {
      expect(translate("es", key)).toBe(key);
      expect(translate("en", key)).toBe(en[key]);
    }
  });

  it("covers every headline, subtitle and CTA in the home variants", () => {
    expect(HERO_VARIANTS.length).toBeGreaterThan(0);
    const keys = HERO_VARIANTS.flatMap(({ title, sub, cta }) => cta ? [title, sub, cta] : [title, sub]);
    expect(missingTranslations(keys, en)).toEqual([]);
    for (const key of keys) {
      expect(translate("es", key)).toBe(key);
      expect(translate("en", key)).toBe(en[key]);
    }
  });

  it("detects a changed Spanish key even if an older translation remains", () => {
    const current = "Meteora asigna una parte de esas comisiones a tu liquidez activa.";
    const old = `${current} Eso genera los intereses: son variables, no garantizados.`;
    const dictionary = { [old]: "An outdated translation" };
    expect(missingTranslations([current], dictionary)).toEqual([current]);
    expect(missingTranslations([current], { [current]: "   " })).toEqual([current]);
    expect(missingTranslations([current], { [current]: en[current]! })).toEqual([]);
  });

  it.each([
    ["es", "¿De dónde salen los intereses?", "Tu posición recibe una parte", "Meteora asigna una parte de esas comisiones a tu liquidez activa."],
    ["en", "Where does the interest come from?", "Your position earns a share", "Meteora allocates a share of those fees to your active liquidity."],
  ] as const)("renders the current shortened explanation in %s, not the previous version", (lang, section, heading, body) => {
    render(<LanguageProvider forced={lang}><BitcoinSections /></LanguageProvider>);
    const region = screen.getByRole("region", { name: section });
    const card = within(region).getByRole("heading", { name: heading }).closest("li");
    expect(card).not.toBeNull();
    expect(card?.querySelector("p")?.textContent).toBe(body);
  });

  it("keeps the approved English strategic-reserve headline on the selected variant", () => {
    const hero = HERO_VARIANTS.find(({ theme }) => theme === "accessible");
    expect(hero).toBeDefined();
    expect(translate("es", hero!.title)).toBe("No necesitas comprar un Bitcoin entero para tener tu propia reserva estratégica activada.");
    expect(translate("en", hero!.title)).toBe("You don't need to buy a whole Bitcoin to have your own strategic reserve activated.");
  });
});