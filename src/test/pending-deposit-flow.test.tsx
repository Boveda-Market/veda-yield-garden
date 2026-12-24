import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ balance: 18_418_243n as bigint | undefined, charge: 8_880_000n as bigint | undefined, allowed: true, permissionLoading: false, authenticated: false, pilot: vi.fn(), submit: vi.fn() }));
vi.mock("@tanstack/react-start", async (original) => ({ ...(await original<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: () => null }));
vi.mock("@tanstack/react-query", async (original) => ({ ...(await original<object>()), useQuery: ({ queryKey }: { queryKey: string[] }) => ({ data: queryKey[0] === "my-wallet" ? state.balance == null ? undefined : { usdc: state.balance, sol: 0n } : queryKey[0] === "dexscreener-pool-stats" ? {} : { feePct: 0.1 }, isPending: state.balance == null, isError: false, refetch: vi.fn() }) }));
vi.mock("@/lib/session-host", () => ({ useHostedSession: () => null }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: state.authenticated, ready: true, userId: "owner", beginnerGuides: true, autopilot: {}, walletAddress: "wallet" }) }));
vi.mock("@/hooks/use-real-wallet", async (original) => ({ ...(await original<object>()), useRealWallet: () => ({ data: state.balance == null ? undefined : { success: true, data: { sol: "0", usdc: String(Number(state.balance) / 1e6), positions: [], positionsComplete: true } }, isPending: state.balance == null, isError: false, refetch: vi.fn() }) }));
vi.mock("@/hooks/use-activation-quote", () => ({ useActivationQuote: () => ({ data: state.charge == null ? undefined : { charge: state.charge, fee: 5_000_000n }, isPending: state.charge == null, isFetching: false, refetch: vi.fn() }) }));
vi.mock("@/components/sofia-guide", () => ({ SofiaGuide: ({ children }: { children: import("react").ReactNode }) => <div>{children}</div> }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@/components/range-alerts-gate", () => ({ RangeAlertsGate: () => null }));
vi.mock("@/components/deposit-autopilot", async () => { const { useEffect } = await import("react"); return { DepositAutopilot: ({ onAuthorizedChange, onPendingChange }: { onAuthorizedChange: (v: boolean) => void; onPendingChange?: (v: boolean) => void }) => { useEffect(() => { onAuthorizedChange(state.allowed); onPendingChange?.(state.permissionLoading); }, [onAuthorizedChange, onPendingChange]); return null; } }; });
vi.mock("@/components/pilot-deposit", () => ({ PilotDeposit: (props: { amount: string; disabled: boolean; confirmLabel: string; hideAutomaticConfirm?: boolean }) => { state.pilot(props); return props.hideAutomaticConfirm ? null : <button disabled={props.disabled} onClick={() => state.submit(props.amount)}>{props.confirmLabel || "Confirmar y depositar"}</button>; } }));
import { DepositSimulation } from "@/components/deposit-simulation";
import { VAULTS } from "@/lib/vaults";
import { peekPendingDeposit, peekResumeDeposit, resumeDepositInTab, saveResumeDeposit } from "@/lib/resume-deposit";
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: () => <button>Continuar</button> }));
const vault = VAULTS.find(v => v.id === "btc")!;
beforeEach(() => { state.balance = 18_418_243n; state.charge = 8_880_000n; state.allowed = true; state.permissionLoading = false; state.authenticated = false; state.pilot.mockClear(); state.submit.mockClear(); localStorage.clear(); resumeDepositInTab(); });
afterEach(cleanup);
describe("compact funded-deposit integration", () => {
 it("shows preparation instead of the themed review and button while automatic checks load", () => {
  state.authenticated = true; state.charge = undefined;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="5" resumed autoContinue onClose={() => {}} />);
  expect(screen.getByRole("heading", { name: "Preparando tu bóveda…" })).toBeVisible();
  expect(screen.getByText("Esto puede tardar unos minutos. No cierres esta ventana.")).toBeVisible();
  expect(screen.queryByTestId("pending-deposit-quote")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Autorizar depósito" })).not.toBeInTheDocument();
  expect(state.pilot).toHaveBeenLastCalledWith(expect.objectContaining({ amount: "5", disabled: true, autoStart: true }));
 });
 it("does not flash manual review while checking an already granted permission", () => {
  state.authenticated = true; state.allowed = false; state.permissionLoading = true;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="5" resumed autoContinue onClose={() => {}} />);
  expect(screen.getByRole("heading", { name: "Preparando tu bóveda…" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Autorizar depósito" })).not.toBeInTheDocument();
  expect(state.pilot).toHaveBeenLastCalledWith(expect.objectContaining({ disabled: true }));
 });
 it.each(["permission", "funds", "intervention"])("keeps manual review for a real %s requirement", (missing) => {
  state.authenticated = true;
  if (missing === "permission") state.allowed = false;
  if (missing === "funds") state.balance = 9_000_000n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="5" resumed autoContinue onClose={() => {}} />);
  if (missing === "intervention") {
   const props = state.pilot.mock.lastCall![0] as { onInterventionChange: (v: boolean) => void };
   act(() => props.onInterventionChange(true));
  }
  expect(screen.getByTestId("pending-deposit-quote")).toBeVisible();
  expect(screen.getByRole("button", { name: "Autorizar depósito" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "Preparando tu bóveda…" })).not.toBeInTheDocument();
 });

 it.each([["25%", "4.05"], ["50%", "8.1"], ["75%", "12.15"], ["Máx", "16.2"]])("keeps the normal deposit card after choosing %s with a missing reserve", (label, expected) => {
  state.balance = 20_000_000n; state.charge = 3_800_000n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="1" onClose={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: label }));
  expect(screen.getByRole("textbox", { name: "Cantidad ($)" })).toHaveValue(expected);
  expect(screen.getByText("Disponible para depositar")).toBeVisible();
  expect(state.pilot).toHaveBeenLastCalledWith(expect.objectContaining({ amount: expected }));
 });
 it("keeps percentage shortcuts while funding and can return to the normal card with the reserved maximum", () => {
  state.balance = 20_000_000n; state.charge = 3_800_000n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="25" onClose={() => {}} />);
  expect(screen.getByRole("button", { name: "Continuar" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Máx" }));
  expect(screen.getByRole("textbox", { name: "Cantidad ($)" })).toHaveValue("16.2");
  expect(screen.getByText("Disponible para depositar")).toBeVisible();
 });
 it("does not allow percentage shortcuts before the reserve is quoted", () => {
  state.balance = 20_000_000n; state.charge = undefined;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="1" onClose={() => {}} />);
  expect(screen.getByRole("button", { name: "Máx" })).toBeDisabled();
 });
 it("uses the compact review and submits the original chosen amount for the existing activation fitter", () => {
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="10" resumed onClose={() => {}} />);
  expect(screen.getByText("≈ $9.52")).toBeVisible();
  expect(screen.queryByText("Disponible para depositar")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
  expect(state.submit).toHaveBeenCalledExactlyOnceWith("10");
 });
 it("authorizes the balance shown on the card when funding arrived a little short, never more than chosen", () => {
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="20" resumed onClose={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
  expect(state.submit).toHaveBeenCalledExactlyOnceWith("18.418243");
 });
 it("keeps the authorized amount fixed through progress, errors and the receipt", () => {
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="20" resumed onClose={() => {}} />);
  const props = () => state.pilot.mock.lastCall![0] as { amount: string; onBusyChange: (b: boolean) => void; onDoneChange: (d: boolean) => void };
  act(() => props().onBusyChange(true));
  expect(props().amount).toBe("18.418243");
  // The balance drops once the money moves; the amount on screen must not change.
  state.balance = 1_000n;
  act(() => props().onBusyChange(false));
  expect(props().amount).toBe("18.418243");
  act(() => props().onDoneChange(true));
  expect(props().amount).toBe("18.418243");
 });
 it.each(["sol", "met"])("lets a resumed %s deposit be authorized although no permission card reports back", (id) => {
  render(<DepositSimulation vault={VAULTS.find(v => v.id === id)!} wallet="wallet" initialAmount="10" resumed onClose={() => {}} />);
  expect(state.pilot).toHaveBeenLastCalledWith(expect.objectContaining({ vaultId: id, disabled: false }));
 });
 it("keeps authorization open when the reserve is already in the wallet ($0 quote)", () => {
  state.charge = 0n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="10" resumed onClose={() => {}} />);
  expect(screen.getByText("Tu reserva de operaciones ya está lista.")).toBeVisible();
  expect(screen.queryByText(/No pudimos cargar la cotización/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Autorizar depósito" })).toBeEnabled();
 });
 it("drops a sub-cent overage to the available balance instead of offering to buy more", () => {
  state.balance = 5_435_695n; state.charge = 0n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="5.435759" onClose={() => {}} />);
  expect(state.pilot).toHaveBeenLastCalledWith(expect.objectContaining({ amount: "5.435695" }));
  expect(screen.queryByRole("button", { name: "Continuar" })).not.toBeInTheDocument();
  expect(screen.queryByText("No tienes suficientes dólares para esta cantidad.")).not.toBeInTheDocument();
 });
 it("still offers to add funds when the amount is really above the balance", () => {
  state.balance = 5_435_695n; state.charge = 0n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="8" onClose={() => {}} />);
  expect(state.pilot).not.toHaveBeenCalled();
  expect(screen.getAllByText("$8.00", { exact: true })).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Continuar" })).toBeVisible();
 });
 it("quotes a $5 intent plus reserve even with only $0.59 available", () => {
  state.balance = 590_000n; state.charge = 3_800_000n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="5" onClose={() => {}} />);
  expect(screen.getByText("$5.00", { exact: true })).toBeVisible();
  expect(screen.getByText("$8.80", { exact: true })).toBeVisible();
  expect(screen.getByText("$9.00", { exact: true })).toBeVisible();
  expect(state.pilot).not.toHaveBeenCalled();
 });
 it("keeps the same amount input while clearing and rewriting a funding intent", () => {
  state.balance = 590_000n; state.charge = 3_800_000n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="5" onClose={() => {}} />);
  const input = screen.getByRole("textbox", { name: "Cantidad ($)" });
  fireEvent.change(input, { target: { value: "" } });
  expect(screen.getByRole("textbox", { name: "Cantidad ($)" })).toBe(input);
  fireEvent.change(input, { target: { value: "10" } });
  expect(screen.getByText("$13.80", { exact: true })).toBeVisible();
  expect(state.pilot).not.toHaveBeenCalled();
 });
 it.each(["balance", "quote", "permission"])("blocks authorization while %s is missing", (missing) => {
  if (missing === "balance") state.balance = undefined;
  if (missing === "quote") state.charge = undefined;
  if (missing === "permission") state.allowed = false;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="10" resumed onClose={() => {}} />);
  const button = screen.getByRole("button", { name: "Autorizar depósito" });
  expect(button).toBeDisabled(); fireEvent.click(button);
  expect(state.submit).not.toHaveBeenCalled();
  if (missing !== "permission") expect(screen.queryByText("≈ $9.52")).not.toBeInTheDocument();
 });
 it("allows amount editing without losing the selected vault", () => {
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="10" resumed onClose={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Cambiar monto" }));
  expect(screen.getByText("Disponible para depositar")).toBeVisible();
  expect(screen.queryByText("Tu dinero ya está en Billetera")).not.toBeInTheDocument();
 });
 it("does not submit when the person chooses not now", () => {
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="10" resumed onClose={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Ahora no" }));
  expect(screen.queryByRole("button", { name: "Autorizar depósito" })).not.toBeInTheDocument();
  expect(state.submit).not.toHaveBeenCalled();
 });
 it("closing the card keeps the pending deposit; only «Ahora no» discards it", () => {
  saveResumeDeposit({ vaultId: "btc", amount: "10" });
  const onPause = vi.fn(), onClose = vi.fn();
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="10" resumed onPause={onPause} onClose={onClose} />);
  fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(onPause).toHaveBeenCalledOnce(); expect(onClose).not.toHaveBeenCalled();
  expect(peekResumeDeposit()?.vaultId).toBe("btc");
  fireEvent.click(screen.getByRole("button", { name: "Ahora no" }));
  expect(peekResumeDeposit()).toBeNull();
 });
 it("remembers a new account's first deposit from step 1 and pauses it on close instead of discarding it", () => {
  state.balance = 0n;
  const onPause = vi.fn(), onClose = vi.fn();
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="20" onPause={onPause} onClose={onClose} />);
  expect(screen.getByText("Paso 1 de 3")).toBeVisible();
  expect(peekPendingDeposit()).toMatchObject({ vaultId: "btc", amount: "20" });
  fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(onPause).toHaveBeenCalledTimes(1); expect(onClose).not.toHaveBeenCalled();
  expect(peekPendingDeposit()?.vaultId).toBe("btc");
 });
 it("returns a new account with no dollars to step 1, never to the funded review", () => {
  state.balance = 0n;
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="20" resumed onPause={() => {}} onClose={() => {}} />);
  expect(screen.getByText("Paso 1 de 3")).toBeVisible();
  expect(screen.queryByText("Confirmando tu saldo…")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Autorizar depósito" })).not.toBeInTheDocument();
 });
 it("explicit Cancelar on step 1 discards the remembered deposit", () => {
  state.balance = 0n;
  const onClose = vi.fn();
  render(<DepositSimulation vault={vault} wallet="wallet" initialAmount="20" onPause={() => {}} onClose={onClose} />);
  fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(peekPendingDeposit()).toBeNull(); expect(onClose).toHaveBeenCalled();
 });
});
