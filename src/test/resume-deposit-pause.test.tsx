import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/components/coinbase-delay-notice", () => ({ CoinbaseDelayNotice: () => <p>Coinbase reporta demoras</p> }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: true, userId: "account-a", externalWallet: false }) }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/components/strategy-deposit", () => ({ StrategyDeposit: ({ onPause, onClose }: { onPause: () => void; onClose: () => void }) => <div><p>card strategy</p><button onClick={onPause}>close strategy</button><button onClick={onClose}>cancel strategy</button></div> }));
vi.mock("@/components/deposit-simulation", () => ({ DepositSimulation: ({ vault, amount, initialAmount, autoContinue, onPause, onClose }: { vault: { name: string }; amount?: string; initialAmount?: string; autoContinue?: boolean; onPause: () => void; onClose: () => void }) => <div><p>card {vault.name}</p><p>chosen {initialAmount ?? amount}</p>{autoContinue && <p>automatic {initialAmount ?? amount}</p>}<button onClick={onPause}>close</button><button onClick={onClose}>cancel</button></div> }));
import { ResumeDepositHost } from "@/components/resume-deposit-host";
import { peekPendingDeposit, peekResumeDeposit, resumeDepositInTab, saveResumeDeposit, saveResumePlay, savePendingDeposit, syncDepositAccount } from "@/lib/resume-deposit";
import { readWalletJourney, saveWalletJourney, startFreshBitcoinDeposit } from "@/lib/wallet-journey";
import { rememberCoinbaseDeposit } from "@/lib/deposit-funding";

