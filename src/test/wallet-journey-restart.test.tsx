import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { VaultCatalogWelcome } from "@/components/wallet-journey";
import { peekPendingDeposit, savePendingDeposit } from "@/lib/resume-deposit";
import { readWalletJourney, saveWalletJourney } from "@/lib/wallet-journey";

vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: (props: { to: string; children?: ReactNode }) => <a href={props.to}>{props.children}</a>,
}));
vi.mock("@/components/app-tour", () => ({
  SofiaTour: ({ open, onClose, onFinish }: { open: boolean; onClose: () => void; onFinish?: () => void }) => open ? <button aria-label="Complete tour" onClick={() => { onClose(); onFinish?.(); }}>Finish</button> : null,
}));

describe("Free catalog exploration and explicit Bitcoin handoff", () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); });
  afterEach(() => cleanup());

  it("completes and restarts the free tour without selecting Bitcoin or creating a deposit", () => {
    const openBitcoin = vi.fn();
    render(<VaultCatalogWelcome onOpenBitcoin={openBitcoin} />);
    for (let i = 0; i < 2; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Hacer el tour con Sofía" }));
      fireEvent.click(screen.getByRole("button", { name: "Complete tour" }));
    }
    expect(openBitcoin).not.toHaveBeenCalled();
    expect(peekPendingDeposit()).toBeNull();
    expect(readWalletJourney()).toBeNull();
  });

  it("preserves an existing deposit while freely exploring the catalog", () => {
    savePendingDeposit({ vaultId: "trump", amount: "50" });
    saveWalletJourney("deposit");
    const openBitcoin = vi.fn();
    render(<VaultCatalogWelcome onOpenBitcoin={openBitcoin} />);
    fireEvent.click(screen.getByRole("button", { name: "Hacer el tour con Sofía" }));
    fireEvent.click(screen.getByRole("button", { name: "Complete tour" }));
    expect(peekPendingDeposit()).toMatchObject({ vaultId: "trump", amount: "50" });
    expect(readWalletJourney()).toBe("deposit");
    expect(openBitcoin).not.toHaveBeenCalled();
  });

  it("opens Bitcoin once only after the explicit reserve-guide handoff", () => {
    saveWalletJourney("catalog");
    const openBitcoin = vi.fn();
    const view = render(<VaultCatalogWelcome onOpenBitcoin={openBitcoin} />);
    view.rerender(<VaultCatalogWelcome onOpenBitcoin={() => openBitcoin()} />);
    expect(openBitcoin).toHaveBeenCalledOnce();
    expect(peekPendingDeposit()).toBeNull();
    expect(readWalletJourney()).toBe("catalog");
  });
});
