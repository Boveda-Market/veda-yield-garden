import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { LoginSheet } from "@/components/login-nudge";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";

vi.mock("@/components/ui/action-sheet", () => ({ ActionSheetContent: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("@/components/coinbase-note", () => ({ CoinbaseNote: () => null }));

afterEach(cleanup);

describe("first deposit access", () => {
  it("starts Google from the first step and leaves the explanatory steps inert", () => {
    const login = vi.fn();
    const close = vi.fn();
    const session = { authenticated: false, login } as unknown as BovedaSession;
    render(<BovedaSessionContext.Provider value={session}><LoginSheet open preferGoogle onOpenChange={close} /></BovedaSessionContext.Provider>);

    const firstStep = screen.getByRole("button", { name: /1 Entra con Google/ });
    fireEvent.click(firstStep);

    expect(close).toHaveBeenCalledExactlyOnceWith(false);
    expect(login).toHaveBeenCalledExactlyOnceWith("google");
    expect(screen.queryByRole("button", { name: /Recarga dólares/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Revisa la cotización y deposita/ })).not.toBeInTheDocument();
  });
});
