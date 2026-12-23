import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";
import { FirstDepositSteps } from "@/components/first-deposit-steps";
import { ResumeDepositHost } from "@/components/resume-deposit-host";
import { SofiaGuide } from "@/components/sofia-guide";
import { VAULTS } from "@/lib/vaults";
import { savePendingDeposit, saveResumeDeposit } from "@/lib/resume-deposit";
import { saveWalletJourney } from "@/lib/wallet-journey";

const mock = vi.hoisted(() => ({ navigate: vi.fn(), deposit: vi.fn(), buy: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mock.navigate }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: (props: { resume: { vaultId: string; amount: string }; needMicro: bigint; label: string; disabled?: boolean }) => <button disabled={props.disabled} onClick={() => mock.buy(props)}>{props.label}</button> }));
vi.mock("@/components/deposit-simulation", () => ({ DepositSimulation: (props: { initialAmount: string; vault: { id: string } }) => { mock.deposit(props); return <output aria-label="Restored amount">{props.vault.id}:{props.initialAmount}</output>; } }));
vi.mock("@/components/strategy-deposit", () => ({ StrategyDeposit: () => null }));
vi.mock("@/components/deposit-autopilot", () => ({ DepositAutopilot: () => null }));
vi.mock("@/lib/strategy-flow", () => ({ readStrategyJournal: () => null }));
const session: BovedaSession = { ready: true, authenticated: true, userId: "did:privy:test", label: "Test", walletAddress: "test-wallet", error: null, beginnerGuides: true, login: vi.fn(), logout: vi.fn(), signAndSend: vi.fn() };
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
const flight = () => act(() => { vi.advanceTimersByTime(620); });
describe("Bitcoin onboarding without financial authority", () => {
  it("waits for the complete activation quote before showing a total or continuing", () => {
    const vault = VAULTS.find((v) => v.id === "btc");
    if (!vault) throw new Error("Missing Bitcoin vault");
    const props = { vault, amount: "20", setAmount: vi.fn(), onClose: vi.fn() };
    const view = render(<BovedaSessionContext.Provider value={session}><FirstDepositSteps {...props} quoteState="loading" /></BovedaSessionContext.Provider>);
    expect(screen.getByRole("status")).toHaveTextContent("Calculando la reserva de operaciones…");
    expect(screen.queryByText("$20.00", { exact: true })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Continuar$/ })).toBeDisabled();
    view.rerender(<BovedaSessionContext.Provider value={session}><FirstDepositSteps {...props} reserve={3_970_000n} quoteState="ready" /></BovedaSessionContext.Provider>);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("$23.97", { exact: true })).toBeVisible();
    expect(screen.queryByText("Cargo de activación")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Continuar$/ })).toBeEnabled();
  });
  it("keeps continuation blocked after a quote failure and offers retry", () => {
    const vault = VAULTS.find((v) => v.id === "btc");
    if (!vault) throw new Error("Missing Bitcoin vault");
    const retry = vi.fn();
    render(<BovedaSessionContext.Provider value={session}><FirstDepositSteps vault={vault} amount="20" setAmount={vi.fn()} quoteState="error" onRetry={retry} onClose={vi.fn()} /></BovedaSessionContext.Provider>);
    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos cargar la cotización");
    expect(screen.getByRole("button", { name: /^Continuar$/ })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(retry).toHaveBeenCalledOnce();
    expect(mock.buy).not.toHaveBeenCalled();
  });
  it("opens and closes reserve help without changing the funding amount or signing", () => {
    const vault = VAULTS.find((v) => v.id === "btc");
    if (!vault) throw new Error("Missing Bitcoin vault");
    render(<BovedaSessionContext.Provider value={session}><FirstDepositSteps vault={vault} amount="20" setAmount={vi.fn()} reserve={3_970_000n} onClose={vi.fn()} /></BovedaSessionContext.Provider>);
    fireEvent.click(screen.getByRole("button", { name: "Reserva de operaciones. ¿Qué significa?" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("otra cubre pequeños gastos de operaciones que no se devuelven");
    fireEvent.click(screen.getByRole("button", { name: /^Cerrar$/ }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("$23.97", { exact: true })).toBeVisible();
    expect(session.signAndSend).not.toHaveBeenCalled();
  });
  it.each([0n, 3_970_000n])("continues to funding after a verified account is ready, retaining $20 with reserve %s", (reserve) => {
    const vault = VAULTS.find((v) => v.id === "btc");
    if (!vault) throw new Error("Missing Bitcoin vault");
    saveWalletJourney("deposit");
    const bitcoin = vault;
    function Form() { const [amount, setAmount] = useState("20"); return <BovedaSessionContext.Provider value={session}><FirstDepositSteps vault={bitcoin} amount={amount} setAmount={setAmount} reserve={reserve} onClose={vi.fn()} /></BovedaSessionContext.Provider>; }
    render(<Form />); flight();
    expect(session.signAndSend).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" })); flight();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" })); flight();
    fireEvent.click(screen.getByRole("button", { name: "Seguir explorando" }));
    fireEvent.click(screen.getByRole("button", { name: /^Continuar$/ })); flight();
    expect(screen.queryByText("Compra dólares o tráelos desde otra app. Cuando lleguen, revisarás una cotización nueva para abrir tu bóveda.")).not.toBeInTheDocument();
    expect(mock.buy).toHaveBeenCalledWith(expect.objectContaining({ resume: { vaultId: "btc", amount: "20" }, needMicro: reserve === 0n ? 20_000_000n : 23_970_000n }));
    expect(session.signAndSend).not.toHaveBeenCalled();
  });
  it("restores the selected Bitcoin amount when a ready wallet reaches Billetera", () => {
    savePendingDeposit({ vaultId: "btc", amount: "20" });
    render(<BovedaSessionContext.Provider value={session}><ResumeDepositHost wallet="test-wallet" usdc={0n} checkedAt={1} onClose={vi.fn()} /></BovedaSessionContext.Provider>);
    expect(screen.getByLabelText("Restored amount")).toHaveTextContent("btc:20");
    expect(mock.deposit).toHaveBeenCalledWith(expect.objectContaining({ wallet: "test-wallet", initialAmount: "20", resumed: true }));
  });
  it("waits for new funds before returning to the live Bitcoin deposit sheet", () => {
    saveResumeDeposit({ vaultId: "btc", amount: "20", baseline: "0" });
    const view = render(<BovedaSessionContext.Provider value={session}><ResumeDepositHost wallet="test-wallet" usdc={0n} checkedAt={1} onClose={vi.fn()} /></BovedaSessionContext.Provider>);
    expect(mock.deposit).not.toHaveBeenCalled();
    view.rerender(<BovedaSessionContext.Provider value={session}><ResumeDepositHost wallet="test-wallet" usdc={25_000_000n} checkedAt={2} onClose={vi.fn()} /></BovedaSessionContext.Provider>);
    expect(screen.getByLabelText("Restored amount")).toHaveTextContent("btc:20");
    expect(session.signAndSend).not.toHaveBeenCalled();
  });
  it("finishing a guide may open a product but never triggers its authorization", () => {
    const open = vi.fn(), authorize = vi.fn();
    render(<SofiaGuide autoStart stage="card" steps={[{ target: "button[data-product]", es: "Conoce Bitcoin.", en: "Explore Bitcoin." }]} onFinish={open} finishLabel="Open Bitcoin"><button data-product onClick={authorize}>Authorize</button></SofiaGuide>);
    flight(); fireEvent.click(screen.getByRole("button", { name: "Open Bitcoin" }));
    expect(open).toHaveBeenCalledOnce(); expect(authorize).not.toHaveBeenCalled();
  });
});