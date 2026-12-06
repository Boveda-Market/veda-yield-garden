import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";
import { TestAccountExperience } from "@/components/test-account-experience";
import { getTestAccount, syncTestAccountSession } from "@/lib/test-account";

const mocks = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate, useRouter: () => ({ navigate: mocks.navigate }),
  Link: ({ to, children, ...props }: { to: string; children: React.ReactNode }) => <a href={to} {...props}>{children}</a>,
}));
vi.mock("@/components/app-nav", () => ({ BottomNav: () => null, ProfileMenu: () => null }));
vi.mock("@/components/brand-logo", () => ({ BrandLogo: () => null }));
vi.mock("@/components/app-tour", () => ({ SofiaTour: () => null }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
const session: BovedaSession = {
  ready: true, authenticated: true, userId: "did:privy:private-test", label: "Test account", walletAddress: "not-used",
  error: null, login: vi.fn(), logout: vi.fn(), signAndSend: vi.fn(), signOnly: vi.fn(),
  autopilot: { grant: vi.fn(), revoke: vi.fn() },
  security: { email: "packratagent@gmail.com", passkeyCount: 0, enrolledMfa: [], availableMfa: [], hasEmbeddedWallet: true, message: null, linkEmail: vi.fn(), updateEmail: vi.fn(), linkPasskey: vi.fn(), manageMfa: vi.fn() },
};
beforeEach(() => { vi.useFakeTimers(); vi.clearAllMocks(); syncTestAccountSession(null); syncTestAccountSession(session); });
afterEach(() => { cleanup(); vi.useRealTimers(); syncTestAccountSession(null); });

describe("private account visual rehearsal", () => {
  it("completes funding, consent, review and receipt without a signer or permission call", () => {
    const ui = render(<BovedaSessionContext.Provider value={session}><TestAccountExperience view="vaults" /></BovedaSessionContext.Provider>);
    fireEvent.click(screen.getByRole("button", { name: "Comenzar con $20" }));
    const next = screen.getByRole("button", { name: "Continuar" });
    expect(next).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Aceptar términos y condiciones" }));
    fireEvent.click(next);
    fireEvent.click(screen.getByRole("button", { name: "Simular llegada de $20.00" }));
    expect(getTestAccount().available).toBe(20_000_000n);
    expect(getTestAccount().invested).toBe(0n);
    fireEvent.click(screen.getByRole("button", { name: "Confirmar simulación" }));
    act(() => vi.advanceTimersByTime(900));
    expect(getTestAccount().invested).toBe(20_000_000n);
    expect(getTestAccount().stage).toBe("receipt");
    fireEvent.click(screen.getByRole("button", { name: "Listo · ver mi posición" }));
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/portfolio" });
    ui.rerender(<BovedaSessionContext.Provider value={session}><TestAccountExperience view="portfolio" /></BovedaSessionContext.Provider>);
    expect(getTestAccount().invested).toBe(20_000_000n);
    fireEvent.click(screen.getByRole("button", { name: "Reiniciar como usuario nuevo" }));
    expect(getTestAccount().available).toBe(0n); expect(getTestAccount().invested).toBe(0n);
    expect(session.signAndSend).not.toHaveBeenCalled(); expect(session.signOnly).not.toHaveBeenCalled();
    expect(session.autopilot?.grant).not.toHaveBeenCalled(); expect(session.login).not.toHaveBeenCalled();
  });
  it("resets when the verified account changes or logs out, but not on ordinary session refresh", () => {
    render(<BovedaSessionContext.Provider value={session}><TestAccountExperience view="vaults" /></BovedaSessionContext.Provider>);
    fireEvent.click(screen.getByRole("button", { name: "Comenzar con $20" }));
    act(() => syncTestAccountSession({ ...session }));
    expect(getTestAccount().stage).toBe("amount");
    act(() => syncTestAccountSession({ ...session, authenticated: false }));
    expect(getTestAccount().stage).toBe("idle"); expect(getTestAccount().available).toBe(0n);
  });
});