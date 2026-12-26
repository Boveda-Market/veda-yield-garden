import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import type { LiveRound } from "@/lib/predict";

const state = vi.hoisted(() => ({
  rounds: [] as LiveRound[], at: 0, error: false,
  session: null as { ready: boolean; authenticated: boolean; walletAddress: string | null } | null,
  navigate: vi.fn(), request: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => state.navigate, useRouterState: () => "/blog/example", Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a> }));
vi.mock("@/lib/predict-rounds-query", () => ({ useLiveRounds: () => ({ data: state.rounds, dataUpdatedAt: state.at, isError: state.error }) }));
vi.mock("@/hooks/use-live-price", () => ({ useLivePrices: () => ({ BTC: 90001 }) }));
vi.mock("@/hooks/use-price-to-beat", () => ({ usePriceToBeatInfo: () => ({ price: 90000, official: true }) }));
vi.mock("@/lib/session-host", () => ({ useHostedSession: () => state.session, requestSessionEngine: state.request }));
vi.mock("@/components/session-host", async (original) => ({ ...await original<typeof import("@/components/session-host")>(), HostedSession: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/components/login-nudge", () => ({ LoginSheet: ({ open }: { open: boolean }) => open ? <div role="dialog">Acceso compartido</div> : null }));

import { DobleGuideBanner } from "@/components/doble-guide-banner";
import { LanguageProvider } from "@/lib/i18n";
import { peekPendingPlay } from "@/lib/resume-deposit";
import { PendingPlayReturn } from "@/components/session-host";

const NOW = 1_800_000_010_000;
const round: LiveRound = { eventId: "btc-test", asset: "BTC", window: "5m", openTime: 1_800_000_000, closeTime: 1_800_000_300, marketId: "POLY-123", downMarketId: "POLY-124", upPrice: 0.4, downPrice: 0.6, volume: 1000 };
const view = (lang: "es" | "en" = "es") => render(<LanguageProvider forced={lang}><PendingPlayReturn /><DobleGuideBanner /></LanguageProvider>);
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(NOW);
  state.rounds = [round]; state.at = NOW; state.error = false; state.session = null;
  state.navigate.mockClear(); state.request.mockClear(); sessionStorage.clear(); localStorage.clear();
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false })));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("interactive guide round", () => {
  it.each([0.99, 1, 0])("keeps an extreme %s round visible with a clock but blocks both choices", (upPrice) => {
    state.rounds = [{ ...round, upPrice, downPrice: 1 - upPrice }]; view();
    expect(screen.getByRole("timer")).toHaveTextContent("4:50");
    expect(screen.getByText("Esperando el cierre de la ronda…")).toBeVisible();
    expect(screen.getByRole("button", { name: "Elegir Sube" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Elegir Baja" })).toBeDisabled();
  });
  it("keeps the observed duel when a side loses its price", () => {
    const v = view(); expect(screen.getByLabelText("Va ganando Baja")).toBeVisible();
    state.rounds = [{ ...round, upPrice: null }];
    v.rerender(<LanguageProvider forced="es"><PendingPlayReturn /><DobleGuideBanner /></LanguageProvider>);
    expect(screen.getByLabelText("Va ganando Baja")).toBeVisible();
    expect(screen.getByText("Esperando el cierre de la ronda…")).toBeVisible();
  });
  it("distinguishes delayed data from the next round", () => {
    state.at = NOW - 20_000; const v = view();
    expect(screen.getByText("Actualizando porcentajes del mercado…")).toBeVisible();
    state.at = NOW; state.rounds = [];
    v.rerender(<LanguageProvider forced="es"><PendingPlayReturn /><DobleGuideBanner /></LanguageProvider>);
    expect(screen.getByText("Esperando la próxima ronda…")).toBeVisible();
  });

  it.each(["up", "down"] as const)("preserves %s, BTC 5 min and $5 before visitor access", (side) => {
    view(); fireEvent.click(screen.getByRole("button", { name: side === "up" ? "Elegir Sube" : "Elegir Baja" }));
    expect(screen.getByRole("heading", { name: "Vamos a preparar tu primera jugada" })).toBeVisible();
    expect(peekPendingPlay()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByLabelText("Monto de la jugada ($)")).toHaveValue("5");
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(peekPendingPlay()).toMatchObject({ market: "BTC", window: "5m", side, amount: "5", followLiveRound: true, entryJourney: true, chooseNewSide: true });
    expect(screen.getByRole("dialog")).toBeVisible(); expect(state.request).toHaveBeenCalled(); expect(state.navigate).not.toHaveBeenCalled();
  });
  it("continues to the normal ticket after verified access", () => {
    state.session = { ready: true, authenticated: true, walletAddress: "wallet" }; view();
    fireEvent.click(screen.getByRole("button", { name: "Elegir Sube" }));
    expect(state.navigate).toHaveBeenCalledWith({ to: "/mercados", replace: true });
    expect(peekPendingPlay()?.side).toBe("up"); expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("leaves the blog after login even while the wallet is being created", () => {
    state.session = { ready: true, authenticated: true, walletAddress: null }; view();
    fireEvent.click(screen.getByRole("button", { name: "Elegir Baja" }));
    expect(state.navigate).toHaveBeenCalledWith({ to: "/mercados", replace: true });
    expect(peekPendingPlay()?.amount).toBe("5");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it.each(["missing", "expired", "future", "stale", "failed"])("does not allow choosing a %s round", (kind) => {
    if (kind === "missing") state.rounds = [];
    if (kind === "expired") state.rounds = [{ ...round, closeTime: NOW / 1000 - 1 }];
    if (kind === "future") state.rounds = [{ ...round, openTime: NOW / 1000 + 60 }];
    if (kind === "stale") state.at = NOW - 20_000;
    if (kind === "failed") state.error = true;
    view(); const button = screen.getByRole("button", { name: "Elegir Sube" });
    expect(button).toBeDisabled(); fireEvent.click(button);
    expect(peekPendingPlay()).toBeNull(); expect(state.navigate).not.toHaveBeenCalled();
  });
  it("rechecks expiry at the moment of choosing, even before the clock rerenders", () => {
    view(); vi.setSystemTime(round.closeTime * 1000);
    fireEvent.click(screen.getByRole("button", { name: "Elegir Sube" })); expect(peekPendingPlay()).toBeNull();
  });
  it("blocks a side without a usable price instead of inventing a payout", () => {
    state.rounds = [{ ...round, upPrice: null }]; view();
    expect(screen.getByRole("button", { name: "Elegir Sube" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Elegir Baja" })).toBeDisabled();
  });
  it("uses real odds for the selected estimated payout, not a fixed 2X", () => {
    view();
    expect(screen.getByRole("button", { name: "Elegir Sube" })).toHaveTextContent("Con $5 recibes≈$12.50");
    expect(screen.getByRole("button", { name: "Elegir Baja" })).toHaveTextContent("Con $5 recibes≈$8.33");
  });
  it("carries the selected twenty dollars into Sophia's amount step and access draft", () => {
    view(); fireEvent.click(screen.getByRole("button", { name: "$20" }));
    expect(screen.getByRole("button", { name: "Elegir Sube" })).toHaveTextContent("≈$50.00");
    fireEvent.click(screen.getByRole("button", { name: "Elegir Sube" }));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByLabelText("Monto de la jugada ($)")).toHaveValue("20");
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(peekPendingPlay()).toMatchObject({ amount: "20", side: "up", entryJourney: true });
  });
  it("carries the selected fifty dollars into the authenticated normal ticket", () => {
    state.session = { ready: true, authenticated: true, walletAddress: "wallet" }; view();
    fireEvent.click(screen.getByRole("button", { name: "$50" }));
    fireEvent.click(screen.getByRole("button", { name: "Elegir Baja" }));
    expect(peekPendingPlay()).toMatchObject({ amount: "50", side: "down" });
    expect(state.navigate).toHaveBeenCalledWith({ to: "/mercados", replace: true });
  });
  it("does not let paused data start a play", () => {
    view(); fireEvent.click(screen.getByRole("button", { name: "Pausar datos en vivo" }));
    expect(screen.getByRole("button", { name: "Elegir Sube" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Reanudar datos en vivo" }));
    expect(screen.getByRole("button", { name: "Elegir Sube" })).toBeEnabled();
  });
  it("starts paused when reduced motion is preferred", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true }))); view();
    expect(screen.getByRole("button", { name: "Reanudar datos en vivo" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Elegir Sube" })).toBeDisabled();
  });
  it("keeps the interactive choices readable in English", () => {
    view("en"); expect(screen.getByRole("button", { name: "Choose Up" })).toHaveTextContent("With $5 you get≈$12.50");
    expect(screen.getByRole("button", { name: "Pause live data" })).toBeVisible();
  });
});