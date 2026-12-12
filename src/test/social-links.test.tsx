import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children?: import("react").ReactNode; to?: string }) => <a href={to}>{children}</a>,
}));

import { AppFooterLinks } from "@/components/app-footer-links";
import { GITHUB_REPO_URL } from "@/components/github-link";
import { en } from "@/i18n/en";
import { THREADS_HANDLE, THREADS_URL, X_HANDLE, X_URL } from "@/components/social-links";

afterEach(cleanup);

describe("official profiles shown to users", () => {
  it("links About, the legal pages and the three official profiles in the app footer", () => {
    render(<AppFooterLinks />);
    expect(screen.getByRole("link", { name: "Sobre Bóveda Market" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Términos y condiciones" })).toHaveAttribute("href", "/terminos");
    expect(screen.getByRole("link", { name: "Política de privacidad" })).toHaveAttribute("href", "/privacidad");
    expect(screen.getByRole("link", { name: `Threads ${THREADS_HANDLE}` })).toHaveAttribute("href", THREADS_URL);
    expect(screen.getByRole("link", { name: `X ${X_HANDLE}` })).toHaveAttribute("href", X_URL);
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", GITHUB_REPO_URL);
  });

  it("keeps the exact official addresses", () => {
    expect(X_URL).toBe("https://x.com/bovedamarket");
    expect(THREADS_URL).toBe("https://www.threads.net/@yoelbass");
    expect(X_HANDLE).toBe("@bovedamarket");
    expect(THREADS_HANDLE).toBe("@yoelbass");
  });

  it("has an English twin for every new label", () => {
    for (const label of [
      "Quién está detrás",
      "Una cuenta oficial, un desarrollador en público",
      "Cuenta oficial del producto",
      "Lanzamientos, métricas y estado de las bóvedas.",
      "Cómo se construye la app: decisiones de producto, pruebas y lo que cambia cada semana.",
      "Seguir en Threads @yoelbass",
      "Código abierto del proyecto",
    ]) {
      expect(en[label], label).toBeTruthy();
      expect(en[label], label).not.toBe(label);
    }
  });
});
