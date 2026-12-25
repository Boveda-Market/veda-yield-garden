import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { LoginSheet } from "@/components/login-nudge";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";

vi.mock("@/components/ui/action-sheet", () => ({ ActionSheetContent: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("@/components/coinbase-note", () => ({ CoinbaseNote: () => null }));

afterEach(cleanup);

describe("first deposit access", () => {
  it("opens Google and email directly for a play without the first-deposit steps", () => {
    const login = vi.fn();
    const session = { authenticated: false, login, error: null } as unknown as BovedaSession;
    const view = (open: boolean) => <BovedaSessionContext.Provider value={session}><LoginSheet open={open} directAccess onOpenChange={vi.fn()} /></BovedaSessionContext.Provider>;
    const result = render(view(true));
    expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    expect(screen.queryByRole("button", { name: /^Recarga dólares/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Atrás" })).toBeNull();
    expect(login).not.toHaveBeenCalled();
    result.rerender(view(false)); result.rerender(view(true));
    expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
  });
  it.each(["Entrar con email", "Recarga dólares", "Confirma"])("opens access from %s without starting authentication", (entry) => {
    const login = vi.fn();
    const close = vi.fn();
    const session = { authenticated: false, login } as unknown as BovedaSession;
    render(<BovedaSessionContext.Provider value={session}><LoginSheet open preferGoogle onOpenChange={close} /></BovedaSessionContext.Provider>);

    expect(screen.queryByRole("button", { name: "Continuar con Google" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${entry}`) }));
    expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Entrar con email" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Avanzado" })).toBeVisible();
    expect(close).not.toHaveBeenCalled();
    expect(login).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByRole("button", { name: /^Recarga dólares/ })).toBeVisible();
    expect(login).not.toHaveBeenCalled();
  });
  it("keeps the card open while Google opens and shows why it failed", () => {
    const login = vi.fn();
    const close = vi.fn();
    const view = (error: string | null) => <BovedaSessionContext.Provider value={{ authenticated: false, login, error } as unknown as BovedaSession}><LoginSheet open preferGoogle onOpenChange={close} /></BovedaSessionContext.Provider>;
    const { rerender } = render(view(null));
    fireEvent.click(screen.getByRole("button", { name: /^Confirma/ }));
    fireEvent.click(screen.getByRole("button", { name: "Continuar con Google" }));
    expect(login).toHaveBeenCalledExactlyOnceWith("google");
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Abriendo Google…" })).toBeDisabled();
    rerender(view("No se pudo iniciar sesión. Inténtalo de nuevo."));
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo iniciar sesión. Inténtalo de nuevo.");
    expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeEnabled();
    expect(close).not.toHaveBeenCalled();
  });
  it("lets the person retry when Google never opens", () => {
    vi.useFakeTimers();
    try {
      const login = vi.fn();
      render(<BovedaSessionContext.Provider value={{ authenticated: false, login, error: null } as unknown as BovedaSession}><LoginSheet open preferGoogle onOpenChange={vi.fn()} /></BovedaSessionContext.Provider>);
      fireEvent.click(screen.getByRole("button", { name: /^Confirma/ }));
      fireEvent.click(screen.getByRole("button", { name: "Continuar con Google" }));
      act(() => { vi.advanceTimersByTime(20_000); });
      expect(screen.getByRole("alert")).toHaveTextContent("Google no respondió. Inténtalo de nuevo o entra con email.");
      expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeEnabled();
    } finally { vi.useRealTimers(); }
  });
  it.each([["Entrar con email", "email"], ["Avanzado", "wallet"]])("starts only the chosen method: %s", (label, method) => {
    const login = vi.fn();
    const close = vi.fn();
    const session = { authenticated: false, login } as unknown as BovedaSession;
    render(<BovedaSessionContext.Provider value={session}><LoginSheet open preferGoogle onOpenChange={close} /></BovedaSessionContext.Provider>);
    fireEvent.click(screen.getByRole("button", { name: /^Confirma/ }));
    fireEvent.click(screen.getByRole("button", { name: label }));
    expect(login).toHaveBeenCalledExactlyOnceWith(method);
    expect(close).toHaveBeenCalledExactlyOnceWith(false);
  });
  it("resets to the entry buttons after closing and reopening", () => {
    const login = vi.fn();
    const session = { authenticated: false, login } as unknown as BovedaSession;
    const view = (open: boolean) => <BovedaSessionContext.Provider value={session}><LoginSheet open={open} preferGoogle onOpenChange={vi.fn()} /></BovedaSessionContext.Provider>;
    const { rerender } = render(view(true));
    fireEvent.click(screen.getByRole("button", { name: /^Confirma/ }));
    rerender(view(false));
    rerender(view(true));
    expect(screen.queryByRole("button", { name: "Continuar con Google" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Recarga dólares/ })).toBeVisible();
    expect(login).not.toHaveBeenCalled();
  });
});
