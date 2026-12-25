import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({ Link: ({ children, to }: { children?: ReactNode; to: string }) => <a href={to}>{children}</a> }));
vi.mock("@/components/entry-access", () => ({ EntryAccess: () => <button>Continuar con Google</button> }));
vi.mock("@/components/home-footer", () => ({ HomeFooter: () => null }));
vi.mock("@/components/market-pulse", () => ({ MarketPulse: () => null }));
vi.mock("@/components/powered-by", () => ({ PoweredBy: () => null }));
vi.mock("@/components/boot-splash", () => ({ BootSplash: () => null }));
vi.mock("@/lib/hero-variants", () => ({ isHeroReview: vi.fn(() => false) }));

import { isHeroReview } from "@/lib/hero-variants";
import { MainBitcoinHome, CoinbaseBitcoinHome } from "@/components/home-coinbase-bitcoin";
import { LanguageProvider } from "@/lib/i18n";

afterEach(() => { cleanup(); localStorage.clear(); vi.mocked(isHeroReview).mockReturnValue(false); });
const home = (lang: "es" | "en" = "es") => render(<LanguageProvider forced={lang}><MainBitcoinHome /></LanguageProvider>);

describe("returning homepage", () => {
  it("opens quick access for a returning device and lets it see the full homepage", () => {
    localStorage.setItem("boveda:returning", "1"); home();
    expect(screen.getByRole("heading", { name: "Bienvenido de nuevo" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Ver portada completa" }));
    expect(screen.getByRole("heading", { name: /Tu Bitcoin de Coinbase puede hacer más/ })).toBeVisible();
    expect(localStorage.getItem("boveda:returning")).toBe("1");
  });
  it("keeps the sales page for a new device", () => {
    home(); expect(screen.getByRole("heading", { name: /Tu Bitcoin de Coinbase puede hacer más/ })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Bienvenido de nuevo" })).toBeNull();
  });
  it("shows returning access in English", () => {
    localStorage.setItem("boveda:returning", "1"); home("en");
    expect(screen.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    expect(screen.getByRole("button", { name: "See full homepage" })).toBeVisible();
  });
  it("keeps the full homepage in design preview", () => {
    localStorage.setItem("boveda:returning", "1"); vi.mocked(isHeroReview).mockReturnValue(true); home();
    expect(screen.getByRole("heading", { name: /Tu Bitcoin de Coinbase puede hacer más/ })).toBeVisible();
  });
  it("keeps campaign pages public even for a returning device", () => {
    localStorage.setItem("boveda:returning", "1");
    render(<LanguageProvider forced="es"><CoinbaseBitcoinHome /></LanguageProvider>);
    expect(screen.getByRole("heading", { name: /Tu Bitcoin de Coinbase puede hacer más/ })).toBeVisible();
  });
});