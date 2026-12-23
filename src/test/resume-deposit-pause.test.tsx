import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/components/strategy-deposit", () => ({ StrategyDeposit: ({ onPause, onClose }: { onPause: () => void; onClose: () => void }) => <div><p>card strategy</p><button onClick={onPause}>close strategy</button><button onClick={onClose}>cancel strategy</button></div> }));
vi.mock("@/components/deposit-simulation", () => ({ DepositSimulation: ({ vault, onPause, onClose }: { vault: { name: string }; onPause: () => void; onClose: () => void }) => <div><p>card {vault.name}</p><button onClick={onPause}>close</button><button onClick={onClose}>cancel</button></div> }));
import { ResumeDepositHost } from "@/components/resume-deposit-host";
import { peekResumeDeposit, resumeDepositInTab, saveResumeDeposit } from "@/lib/resume-deposit";
import { readWalletJourney, saveWalletJourney } from "@/lib/wallet-journey";

const host = () => <ResumeDepositHost wallet="wallet" usdc={18_418_243n} checkedAt={1} onClose={() => {}} idle={<p>Activa tu cuenta</p>} />;
beforeEach(() => { localStorage.clear(); resumeDepositInTab(); });
afterEach(cleanup);
describe("pending first deposit survives closing and reloading", () => {
  it("keeps the vault, the tour stage and hides the loose activation card after closing; a reload reopens the same card", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit");
    const first = render(host());
    expect(screen.getByText("card Bóveda Bitcoin")).toBeVisible();
    expect(screen.queryByText("Activa tu cuenta")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "close" }));
    expect(screen.queryByText("card Bóveda Bitcoin")).not.toBeInTheDocument();
    expect(screen.getByText("Sigamos donde te quedaste")).toBeVisible();
    expect(screen.queryByText("Activa tu cuenta")).not.toBeInTheDocument();
    expect(peekResumeDeposit()?.vaultId).toBe("btc"); expect(readWalletJourney()).toBe("deposit");
    fireEvent.click(screen.getByRole("button", { name: /Continuar/ }));
    expect(screen.getByText("card Bóveda Bitcoin")).toBeVisible();
    first.unmount();
    render(host());
    expect(screen.getByText("card Bóveda Bitcoin")).toBeVisible();
  });
  it("explicit cancellation discards the deposit and brings back the normal Billetera cards", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit");
    render(host());
    fireEvent.click(screen.getByRole("button", { name: "cancel" }));
    expect(peekResumeDeposit()).toBeNull(); expect(readWalletJourney()).toBeNull();
    expect(screen.queryByText("Sigamos donde te quedaste")).not.toBeInTheDocument();
    expect(screen.getByText("Activa tu cuenta")).toBeVisible();
  });
  it("stays behind the reminder while moving between screens, reports pending for a distraction-free Billetera, and reopens after a reload", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "20" });
    const onPending = vi.fn();
    const view = () => render(<ResumeDepositHost wallet="wallet" usdc={18_418_243n} checkedAt={1} onClose={() => {}} onPending={onPending} />);
    const first = view();
    expect(onPending).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole("button", { name: "close" }));
    first.unmount();
    const second = view();
    expect(screen.queryByText("card Bóveda Bitcoin")).not.toBeInTheDocument();
    expect(screen.getByText("Sigamos donde te quedaste")).toBeVisible();
    expect(onPending).toHaveBeenLastCalledWith(true);
    second.unmount(); resumeDepositInTab(); // a reload starts a fresh app load
    view();
    expect(screen.getByText("card Bóveda Bitcoin")).toBeVisible();
  });
  it("reports nothing pending when no deposit was left unfinished", () => {
    const onPending = vi.fn();
    render(<ResumeDepositHost wallet="wallet" usdc={18_418_243n} checkedAt={1} onClose={() => {}} onPending={onPending} />);
    expect(onPending).toHaveBeenLastCalledWith(false);
  });
  it("pauses the Bitcoin + TRUMP strategy the same way and discards it only on cancellation", () => {
    saveResumeDeposit({ vaultId: "btc-trump", amount: "20" });
    const view = render(host());
    expect(screen.getByText("card strategy")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "close strategy" }));
    expect(screen.queryByText("card strategy")).not.toBeInTheDocument();
    expect(screen.getByText("Sigamos donde te quedaste")).toBeVisible();
    expect(screen.queryByText("Activa tu cuenta")).not.toBeInTheDocument();
    expect(peekResumeDeposit()?.vaultId).toBe("btc-trump");
    fireEvent.click(screen.getByRole("button", { name: /Continuar/ }));
    fireEvent.click(screen.getByRole("button", { name: "cancel strategy" }));
    expect(peekResumeDeposit()).toBeNull();
    view.unmount();
  });
});
