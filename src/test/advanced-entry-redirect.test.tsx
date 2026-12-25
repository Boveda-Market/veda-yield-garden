import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import type { ReactNode } from "react";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";
import { AdvancedAccess } from "@/components/entry-access";

const navigate = vi.fn();
vi.mock("@tanstack/react-router", () => ({ ClientOnly: ({ children }: { children: ReactNode }) => <>{children}</>, Link: () => null, useNavigate: () => navigate }));
vi.mock("@/components/session-host", () => ({ HostedSession: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => async () => null }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: {} }));

const login = vi.fn();
const base = { ready: true, authenticated: false, userId: null, label: "", walletAddress: null, error: null, login, logout: async () => {}, signAndSend: async () => "" } as unknown as BovedaSession;
const ui = (s: BovedaSession) => <BovedaSessionContext.Provider value={s}><AdvancedAccess /></BovedaSessionContext.Provider>;

describe("footer «Avanzado» entry", () => {
  beforeEach(() => { navigate.mockClear(); login.mockClear(); sessionStorage.clear(); });
  it("takes the visitor to Billetera once the wallet session opens", async () => {
    const view = render(ui(base));
    fireEvent.click(screen.getByRole("button", { name: "Avanzado" }));
    expect(login).toHaveBeenCalledWith("wallet");
    expect(navigate).not.toHaveBeenCalled();
    await act(async () => { view.rerender(ui({ ...base, authenticated: true })); });
    expect(navigate).toHaveBeenCalledWith({ to: "/wallet", replace: true });
  });
  it("leaves a signed-in visitor on the home page until they tap it", async () => {
    await act(async () => { render(ui({ ...base, authenticated: true })); });
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Avanzado" }));
    expect(login).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith({ to: "/wallet", replace: true });
  });
});
