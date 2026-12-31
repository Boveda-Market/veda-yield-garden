import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

// The guides area must carry the same brand header as the blog: logo back to home,
// a working «Atrás», the section index and the Bitcoin savings link, in both languages.
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...rest }: { children?: import("react").ReactNode; to?: string; "aria-label"?: string }) => <a href={to} {...rest}>{children}</a>,
  useRouter: () => ({ history: { back: vi.fn() }, navigate: vi.fn() }),
}));

import { SiteNavigation } from "@/components/site-navigation";
import { LanguageProvider } from "@/lib/i18n";

afterEach(cleanup);

describe("shared site header", () => {
  it("puts the brand and the guides links on a guide page", () => {
    render(<SiteNavigation lang="es" section="guides" onArticle />);
    expect(screen.getByRole("link", { name: "Bóveda Market — Inicio" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("button", { name: "Atrás" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Todas las guías" })).toHaveAttribute("href", "/guias");
    expect(screen.getByRole("link", { name: "Ahorro en Bitcoin" })).toHaveAttribute("href", "/ahorro-bitcoin");
  });

  it("links home, not the guides index, from the guides index itself", () => {
    render(<SiteNavigation lang="es" section="guides" />);
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("link", { name: "Todas las guías" })).not.toBeInTheDocument();
  });

  it("keeps the english guides header in english", () => {
    // English pages force the app language, which is what the brand link follows.
    render(<LanguageProvider forced="en"><SiteNavigation lang="en" section="guides" onArticle /></LanguageProvider>);
    expect(screen.getByRole("link", { name: "Bóveda Market — Home" })).toHaveAttribute("href", "/en");
    expect(screen.getByRole("link", { name: "All guides" })).toHaveAttribute("href", "/en/guides");
    expect(screen.getByRole("link", { name: "Bitcoin savings" })).toHaveAttribute("href", "/en/bitcoin-savings");
  });

  it("still serves the blog section", () => {
    render(<SiteNavigation lang="es" section="blog" onArticle />);
    expect(screen.getByRole("link", { name: "Todos los artículos" })).toHaveAttribute("href", "/blog");
  });
});
