import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { LoginSheet } from "@/components/login-nudge";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";

vi.mock("@/components/ui/action-sheet", () => ({ ActionSheetContent: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("@/components/coinbase-note", () => ({ CoinbaseNote: () => null }));

afterEach(cleanup);

describe("first deposit access", () => {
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
  it.each([["Continuar con Google", "google"], ["Entrar con email", "email"], ["Avanzado", "wallet"]])("starts only the chosen method: %s", (label, method) => {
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
