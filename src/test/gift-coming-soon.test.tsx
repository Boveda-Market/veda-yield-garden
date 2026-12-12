import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const session = { ready: true, authenticated: true, security: { email: "friend@example.com" } };
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => session }));
vi.mock("@/components/vault-gifts-admin", () => ({ VaultGiftsAdmin: () => <p>flujo real</p> }));

import { WalletGiftPreview } from "@/components/wallet-gift-preview";

describe("Regala una Bóveda para todos", () => {
  it("other accounts see the banner and a coming-soon card, never the real flow", () => {
    render(<WalletGiftPreview banner />);
    fireEvent.click(screen.getByRole("button", { name: "Regala una Bóveda" }));
    expect(screen.getByText(/Muy pronto podrás enviar tu primera Bóveda/)).toBeTruthy();
    expect(screen.queryByText("flujo real")).toBeNull();
  });
});
