import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const nav = vi.hoisted(() => ({ go: vi.fn() }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: true, userId: "account-a", externalWallet: false }) }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => nav.go }));
vi.mock("@/components/strategy-deposit", () => ({ StrategyDeposit: () => null }));
vi.mock("@/components/deposit-simulation", () => ({ DepositSimulation: () => null }));
vi.mock("@/components/first-play-journey", () => ({ FirstPlayFunding: ({ draft, returned }: { draft: { amount: string }; returned?: boolean }) => <p>{returned ? "fondos de regreso" : "fondos"} ${draft.amount}</p> }));
import { ResumeDepositHost } from "@/components/resume-deposit-host";
import { peekResumePlay, saveResumePlay } from "@/lib/resume-deposit";

const play = { market: "BTC", window: "5m", side: "up" as const, amount: "5", followLiveRound: true, baseline: "0" };
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); nav.go.mockClear(); });
afterEach(cleanup);

describe("Doble o Nada play after buying dollars", () => {
  // The funds card checks the play amount plus the operations reserve before it sends the person to the round.
  it("opens the same play's funds check once the new dollars arrive, even while vaults are still being read", async () => {
    saveResumePlay(play);
    render(<ResumeDepositHost wallet="wallet" usdc={6_000_000n} checkedAt={1} positionsComplete={false} vaultIds={[]} onClose={() => {}} />);
    expect(await screen.findByText("fondos de regreso $5")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(nav.go).not.toHaveBeenCalled();
    expect(peekResumePlay()?.amount).toBe("5");
  });
  it("shows the wait while the dollars are still arriving, without leaving Billetera", () => {
    saveResumePlay(play);
    render(<ResumeDepositHost wallet="wallet" usdc={0n} checkedAt={1} positionsComplete={false} vaultIds={[]} onClose={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Esperando tus USDC para tu jugada");
    expect(nav.go).not.toHaveBeenCalled();
  });
  it("does nothing without a saved play", () => {
    render(<ResumeDepositHost wallet="wallet" usdc={6_000_000n} checkedAt={1} positionsComplete={false} vaultIds={[]} onClose={() => {}} />);
    expect(nav.go).not.toHaveBeenCalled();
  });
});
