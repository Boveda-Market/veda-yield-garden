import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
vi.mock("@tanstack/react-router", () => ({ Link: ({ children, to, search, ...props }: { children?: ReactNode; to: string; search?: { firstVault?: boolean } }) => <a href={search?.firstVault ? `${to}?firstVault=true` : to} {...props}>{children}</a> }));
vi.mock("@/components/home-footer", () => ({ HomeFooter: () => null }));
import { SavingsHome } from "@/components/home-savings";
import { LanguageProvider } from "@/lib/i18n";
afterEach(() => { cleanup(); localStorage.clear(); });
describe("cbBTC savings entry", () => {
  it.each([
    ["es", "Crea tu primera reserva cbBTC", "/bitcoin-coinbase?firstVault=true"],
    ["en", "Create your first cbBTC reserve", "/en/coinbase-bitcoin?firstVault=true"],
  ] as const)("offers both guided first-reserve links in %s", (lang, label, destination) => {
    render(<LanguageProvider forced={lang}><SavingsHome /></LanguageProvider>);
    const links = screen.getAllByRole("link", { name: label });
    expect(links).toHaveLength(2);
    for (const link of links) expect(link).toHaveAttribute("href", destination);
  });
  it.each([
    ["es", "Abrir Bóveda Market", "/acceso"],
    ["en", "Open Boveda Market", "/en/sign-in"],
  ] as const)("offers account access on returning devices in %s", (lang, label, destination) => {
    localStorage.setItem("boveda:returning", "1");
    render(<LanguageProvider forced={lang}><SavingsHome /></LanguageProvider>);
    const links = screen.getAllByRole("link", { name: label });
    expect(links).toHaveLength(2);
    for (const link of links) expect(link).toHaveAttribute("href", destination);
  });
});