const host = () => <ResumeDepositHost wallet="wallet" usdc={18_418_243n} checkedAt={1} onClose={() => {}} idle={<p>Activa tu cuenta</p>} />;
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); resumeDepositInTab(); });
afterEach(cleanup);
describe("pending first deposit survives closing and reloading", () => {
  it.each([0n, 210_000n, 18_418_243n])("explicit activation replaces the paused old amount with $10 at balance %s", (usdc) => {
    syncDepositAccount("account-a");
    saveResumeDeposit({ vaultId: "btc", amount: "5" });
    const props = { wallet: "wallet", usdc, checkedAt: 1, positionsComplete: true, onClose: () => {} };
    const view = render(<ResumeDepositHost {...props} depositRequest={0} />);
    if (usdc >= 500_000n) fireEvent.click(screen.getByRole("button", { name: "close" }));
    expect(startFreshBitcoinDeposit("wallet")).toBe(true);
    view.rerender(<ResumeDepositHost {...props} depositRequest={1} />);
    expect(screen.getByText("chosen 10")).toBeVisible();
    expect(screen.queryByText("chosen 5")).not.toBeInTheDocument();
    expect(screen.queryByText("Sigamos donde te quedaste")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(peekResumeDeposit()).toBeNull();
    expect(peekPendingDeposit()?.amount).toBe("10");
  });
  it("does not replace an already open deposit card on a duplicate activation request", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "5" });
    const props = { wallet: "wallet", usdc: 20_000_000n, checkedAt: 1, positionsComplete: true, onClose: () => {} };
    const view = render(<ResumeDepositHost {...props} depositRequest={0} />);
    view.rerender(<ResumeDepositHost {...props} depositRequest={1} />);
    expect(screen.getByText("chosen 5")).toBeVisible();
    expect(peekResumeDeposit()?.amount).toBe("5");
  });
  it("opens the $10 amount directly after activation with unchanged balances", () => {
    syncDepositAccount("account-a");
    const props = { wallet: "wallet", usdc: 0n, checkedAt: 1, positionsComplete: true, onClose: () => {} };
    const view = render(<ResumeDepositHost {...props} depositRequest={0} />);
    expect(screen.queryByText("chosen 10")).not.toBeInTheDocument();
    savePendingDeposit({ vaultId: "btc", amount: "10" });
    view.rerender(<ResumeDepositHost {...props} depositRequest={1} />);
    expect(screen.getByText("chosen 10")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Comenzar" })).not.toBeInTheDocument();
  });
  it("keeps the chosen amount and enables continuation only after new Coinbase funds arrive", () => {
    syncDepositAccount("account-a");
    saveResumeDeposit({ vaultId: "btc", amount: "20", baseline: "590000" });
    rememberCoinbaseDeposit("account-a", "wallet", "btc", "20");
    const view = render(<ResumeDepositHost wallet="wallet" usdc={590_000n} checkedAt={1} onClose={() => {}} />);
    expect(screen.getByRole("dialog")).toHaveTextContent("Recibiendo tus USDC");
    expect(screen.getByRole("list", { name: "Progreso del depósito" }).querySelector('[aria-current="step"]')).toHaveTextContent("Recibiendo tus USDC");
    expect(screen.queryByText("automatic 20")).not.toBeInTheDocument();
    view.rerender(<ResumeDepositHost wallet="wallet" usdc={18_418_243n} checkedAt={2} onClose={() => {}} />);
    expect(screen.getByText("automatic 20")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Volver a intentar" })).not.toBeInTheDocument();
  });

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


describe("stale mobile reminder recovery", () => {
  it("shows neither the visitor deposit nor its reminder when an existing account signs in", () => {
    savePendingDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit");
    syncDepositAccount("account-a", undefined, Date.now() - 86_400_000);
    render(<ResumeDepositHost wallet="wallet" usdc={210_000n} checkedAt={1} positionsComplete vaultIds={[]} onClose={() => {}} idle={<p>Normal wallet</p>} />);
    expect(screen.queryByText("card Bóveda Bitcoin")).not.toBeInTheDocument();
    expect(screen.queryByText("Sigamos donde te quedaste")).not.toBeInTheDocument();
    expect(screen.getByText("Normal wallet")).toBeVisible();
  });
  it("waits for a confirmed balance instead of opening an unavailable quote", () => {
    savePendingDeposit({ vaultId: "btc", amount: "20" });
    const view = render(<ResumeDepositHost wallet="wallet" usdc={undefined} checkedAt={0} positionsComplete vaultIds={[]} onClose={() => {}} />);
    expect(screen.queryByText("card Bóveda Bitcoin")).not.toBeInTheDocument();
    view.rerender(<ResumeDepositHost wallet="wallet" usdc={20_000_000n} checkedAt={1} positionsComplete vaultIds={[]} onClose={() => {}} />);
    expect(screen.getByText("card Bóveda Bitcoin")).toBeVisible();
  });
  it("does not open a first deposit when a complete read already shows that vault", () => {
    syncDepositAccount("account-a"); savePendingDeposit({ vaultId: "btc", amount: "20" });
    render(<ResumeDepositHost wallet="wallet" usdc={210_000n} checkedAt={1} positionsComplete vaultIds={["btc"]} onClose={() => {}} idle={<p>Normal wallet</p>} />);
    expect(screen.queryByText("card Bóveda Bitcoin")).not.toBeInTheDocument();
    expect(screen.queryByText("Sigamos donde te quedaste")).not.toBeInTheDocument(); expect(screen.getByText("Normal wallet")).toBeVisible();
  });
  it("waits for positions to finish loading before deciding to reopen a saved opening", () => {
    savePendingDeposit({ vaultId: "btc", amount: "20" });
    const view = render(<ResumeDepositHost wallet="wallet" usdc={20_000_000n} checkedAt={1} positionsComplete={false} vaultIds={[]} onClose={() => {}} />);
    expect(screen.queryByText("card Bóveda Bitcoin")).not.toBeInTheDocument();
    view.rerender(<ResumeDepositHost wallet="wallet" usdc={20_000_000n} checkedAt={2} positionsComplete vaultIds={["btc"]} onClose={() => {}} />);
    expect(screen.queryByText("card Bóveda Bitcoin")).not.toBeInTheDocument();
  });
  it("does not auto-open a failed quote with $0.21, but permits deliberate continuation without claiming the deposit is funded", () => {
    savePendingDeposit({ vaultId: "btc", amount: "20" });
    render(<ResumeDepositHost wallet="wallet" usdc={210_000n} checkedAt={1} onClose={() => {}} />);
    expect(screen.queryByText("card Bóveda Bitcoin")).not.toBeInTheDocument();
    expect(screen.getByText("Tu depósito en Bóveda Bitcoin quedó pendiente.")).toBeVisible();
    expect(screen.queryByText(/Tu dinero sigue en Billetera/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Continuar/ })); expect(screen.getByText("card Bóveda Bitcoin")).toBeVisible();
  });
  it("shows no reminder after account switch even if the old account paused it", () => {
    syncDepositAccount("account-a"); saveResumeDeposit({ vaultId: "btc", amount: "20" });
    const view = render(<ResumeDepositHost key="wallet-a" wallet="wallet-a" usdc={20_000_000n} checkedAt={1} onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "close" }));
    syncDepositAccount("account-b");
    view.rerender(<ResumeDepositHost key="wallet-b" wallet="wallet-b" usdc={20_000_000n} checkedAt={1} onClose={() => {}} idle={<p>Normal wallet</p>} />);
    expect(screen.queryByText("Sigamos donde te quedaste")).not.toBeInTheDocument(); expect(screen.getByText("Normal wallet")).toBeVisible();
  });
});

