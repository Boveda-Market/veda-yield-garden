import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { BitcoinJourneyWelcome } from "@/components/wallet-journey";
import { peekPendingDeposit, savePendingDeposit } from "@/lib/resume-deposit";
import { readWalletJourney, saveWalletJourney } from "@/lib/wallet-journey";

vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: (props: { to: string; children?: ReactNode }) => <a href={props.to}>{props.children}</a>,
}));

describe("Comenzar de nuevo en la tarjeta de Sofía", () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); });
  afterEach(() => cleanup());

  it("offers the restart once a previous draft exists and clears it without authorizing anything", () => {
    savePendingDeposit({ vaultId: "btc", amount: "20" });
    saveWalletJourney("deposit");
    const openBitcoin = vi.fn();
    render(<BitcoinJourneyWelcome onOpenBitcoin={openBitcoin} />);
    expect(peekPendingDeposit()).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Comenzar de nuevo/ }));
    expect(peekPendingDeposit()).toBeNull();
    expect(readWalletJourney()).toBe("catalog");
    expect(screen.getByRole("dialog", { name: "Tour con Sofía" })).toBeInTheDocument();
    expect(openBitcoin).not.toHaveBeenCalled();
  });

  it("hides the restart for a first-time visitor with no draft", () => {
    render(<BitcoinJourneyWelcome onOpenBitcoin={vi.fn()} />);
    expect(screen.queryByRole("button", { name: /Comenzar de nuevo/ })).toBeNull();
  });
});
