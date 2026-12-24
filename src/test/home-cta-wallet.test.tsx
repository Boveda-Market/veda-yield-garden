import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// The home CTA must land on Mi Billetera, where Sofía's tour and the first deposit live,
// so the click is a continuation of the story rather than a dead end in the catalog.
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, onClick }: { children?: import("react").ReactNode; to?: string; onClick?: () => void }) =>
    <a href={to} onClick={onClick}>{children}</a>,
}));
vi.mock("@/components/entry-access", () => ({ AdvancedAccess: () => null, EntryAccess: () => null }));
vi.mock("@/components/powered-by", () => ({ PoweredBy: () => null, brandArticleHref: () => undefined }));
vi.mock("@/components/meteora-verify", () => ({ VerifyPoolsLink: () => null }));
vi.mock("@/lib/wallet-journey", () => ({ clearWalletJourney: vi.fn() }));
vi.mock("@/lib/resume-deposit", () => ({ clearPendingDeposit: vi.fn() }));
vi.mock("@/lib/hero-variants", async (orig) => ({
  ...(await orig<object>()),
  engageHomeVariant: vi.fn(),
}));

import { clearWalletJourney } from "@/lib/wallet-journey";
import { clearPendingDeposit } from "@/lib/resume-deposit";
import { engageHomeVariant } from "@/lib/hero-variants";
import { WelcomeFold } from "@/components/home-onboarding";
import { LanguageProvider } from "@/lib/i18n";

afterEach(cleanup);

function renderFold() {
  return render(
    <LanguageProvider forced="es">
      <WelcomeFold hero={{ title: "Crea tu propia reserva de Bitcoin.", sub: "Reserva personal desde $20.", theme: "reserve", cta: "Crear mi reserva personal" }} homeSlug="reserva-accesible" source="direct" />
    </LanguageProvider>,
  );
}

describe("home main action", () => {
  it("points the main button at Mi Billetera", () => {
    renderFold();
    const cta = screen.getByRole("link", { name: /Abrir Bóveda Market/ });
    expect(cta).toHaveAttribute("href", "/wallet");
    expect(cta).not.toHaveAttribute("href", "/app");
  });

  it("still resets the saved tour and pins the variant when pressed", () => {
    localStorage.removeItem("boveda:returning"); vi.mocked(clearWalletJourney).mockClear();
    renderFold();
    fireEvent.click(screen.getByRole("link", { name: /Abrir Bóveda Market/ }));
    expect(clearWalletJourney).toHaveBeenCalledOnce();
    expect(engageHomeVariant).toHaveBeenCalledWith("reserva-accesible", "direct");
  });

  it("keeps an unfinished first deposit on a device that already signed in", () => {
    vi.mocked(clearWalletJourney).mockClear(); vi.mocked(clearPendingDeposit).mockClear();
    localStorage.setItem("boveda:returning", "1");
    renderFold();
    fireEvent.click(screen.getByRole("link", { name: /Abrir Bóveda Market/ }));
    expect(clearWalletJourney).not.toHaveBeenCalled(); expect(clearPendingDeposit).not.toHaveBeenCalled();
    localStorage.removeItem("boveda:returning");
  });

  it("takes the gift page action directly to Regala una Bóveda", () => {
    render(
      <LanguageProvider forced="es">
        <WelcomeFold hero={{ title: "Asegura el futuro de un ser querido con su propia reserva de Bitcoin.", sub: "Regala una reserva desde $10.", theme: "gift", cta: "Regalar una tarjeta" }} />
      </LanguageProvider>,
    );
    expect(screen.getByRole("link", { name: /Regalar una tarjeta/ })).toHaveAttribute("href", "/invita");
  });
});