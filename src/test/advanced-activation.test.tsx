import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";
import { AdvancedActivation } from "@/components/advanced-activation";

vi.mock("@/components/advanced-autopilot", () => ({ AdvancedAutopilot: () => <div data-testid="key-step" /> }));

const base = { ready: true, authenticated: true, userId: "u", label: "x", walletAddress: "W", error: null, login: () => {}, logout: async () => {}, signAndSend: async () => "" } satisfies BovedaSession;
const security = { email: null, passkeyCount: 0, enrolledMfa: [], availableMfa: [], hasEmbeddedWallet: false, message: null, linkEmail: vi.fn(), updateEmail: () => {}, linkPasskey: () => {}, manageMfa: async () => {} };
const show = (advancedSetup: { needsKey: boolean; needsEmail: boolean }) => render(<BovedaSessionContext.Provider value={{ ...base, advancedSetup, security }}><Dialog open><DialogContent><AdvancedActivation onDone={() => {}} onCancel={() => {}} /></DialogContent></Dialog></BovedaSessionContext.Provider>);

describe("activation card for own-wallet accounts", () => {
  it("asks for the key first and keeps the email and Continue locked", () => {
    show({ needsKey: true, needsEmail: true });
    expect(screen.getByRole("button", { name: "Primero conecta la llave" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Completa los dos pasos para continuar" })).toBeDisabled();
  });
  it("unlocks the email once the key is connected, still without Continue", () => {
    show({ needsKey: false, needsEmail: true });
    expect(screen.getByRole("button", { name: "Vincular mi email" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Completa los dos pasos para continuar" })).toBeDisabled();
  });
  it("lets the person continue only when both steps are done", () => {
    show({ needsKey: false, needsEmail: false });
    expect(screen.getByRole("button", { name: "Continuar" })).toBeEnabled();
    expect(screen.getByText("Cuenta activada. Ya puedes depositar.")).toBeInTheDocument();
  });
  it("hides the email step for the owner email-exempt wallet", () => {
    render(<BovedaSessionContext.Provider value={{ ...base, walletAddress: "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91", advancedSetup: { needsKey: true, needsEmail: false }, security }}><Dialog open><DialogContent><AdvancedActivation onDone={() => {}} onCancel={() => {}} /></DialogContent></Dialog></BovedaSessionContext.Provider>);
    expect(screen.queryByText("Vincula tu email")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Conecta la llave para continuar" })).toBeDisabled();
  });
});

import { fireEvent } from "@testing-library/react";
import { AdvancedJourneyWelcome } from "@/components/advanced-activation";
import { advancedJourneyActive } from "@/lib/advanced-wallet";

describe("Sofía's journey for own-wallet accounts in Billetera", () => {
  const journey = (advancedSetup: { needsKey: boolean; needsEmail: boolean }, onActivate = vi.fn()) => { render(<BovedaSessionContext.Provider value={{ ...base, advancedSetup, security }}><AdvancedJourneyWelcome onActivate={onActivate} /></BovedaSessionContext.Provider>); return onActivate; };
  it("starts with the key and does not open a vault yet", () => {
    const activate = journey({ needsKey: true, needsEmail: true });
    fireEvent.click(screen.getByRole("button", { name: "Conectar mi llave" }));
    expect(screen.getByTestId("key-step")).toBeInTheDocument();
    expect(activate).not.toHaveBeenCalled();
  });
  it("asks for the email once the key is connected", () => {
    security.linkEmail.mockClear();
    const activate = journey({ needsKey: false, needsEmail: true });
    fireEvent.click(screen.getByRole("button", { name: "Vincular mi email" }));
    expect(security.linkEmail).toHaveBeenCalledOnce();
    expect(activate).not.toHaveBeenCalled();
  });
  it("continues with the normal first vault once key and email are done", () => {
    const activate = journey({ needsKey: false, needsEmail: false });
    fireEvent.click(screen.getByRole("button", { name: "Activar mi reserva" }));
    expect(activate).toHaveBeenCalledOnce();
  });
  it("lasts until the first vault and never applies to Google or email accounts", () => {
    expect(advancedJourneyActive({ needsKey: false, needsEmail: false }, 0)).toBe(true);
    expect(advancedJourneyActive({ needsKey: true, needsEmail: true }, 1)).toBe(false);
    expect(advancedJourneyActive(null, 0)).toBe(false);
  });
  it("shows a two-step journey without email for the owner email-exempt wallet", () => {
    render(<BovedaSessionContext.Provider value={{ ...base, walletAddress: "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91", advancedSetup: { needsKey: false, needsEmail: false }, security }}><AdvancedJourneyWelcome onActivate={vi.fn()} /></BovedaSessionContext.Provider>);
    expect(screen.getByText("Dos pasos para tu primera bóveda")).toBeInTheDocument();
    expect(screen.queryByText("Vincula tu email")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Activar mi reserva" })).toBeEnabled();
  });
});