describe("waiting for Coinbase dollars is never a dead end", () => {
  const waiting = () => render(<ResumeDepositHost wallet="wallet" usdc={0n} checkedAt={1} onClose={() => {}} idle={<p>Activa tu cuenta</p>} />);
  it("minimizes the wait without losing the vault, amount, baseline or journey and restores progress", () => {
    syncDepositAccount("account-a");
    saveResumeDeposit({ vaultId: "btc", amount: "10", baseline: "98" }); saveWalletJourney("deposit");
    waiting();
    fireEvent.click(screen.getByRole("button", { name: "Seguir explorando" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("minimized-deposit-wait")).toHaveTextContent("Esperando tus USDC para Bóveda Bitcoin.");
    expect(screen.getByText("Coinbase reporta demoras")).toBeVisible();
    expect(peekResumeDeposit()).toMatchObject({ vaultId: "btc", amount: "10", baseline: "98" });
    expect(readWalletJourney()).toBe("deposit");
    expect(screen.queryByText("Activa tu cuenta")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ver progreso" }));
    expect(screen.getByRole("dialog")).toBeVisible();
  });
  it("the X minimizes and new funds resume the chosen deposit without another purchase", () => {
    syncDepositAccount("account-a");
    saveResumeDeposit({ vaultId: "btc", amount: "10", baseline: "98" });
    const props = { wallet: "wallet", checkedAt: 1, onClose: () => {} };
    const view = render(<ResumeDepositHost {...props} usdc={98n} />);
    fireEvent.click(screen.getByRole("button", { name: "Minimizar" }));
    view.rerender(<ResumeDepositHost {...props} usdc={98n} checkedAt={2} />);
    expect(screen.getByTestId("minimized-deposit-wait")).toBeVisible();
    view.rerender(<ResumeDepositHost {...props} usdc={10_000_098n} checkedAt={3} />);
    expect(screen.getByText("chosen 10")).toBeVisible();
    expect(screen.queryByTestId("minimized-deposit-wait")).not.toBeInTheDocument();
    expect(peekResumeDeposit()?.amount).toBe("10");
  });
  it("stays minimized after navigating away and back; a fresh app load restores the wait", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "10", baseline: "0" });
    const first = waiting();
    fireEvent.click(screen.getByRole("button", { name: "Seguir explorando" }));
    first.unmount();
    const second = waiting();
    expect(screen.getByTestId("minimized-deposit-wait")).toBeVisible();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    second.unmount(); resumeDepositInTab();
    waiting();
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(peekResumeDeposit()?.amount).toBe("10");
  });
  it("only explicit Descartar espera discards a minimized wait", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "10", baseline: "0" });
    waiting();
    fireEvent.click(screen.getByRole("button", { name: "Seguir explorando" }));
    fireEvent.click(screen.getByRole("button", { name: "Descartar espera" }));
    expect(peekResumeDeposit()).toBeNull();
    expect(screen.queryByTestId("minimized-deposit-wait")).not.toBeInTheDocument();
    expect(screen.getByText("Activa tu cuenta")).toBeVisible();
  });
  it.each(["deposit", "play"])("Cancelar hides the %s wait across navigation, preserving the draft until reload", (kind) => {
    if (kind === "deposit") { saveResumeDeposit({ vaultId: "btc", amount: "10", baseline: "0" }); saveWalletJourney("deposit"); }
    else saveResumePlay({ market: "btc", window: "5m", side: "up", amount: "5", baseline: "0" });
    const first = waiting();
    fireEvent.click(screen.getByRole("button", { name: /^Cancelar$/ }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Activa tu cuenta")).toBeVisible();
    if (kind === "deposit") { expect(peekResumeDeposit()?.amount).toBe("10"); expect(readWalletJourney()).toBe("deposit"); }
    first.unmount();
    const second = waiting();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    second.unmount(); resumeDepositInTab(); // a fresh app load resets display-only dismissal
    waiting();
    expect(screen.getByRole("status")).toHaveTextContent("Esperando tus USDC");
    fireEvent.click(screen.getByRole("button", { name: /^Descartar espera$/ }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    cleanup(); resumeDepositInTab(); waiting();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("keeps Doble o Nada's existing inline wait, without a vault sequence or a deposit retry", () => {
    saveResumePlay({ market: "btc", window: "5m", side: "up", amount: "5", baseline: "0" });
    waiting();
    expect(screen.getByText("Coinbase reporta demoras")).toBeVisible();
    expect(screen.getByText(/Cancelar oculta el aviso hasta que recargues/)).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Esperando tus USDC para tu jugada");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Progreso del depósito" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Volver a intentar" })).not.toBeInTheDocument();
  });
  it("shows the additional-deposit sequence while funds are still arriving, without a competing activation card", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "5", position: "existing-position", baseline: "0" });
    waiting();
    expect(screen.getByRole("dialog")).toHaveTextContent("Añadiendo fondos a tu bóveda…");
    expect(screen.getByRole("list", { name: "Progreso del depósito" })).toHaveTextContent("Verificando tu reserva");
    expect(screen.getByRole("list", { name: "Progreso del depósito" })).toHaveTextContent("Añadiendo tu depósito");
    expect(screen.queryByText("Activa tu cuenta")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cerrar" })).not.toBeInTheDocument();
    expect(peekResumeDeposit()?.position).toBe("existing-position");
  });
  it("«Descartar espera» discards the abandoned purchase and brings back the normal Billetera cards", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "5", baseline: "0" }); saveWalletJourney("deposit");
    waiting();
    expect(screen.getByText("Coinbase reporta demoras")).toBeVisible();
    expect(screen.getByText(/Cancelar oculta el aviso hasta que recargues/)).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Esperando tus USDC para Bóveda Bitcoin");
    fireEvent.click(screen.getByRole("button", { name: "Descartar espera" }));
    expect(peekResumeDeposit()).toBeNull(); expect(readWalletJourney()).toBeNull();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("Activa tu cuenta")).toBeVisible();
  });
  it("«Volver a intentar» reopens the same deposit card with the chosen amount, keeping the intent", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "5", baseline: "0" });
    waiting();
    fireEvent.click(screen.getByRole("button", { name: "Volver a intentar" }));
    expect(screen.getByText("card Bóveda Bitcoin")).toBeVisible();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("chosen 5")).toBeVisible();
    expect(peekResumeDeposit()?.amount).toBe("5");
  });
});
