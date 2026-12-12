import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentProps, ReactNode } from "react";
import { EmailLoginSheet } from "@/components/email-login-sheet";
import { rememberPasskey } from "@/lib/passkey-device";

vi.mock("@/components/ui/action-sheet", () => ({
  ActionSheetContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/ui/input-otp", () => ({
  InputOTP: ({
    value,
    onChange,
    onComplete,
    disabled,
  }: {
    value: string;
    onChange: (code: string) => void;
    onComplete: (code: string) => void;
    disabled: boolean;
  }) => (
    <input
      aria-label="test-code"
      value={value}
      disabled={disabled}
      onChange={(event) => {
        onChange(event.target.value);
        if (event.target.value.length === 6) onComplete(event.target.value);
      }}
    />
  ),
  InputOTPGroup: () => null,
  InputOTPSlot: () => null,
}));
vi.mock("@/lib/passkey-device", () => ({ rememberPasskey: vi.fn() }));

type Security = ComponentProps<typeof EmailLoginSheet>["security"];
const platformAuthenticator = vi.fn<() => Promise<boolean>>();
const makeSecurity = (overrides: Partial<Security> = {}): Security => ({
  passkeyCount: 0,
  message: null,
  linkPasskey: vi.fn(),
  ...overrides,
});

beforeEach(() => {
  platformAuthenticator.mockResolvedValue(true);
  Object.defineProperty(window, "PublicKeyCredential", {
    configurable: true,
    value: { isUserVerifyingPlatformAuthenticatorAvailable: platformAuthenticator },
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const start = async (
  sendCode = vi.fn().mockResolvedValue(undefined),
  loginWithCode = vi.fn().mockResolvedValue(undefined),
  security = makeSecurity(),
) => {
  const close = vi.fn();
  const view = render(
    <EmailLoginSheet
      open
      onOpenChange={close}
      sendCode={sendCode}
      loginWithCode={loginWithCode}
      authenticated={false}
      security={security}
    />,
  );
  const authenticate = (nextSecurity = security) =>
    view.rerender(
      <EmailLoginSheet
        open
        onOpenChange={close}
        sendCode={sendCode}
        loginWithCode={loginWithCode}
        authenticated
        security={nextSecurity}
      />,
    );
  fireEvent.change(screen.getByLabelText("Correo electrónico"), {
    target: { value: "reader@example.com" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Enviar código de acceso" }));
  await screen.findByLabelText("test-code");
  return { sendCode, loginWithCode, close, security, authenticate };
};

const verify = async () => {
  fireEvent.change(screen.getByLabelText("test-code"), { target: { value: "123456" } });
  await waitFor(() => expect(screen.getByLabelText("test-code")).toBeDisabled());
};

describe("email login delegates trust to Privy", () => {
  it("focuses the email field when the visitor explicitly opens email access", async () => {
    render(
      <EmailLoginSheet
        open
        onOpenChange={vi.fn()}
        sendCode={vi.fn()}
        loginWithCode={vi.fn()}
        authenticated={false}
        security={makeSecurity()}
      />,
    );
    await waitFor(() => expect(screen.getByLabelText("Correo electrónico")).toHaveFocus());
  });
  it("sends the address through the official send callback", async () => {
    const { sendCode } = await start();
    expect(sendCode).toHaveBeenCalledExactlyOnceWith({ email: "reader@example.com" });
  });
  it("verifies six digits once, not partial codes, and never grants a local session", async () => {
    const { loginWithCode, close } = await start();
    fireEvent.change(screen.getByLabelText("test-code"), { target: { value: "12345" } });
    expect(loginWithCode).not.toHaveBeenCalled();
    await verify();
    await waitFor(() => expect(loginWithCode).toHaveBeenCalledExactlyOnceWith({ code: "123456" }));
    expect(close).not.toHaveBeenCalled();
  });
  it("permits retry after Privy rejects a code", async () => {
    const loginWithCode = vi
      .fn()
      .mockRejectedValueOnce(new Error("invalid"))
      .mockResolvedValueOnce(undefined);
    await start(vi.fn().mockResolvedValue(undefined), loginWithCode);
    fireEvent.change(screen.getByLabelText("test-code"), { target: { value: "111111" } });
    await waitFor(() => expect(screen.getByLabelText("test-code")).not.toBeDisabled());
    fireEvent.change(screen.getByLabelText("test-code"), { target: { value: "222222" } });
    await waitFor(() => expect(loginWithCode).toHaveBeenNthCalledWith(2, { code: "222222" }));
  });
});

describe("optional biometric invitation after verified email access", () => {
  it("offers fingerprint setup only after Privy confirms authentication", async () => {
    const { authenticate, close } = await start();
    await verify();
    expect(screen.queryByText("¡Cuenta verificada!")).not.toBeInTheDocument();
    authenticate();
    expect(await screen.findByText("¡Cuenta verificada!")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Activar huella / Face ID" })).toBeEnabled();
    expect(close).not.toHaveBeenCalled();
  });
  it("uses the official linking action and enters after the passkey is really linked", async () => {
    const linkPasskey = vi.fn();
    const { authenticate, close, security } = await start(
      undefined,
      undefined,
      makeSecurity({ linkPasskey }),
    );
    await verify();
    authenticate();
    fireEvent.click(await screen.findByRole("button", { name: "Activar huella / Face ID" }));
    expect(linkPasskey).toHaveBeenCalledOnce();
    expect(close).not.toHaveBeenCalled();
    authenticate(makeSecurity({ linkPasskey, passkeyCount: 1 }));
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    expect(rememberPasskey).toHaveBeenCalledOnce();
    expect(security.passkeyCount).toBe(0);
  });
  it("lets the person continue without enrolling a fingerprint", async () => {
    const { authenticate, close } = await start();
    await verify();
    authenticate();
    fireEvent.click(await screen.findByRole("button", { name: "Continuar sin huella" }));
    expect(close).toHaveBeenCalledWith(false);
    expect(rememberPasskey).not.toHaveBeenCalled();
  });
  it("continues directly when the device has no compatible biometric sensor", async () => {
    platformAuthenticator.mockResolvedValue(false);
    const { authenticate, close } = await start();
    await verify();
    authenticate();
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    expect(screen.queryByText("¡Cuenta verificada!")).not.toBeInTheDocument();
  });
  it("continues directly and remembers a passkey the account already had", async () => {
    const { authenticate, close } = await start(
      undefined,
      undefined,
      makeSecurity({ passkeyCount: 1 }),
    );
    await verify();
    authenticate();
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    expect(rememberPasskey).toHaveBeenCalledOnce();
    expect(screen.queryByText("¡Cuenta verificada!")).not.toBeInTheDocument();
  });
});
