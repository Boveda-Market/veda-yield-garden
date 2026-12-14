import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const session = { ready: true, authenticated: false, security: { email: "friend@example.com" } };
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => session }));
vi.mock("@/components/vault-gifts-admin", () => ({ VaultGiftsAdmin: () => <p>flujo real</p> }));

import { WalletGiftPreview } from "@/components/wallet-gift-preview";

describe("Regala una reserva personal estratégica para todos", () => {
  it("signed-out visitors see the informational card, never the real flow", () => {
    render(<WalletGiftPreview banner />);
    fireEvent.click(screen.getByRole("button", { name: "Regala una reserva personal estratégica de Bitcoin" }));
    expect(screen.getByText(/Muy pronto podrás enviar la tuya/)).toBeTruthy();
    expect(screen.queryByText("flujo real")).toBeNull();
  });
});
