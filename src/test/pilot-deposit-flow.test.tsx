import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PilotDeposit } from "@/components/pilot-deposit";
import { FEE_WALLET } from "@/lib/fees";
import { forgetSent, rememberSent } from "@/lib/sent-transactions";

const mocks = vi.hoisted(() => ({ gas: vi.fn(), wallet: vi.fn(), prepare: vi.fn(), status: vi.fn(), sign: vi.fn(), rebalance: vi.fn(), notify: vi.fn() }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig<object>()), useQueryClient: () => ({ invalidateQueries: () => Promise.resolve() }), useQuery: () => ({ data: undefined }) }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: unknown }) => children, useRouter: () => null }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/notify", () => ({ notify: mocks.notify }));
vi.mock("@/components/gas-refill-card", () => ({ ActivationSheet: ({ open }: { open: boolean }) => (open ? <div role="dialog">activation</div> : null) }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => async () => undefined }));
vi.mock("@/lib/gas-refill.functions", () => ({ prepareGasRefill: mocks.gas }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: mocks.wallet }));
vi.mock("@/lib/rebalance.functions", () => ({ prepareRealRebalance: mocks.rebalance }));
vi.mock("@/lib/pilot-deposit.functions", () => ({ preparePilotDeposit: mocks.prepare, pilotDepositStatus: mocks.status, trackSentTransaction: mocks.status }));
vi.mock("@/lib/journey-analytics.functions", () => ({ recordJourneyObservation: vi.fn().mockResolvedValue({ ok: false }) }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ walletAddress: FEE_WALLET, signAndSend: mocks.sign }) }));
afterEach(() => { cleanup(); vi.useRealTimers(); });
beforeEach(() => { vi.resetAllMocks(); mocks.gas.mockResolvedValue({ success: false, error: "sin cotización" }); mocks.wallet.mockResolvedValue({ success: false, error: "sin lectura" }); mocks.prepare.mockResolvedValue({ success: true, prepared: { transaction: "AQID" } }); mocks.sign.mockResolvedValue("signature"); mocks.status.mockResolvedValue({ status: "confirmed" }); });

describe("selectable Real deposit review", () => {
  it("offers close only after the deposit was sent and confirms after the card unmounts without signing again", async () => {
    vi.useFakeTimers();
    mocks.gas.mockResolvedValue({ success: false, ready: true });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    let release!: (signature: string) => void;
    mocks.sign.mockImplementation(() => new Promise<string>((resolve) => { release = resolve; }));
    mocks.status.mockResolvedValue({ status: "pending" });
    const close = vi.fn();
    const view = render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onClose={close} onBusyChange={() => {}} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(screen.queryByRole("button", { name: "Cerrar" })).toBeNull();
    await act(async () => { release("signature"); });
    expect(screen.getByRole("button", { name: "Cerrar" })).toBeVisible();
    expect(screen.getByText(/Tu depósito ya fue enviado/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(close).toHaveBeenCalledTimes(1);
    view.unmount();
    mocks.status.mockResolvedValue({ status: "confirmed" });
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(mocks.notify).toHaveBeenCalledWith("success", "¡Depósito exitoso!", "Puedes ver tu bóveda en Mi Portafolio.");
    expect(mocks.sign).toHaveBeenCalledTimes(1);
    expect(mocks.prepare).toHaveBeenCalledTimes(1);
  });

  it("recovers the initial pool read after a paid reserve without another tap or reserve payment", async () => {
    vi.useFakeTimers();
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" })
      .mockResolvedValueOnce({ success: false, stage: "pool", message: "No se pudo preparar el depósito en esta bóveda. No se firmó ni envió nada." });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, transaction: data.quoteOnly ? null : "BAUG", chargeMicro: "3800000" }));
    render(<PilotDeposit vaultId="btc" amount="5" position={FEE_WALLET} autoStart allowFundingFit onBusyChange={() => {}} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(400); });
    expect(screen.getByRole("heading", { name: "Añadiendo fondos a tu bóveda…" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Presiona para continuar" })).toBeNull();
    expect(mocks.sign).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.prepare).toHaveBeenCalledTimes(3);
    expect(mocks.prepare.mock.calls.every(([input]) => input.data.position === FEE_WALLET && input.data.amount === "5")).toBe(true);
    expect(mocks.sign.mock.calls.map((c) => [...(c[0] as Uint8Array)])).toEqual([[4, 5, 6], [1, 2, 3]]);
    expect(mocks.gas.mock.calls.filter(([input]) => !input.data.quoteOnly)).toHaveLength(1);
  });
  it("recovers a temporary initial read when opening a new vault, without another tap", async () => {
    vi.useFakeTimers();
    mocks.gas.mockResolvedValue({ success: false, ready: true });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "pool", message: "No se pudo preparar el depósito en esta bóveda. No se firmó ni envió nada." });
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(screen.getByRole("heading", { name: "Preparando tu bóveda…" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Presiona para continuar" })).toBeNull();
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.prepare).toHaveBeenCalledTimes(2);
    expect(mocks.prepare.mock.calls.every(([input]) => input.data.position == null && input.data.amount === "5")).toBe(true);
    expect(mocks.sign).toHaveBeenCalledTimes(1);
    expect(mocks.gas.mock.calls.every(([input]) => input.data.quoteOnly === true)).toBe(true);
  });
  it("bounds a persistent pool read failure without signing or paying", async () => {
    vi.useFakeTimers();
    mocks.prepare.mockResolvedValue({ success: false, stage: "pool", message: "No se pudo preparar el depósito en esta bóveda. No se firmó ni envió nada." });
    render(<PilotDeposit vaultId="btc" amount="5" position={FEE_WALLET} autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByRole("button", { name: "Presiona para continuar" })).toBeVisible();
    expect(mocks.prepare).toHaveBeenCalledTimes(7);
    expect(mocks.sign).not.toHaveBeenCalled();
    expect(mocks.gas).not.toHaveBeenCalled();
  });
  it.each([
    { message: "La posición no pertenece a esta wallet y bóveda." },
    { message: "Esta posición está bloqueada y no admite más depósitos." },
    { message: "Tu saldo en dólares no alcanza para este depósito.", availableMicro: "1000000" },
  ])("stops a real pool rejection without automatic retries: $message", async (failure) => {
    vi.useFakeTimers();
    mocks.prepare.mockResolvedValue({ success: false, stage: "pool", ...failure });
    render(<PilotDeposit vaultId="btc" amount="5" position={FEE_WALLET} autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByRole("button", { name: "Presiona para continuar" })).toBeVisible();
    expect(mocks.prepare).toHaveBeenCalledTimes(1);
    expect(mocks.sign).not.toHaveBeenCalled();
    expect(mocks.gas).not.toHaveBeenCalled();
  });
  it("hides only the redundant automatic button while checks are pending, then signs once", async () => {
    mocks.gas.mockResolvedValue({ success: false, ready: true });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    const start = vi.fn(() => true);
    const view = render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit hideAutomaticConfirm disabled onAutoStart={start} onBusyChange={() => {}} />);
    expect(screen.queryByRole("button", { name: "Confirmar y depositar" })).toBeNull();
    expect(mocks.sign).not.toHaveBeenCalled();
    view.rerender(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit hideAutomaticConfirm onAutoStart={start} onBusyChange={() => {}} />);
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(start).toHaveBeenCalledTimes(1); expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("restores manual review when the automatic continuation was already consumed", async () => {
    const intervention = vi.fn();
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit hideAutomaticConfirm onAutoStart={() => false} onInterventionChange={intervention} onBusyChange={() => {}} />);
    expect(await screen.findByRole("button", { name: "Confirmar y depositar" })).toBeVisible();
    expect(intervention).toHaveBeenLastCalledWith(true);
    expect(mocks.sign).not.toHaveBeenCalled(); expect(mocks.prepare).not.toHaveBeenCalled();
  });
  it("recovers quotes and wallet reads after more than two automatic retries", async () => {
    vi.useFakeTimers();
    mocks.gas.mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ success: false, ready: true });
    mocks.wallet.mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ success: true, data: { usdc: "10" } });
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.gas).toHaveBeenCalledTimes(4); expect(mocks.wallet).toHaveBeenCalledTimes(4);
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("recovers a longer simulation outage without another tap", async () => {
    vi.useFakeTimers();
    for (let i = 0; i < 4; i++) mocks.prepare.mockResolvedValueOnce({ success: false, stage: "simulation", message: "temporary" });
    render(<PilotDeposit vaultId="sol" amount="5" autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(6_800); });
    expect(screen.getByRole("list", { name: "Progreso del depósito" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Presiona para continuar" })).toBeNull();
    expect(mocks.sign).not.toHaveBeenCalled();
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.prepare).toHaveBeenCalledTimes(5); expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("retries reserve preparation failures before signing exactly once", async () => {
    vi.useFakeTimers();
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    let preparations = 0;
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => {
      if (data.quoteOnly) return { success: true, transaction: null, chargeMicro: "3800000" };
      preparations++;
      return preparations < 4 ? { success: false, error: "No se pudieron verificar tus bóvedas. Inténtalo de nuevo." } : { success: true, transaction: "BAUG", chargeMicro: "3800000" };
    });
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(preparations).toBe(4);
    expect(mocks.sign.mock.calls.map((c) => [...(c[0] as Uint8Array)])).toEqual([[4, 5, 6], [1, 2, 3]]);
  });
  it("keeps checking a paid reserve past the old confirmation and discovery limits", async () => {
    vi.useFakeTimers();
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, transaction: data.quoteOnly ? null : "BAUG", chargeMicro: "3800000" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    for (let i = 0; i < 13; i++) mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" });
    for (let i = 0; i < 95; i++) mocks.status.mockResolvedValueOnce({ status: "pending" });
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(180_000); });
    expect(screen.queryByRole("button", { name: "Presiona para continuar" })).toBeNull();
    expect(mocks.sign).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.prepare).toHaveBeenCalledTimes(14);
    expect(mocks.sign).toHaveBeenCalledTimes(2);
  });
  it("keeps checking a submitted deposit past the old limit without signing again", async () => {
    vi.useFakeTimers();
    for (let i = 0; i < 45; i++) mocks.status.mockResolvedValueOnce({ status: "pending" });
    render(<PilotDeposit vaultId="sol" amount="5" autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.sign).toHaveBeenCalledTimes(1); expect(mocks.prepare).toHaveBeenCalledTimes(1);
  });
  it("bounds a persistent preparation outage and never signs it", async () => {
    vi.useFakeTimers();
    mocks.prepare.mockRejectedValue(new Error("offline"));
    render(<PilotDeposit vaultId="sol" amount="5" autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByRole("button", { name: "Presiona para continuar" })).toBeVisible();
    expect(mocks.prepare).toHaveBeenCalledTimes(7); expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("stops a cancelled reserve signature instead of automatically asking again", async () => {
    vi.useFakeTimers();
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" });
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, transaction: data.quoteOnly ? null : "BAUG", chargeMicro: "3800000" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    mocks.sign.mockRejectedValue(new Error("User rejected"));
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByRole("button", { name: "Presiona para continuar" })).toBeVisible();
    expect(mocks.sign).toHaveBeenCalledTimes(1); expect(mocks.status).not.toHaveBeenCalled();
  });
  it("keeps a deposit of unknown outcome on a calm wait, checks it quietly and never signs again", async () => {
    vi.useFakeTimers();
    mocks.status.mockResolvedValue({ status: "pending" });
    const busy = vi.fn();
    render(<PilotDeposit vaultId="sol" amount="5" autoStart onBusyChange={busy} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(mocks.status).toHaveBeenCalledTimes(180);
    expect(screen.getByTestId("deposit-on-its-way")).toBeVisible();
    await act(async () => { await vi.runAllTimersAsync(); });
    // 180 polls while confirming, then 60 quiet checks: never an error card, never "Presiona para continuar".
    expect(mocks.status).toHaveBeenCalledTimes(240);
    expect(screen.getByTestId("deposit-on-its-way")).toBeVisible();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button", { name: "Presiona para continuar" })).toBeNull();
    expect(busy).toHaveBeenLastCalledWith(false);
    fireEvent.click(screen.getByRole("button", { name: "Comprobar ahora" }));
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(mocks.status).toHaveBeenCalledTimes(241);
    expect(mocks.sign).toHaveBeenCalledTimes(1); expect(mocks.prepare).toHaveBeenCalledTimes(1);
  });
  it("finishes on its own when a slow deposit confirms during the quiet wait", async () => {
    vi.useFakeTimers();
    for (let i = 0; i < 185; i++) mocks.status.mockResolvedValueOnce({ status: "pending" });
    render(<PilotDeposit vaultId="sol" amount="5" autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByRole("button", { name: "Comprobar ahora" })).toBeVisible();
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.sign).toHaveBeenCalledTimes(1); expect(mocks.prepare).toHaveBeenCalledTimes(1);
  });
  it("offers a new approval only after the network let the deposit expire, then deposits once", async () => {
    vi.useFakeTimers();
    // The tab sent it; an early "expired" (a node that is behind) is not believed, a late one is.
    mocks.sign.mockImplementation(async () => { rememberSent("signature", "AQID"); return "signature"; });
    mocks.status.mockImplementation(async () => ({ status: "expired" }));
    render(<PilotDeposit vaultId="sol" amount="5" autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(140_000); });
    expect(screen.queryByRole("button", { name: "Presiona para continuar" })).toBeNull();
    expect(mocks.sign).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(15_000); });
    mocks.sign.mockImplementation(async () => { forgetSent("signature"); return "signature"; });
    mocks.status.mockResolvedValue({ status: "confirmed" });
    fireEvent.click(screen.getByText("Ver detalle"));
    expect(screen.getByText(/no procesó tu depósito a tiempo. Tu dinero sigue seguro en tu billetera/)).toBeVisible();

    expect(mocks.sign).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Presiona para continuar" }));
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    // A fresh simulation and one new approval: the expired one could never land, so nothing is paid twice.
    expect(mocks.prepare).toHaveBeenCalledTimes(2); expect(mocks.sign).toHaveBeenCalledTimes(2);
  });
  it("lets a rejected deposit be prepared again instead of re-reading the rejected one", async () => {
    vi.useFakeTimers();
    mocks.status.mockResolvedValueOnce({ status: "failed" });
    render(<PilotDeposit vaultId="sol" amount="5" autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    fireEvent.click(screen.getByRole("button", { name: "Presiona para continuar" }));
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.prepare).toHaveBeenCalledTimes(2); expect(mocks.sign).toHaveBeenCalledTimes(2);
  });
  it("does not count an expired reserve as paid and prepares it again on retry", async () => {
    vi.useFakeTimers();
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" }).mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" });
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, transaction: data.quoteOnly ? null : "BAUG", chargeMicro: "3800000" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    mocks.sign.mockImplementationOnce(async () => { rememberSent("signature", "AQID", Date.now() - 200_000); return "signature"; });
    mocks.status.mockResolvedValueOnce({ status: "expired" });
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    forgetSent("signature");
    fireEvent.click(screen.getByText("Ver detalle"));
    expect(screen.getByText(/no procesó la activación a tiempo. No se cobró nada/)).toBeVisible();
    expect(screen.queryByText(/Tu cuenta ya quedó activada/)).toBeNull();
    expect(mocks.sign).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Presiona para continuar" }));
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    // Reserve approved again (it never landed), then the deposit: three approvals in total, none duplicated on chain.
    expect(mocks.sign.mock.calls.map((c) => [...(c[0] as Uint8Array)])).toEqual([[4, 5, 6], [4, 5, 6], [1, 2, 3]]);
  });
  it("retries the re-centring preparation on its own before asking for anything", async () => {
    vi.useFakeTimers();
    const pos = "So11111111111111111111111111111111111111112";
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "simulation", outOfRange: true, message: "fuera" });
    mocks.rebalance.mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ success: true, prepared: { transaction: "BAUG" } });
    render(<PilotDeposit vaultId="dcty" amount="5" position={pos} autoStart onBusyChange={() => {}} />);
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(screen.getByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(mocks.rebalance).toHaveBeenCalledTimes(2); expect(mocks.sign).toHaveBeenCalledTimes(2);
  });
  it("keeps reserve discovery and confirmation on stage 2 before advancing to opening", async () => {
    let releaseDiscovery!: (value: unknown) => void;
    let releaseReserve!: (value: unknown) => void;
    let releaseOpening!: (value: unknown) => void;
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, chargeMicro: "3800000", transaction: data.quoteOnly ? null : "BAUG" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    mocks.prepare.mockImplementationOnce(() => new Promise((resolve) => { releaseDiscovery = resolve; }))
      .mockImplementationOnce(() => new Promise((resolve) => { releaseOpening = resolve; }));
    mocks.status.mockImplementationOnce(() => new Promise((resolve) => { releaseReserve = resolve; })).mockResolvedValue({ status: "confirmed" });
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    const current = () => screen.getByRole("list", { name: "Progreso del depósito" }).querySelector('[aria-current="step"]');
    await waitFor(() => expect(mocks.prepare).toHaveBeenCalledTimes(1));
    expect(current()).toHaveTextContent("Activando tu reserva");
    await act(async () => releaseDiscovery({ success: false, stage: "reserve", message: "reserve" }));
    await waitFor(() => expect(mocks.status).toHaveBeenCalledTimes(1));
    expect(current()).toHaveTextContent("Activando tu reserva");
    await act(async () => releaseReserve({ status: "confirmed" }));
    await waitFor(() => expect(mocks.prepare).toHaveBeenCalledTimes(2));
    expect(current()).toHaveTextContent("Activando tu reserva");
    await act(async () => releaseOpening({ success: true, prepared: { transaction: "AQID" } }));
    expect(current()).toHaveTextContent("Abriendo tu bóveda");
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.sign).toHaveBeenCalledTimes(2);
  });
  it("advances to opening after verifying an already available reserve without paying it again", async () => {
    let releaseOpening!: (value: unknown) => void;
    mocks.gas.mockResolvedValue({ success: false, ready: true });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    mocks.prepare.mockImplementationOnce(() => new Promise((resolve) => { releaseOpening = resolve; }));
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    await waitFor(() => expect(mocks.prepare).toHaveBeenCalledTimes(1));
    await act(async () => releaseOpening({ success: true, prepared: { transaction: "AQID" } }));
    expect(screen.getByRole("list", { name: "Progreso del depósito" }).querySelector('[aria-current="step"]')).toHaveTextContent("Abriendo tu bóveda");
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("automatically lowers a funded deposit without exceeding the selected $5", async () => {
    mocks.gas.mockResolvedValue({ success: false, ready: true });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "4.7" } });
    const fit = vi.fn();
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onAmountFit={fit} onBusyChange={() => {}} />);
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(fit).toHaveBeenCalledWith("4.7");
    expect(mocks.prepare).toHaveBeenCalledWith({ data: { wallet: FEE_WALLET, vaultId: "btc", amount: "4.7" } });
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("waits for readiness, then continues automatically once without another confirm tap", async () => {
    mocks.gas.mockResolvedValue({ success: false, ready: true });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "10" } });
    const start = vi.fn(() => true);
    const view = render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit disabled onAutoStart={start} onBusyChange={() => {}} />);
    expect(mocks.prepare).not.toHaveBeenCalled(); expect(start).not.toHaveBeenCalled();
    view.rerender(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onAutoStart={start} onBusyChange={() => {}} />);
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(start).toHaveBeenCalledTimes(1); expect(mocks.sign).toHaveBeenCalledTimes(1);
    expect(mocks.prepare).toHaveBeenCalledWith({ data: { wallet: FEE_WALLET, vaultId: "btc", amount: "5" } });
  });
  it("does not sign a reserve whose final price would leave less than $0.50", async () => {
    mocks.prepare.mockResolvedValue({ success: false, stage: "reserve", message: "reserve" });
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, transaction: data.quoteOnly ? null : "BAUG", chargeMicro: data.quoteOnly ? "3800000" : "4500000" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "4.9" } });
    render(<PilotDeposit vaultId="btc" amount="5" autoStart allowFundingFit onBusyChange={() => {}} />);
    await screen.findByText("El saldo recibido no alcanza para la reserva y el depósito mínimo. No hemos cobrado la reserva.");
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("keeps authorization disabled until the pending quote and permissions are ready", async () => {
    const view = render(<PilotDeposit vaultId="btc" amount="10" disabled confirmLabel="Autorizar depósito" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
    expect(mocks.prepare).not.toHaveBeenCalled();
    expect(mocks.sign).not.toHaveBeenCalled();
    view.rerender(<PilotDeposit vaultId="btc" amount="10" confirmLabel="Autorizar depósito" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.prepare).toHaveBeenCalledExactlyOnceWith({ data: { wallet: FEE_WALLET, vaultId: "btc", amount: "10" } });
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("prepares the reviewed 5,000 USDC and signs only after simulation succeeds", async () => {
    render(<PilotDeposit vaultId="sol" amount="5000" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.prepare).toHaveBeenCalledWith({ data: { wallet: FEE_WALLET, vaultId: "sol", amount: "5000" } });
    expect(mocks.sign).toHaveBeenCalledWith(new Uint8Array([1, 2, 3]), expect.any(Object));
  });
  it("never prepares or signs until the user taps confirm", async () => {
    const view = render(<PilotDeposit vaultId="sol" amount="1" onBusyChange={() => {}} />);
    view.rerender(<PilotDeposit vaultId="sol" amount="5000" onBusyChange={() => {}} />);
    expect(screen.getByRole("button", { name: /depositar/i })).toBeEnabled();
    expect(mocks.prepare).not.toHaveBeenCalled();
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("does not sign when the fresh simulation rejects a 5,000 USDC deposit", async () => {
    mocks.prepare.mockResolvedValue({ success: false, message: "Saldo insuficiente." });
    render(<PilotDeposit vaultId="sol" amount="5000" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("alert");
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("activates the account and opens the vault from one tap, without a second sheet", async () => {
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" }).mockResolvedValue({ success: true, prepared: { transaction: "AQID" } });
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, transaction: data.quoteOnly ? null : "BAUG", lamports: "65000000", chargeMicro: "8880000", feeMicro: "5000000" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "18.42" } });
    const fit = vi.fn();
    render(<PilotDeposit vaultId="btc" amount="10" usdc={18_420_000n} confirmLabel="Autorizar depósito" onAmountFit={fit} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(mocks.gas).toHaveBeenLastCalledWith({ data: { wallet: FEE_WALLET, activation: true, vault: "btc" } });
    expect(mocks.sign.mock.calls.map((c) => [...(c[0] as Uint8Array)])).toEqual([[4, 5, 6], [1, 2, 3]]);
    // $18.42 − $8.88 activation leaves $9.54 for the vault.
    expect(fit).toHaveBeenCalledWith("9.54");
    expect(mocks.prepare).toHaveBeenLastCalledWith({ data: { wallet: FEE_WALLET, vaultId: "btc", amount: "9.54" } });
  });
  it("says the account is already activated when the deposit fails after activation", async () => {
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" }).mockResolvedValue({ success: false, message: "El precio se movió." });
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, transaction: data.quoteOnly ? null : "BAUG", lamports: "65000000", chargeMicro: "8880000", feeMicro: "5000000" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "30" } });
    render(<PilotDeposit vaultId="btc" amount="10" usdc={30_000_000n} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText(/Tu cuenta ya quedó activada/);
    expect(mocks.sign).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Presiona para continuar" }));
    await waitFor(() => expect(mocks.prepare).toHaveBeenCalledTimes(3));
    expect(mocks.gas).toHaveBeenCalledTimes(2);
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("skips the activation when the reserve is already in the wallet and deposits in the same tap", async () => {
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" }).mockResolvedValue({ success: true, prepared: { transaction: "AQID" } });
    mocks.gas.mockResolvedValue({ success: false, error: "Tu reserva para operaciones ya está bien.", ready: true });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "7.25" } });
    render(<PilotDeposit vaultId="btc" amount="5" usdc={7_250_000n} confirmLabel="Autorizar depósito" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(mocks.gas).toHaveBeenCalledTimes(1);
    expect(mocks.sign.mock.calls.map((c) => [...(c[0] as Uint8Array)])).toEqual([[1, 2, 3]]);
    expect(mocks.prepare).toHaveBeenLastCalledWith({ data: { wallet: FEE_WALLET, vaultId: "btc", amount: "5" } });
  });
  it("fits the deposit to what the activation really charged, not to the earlier estimate", async () => {
    // Real case: $9.249869 available, quoted $3.814110, charged $3.814174 → $5.435695 left (not $5.435759).
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" }).mockResolvedValue({ success: true, prepared: { transaction: "AQID" } });
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => (data.quoteOnly ? { success: true, transaction: null, lamports: "65000000", chargeMicro: "3814110" } : { success: true, transaction: "BAUG", lamports: "65000000", chargeMicro: "3814174" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "9.249869" } });
    const fit = vi.fn();
    render(<PilotDeposit vaultId="btc" amount="9.249869" usdc={9_249_869n} confirmLabel="Autorizar depósito" onAmountFit={fit} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(fit).toHaveBeenCalledWith("5.435695");
    expect(mocks.prepare).toHaveBeenLastCalledWith({ data: { wallet: FEE_WALLET, vaultId: "btc", amount: "5.435695" } });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("drops a cent-level shortfall to the real balance instead of asking for more funds", async () => {
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "pool", message: "Tu saldo en dólares no alcanza para este depósito.", availableMicro: "5435695" }).mockResolvedValue({ success: true, prepared: { transaction: "AQID" } });
    const fit = vi.fn();
    render(<PilotDeposit vaultId="btc" amount="5.435759" usdc={5_435_759n} onAmountFit={fit} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(fit).toHaveBeenCalledExactlyOnceWith("5.435695");
    expect(mocks.prepare).toHaveBeenCalledTimes(2);
    expect(mocks.prepare).toHaveBeenLastCalledWith({ data: { wallet: FEE_WALLET, vaultId: "btc", amount: "5.435695" } });
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("never shrinks a real shortfall: it says the balance is short, without blaming the connection", async () => {
    mocks.prepare.mockResolvedValue({ success: false, stage: "pool", message: "Tu saldo en dólares no alcanza para este depósito.", availableMicro: "18420000" });
    const fit = vi.fn();
    render(<PilotDeposit vaultId="btc" amount="20" usdc={18_420_000n} onAmountFit={fit} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Tu saldo disponible no alcanza para este monto");
    expect(screen.queryByText(/internet tuvo un hipo/)).toBeNull();
    expect(fit).not.toHaveBeenCalled();
    expect(mocks.prepare).toHaveBeenCalledTimes(1);
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("retries a dropped connection on its own while the progress bar keeps moving", async () => {
    mocks.prepare.mockRejectedValueOnce(new Error("Failed to fetch")).mockResolvedValue({ success: true, prepared: { transaction: "AQID" } });
    render(<PilotDeposit vaultId="sol" amount="1" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    expect(screen.getByRole("list", { name: "Progreso del depósito" })).toBeVisible();
    expect(screen.queryByRole("alert")).toBeNull();
    await screen.findByText("Depósito confirmado en la red (confirmado).", {}, { timeout: 4_000 });
    expect(mocks.prepare).toHaveBeenCalledTimes(2);
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("never repeats a signature when the person cancels the approval", async () => {
    mocks.sign.mockRejectedValue(new Error("User rejected"));
    render(<PilotDeposit vaultId="sol" amount="1" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("alert");
    expect(mocks.sign).toHaveBeenCalledTimes(1);
    expect(mocks.prepare).toHaveBeenCalledTimes(1);
  });
  it("does not claim that nothing was charged once the reserve was paid in the same tap", async () => {
    mocks.prepare.mockResolvedValueOnce({ success: false, stage: "reserve", message: "reserve" }).mockResolvedValue({ success: false, stage: "pool", message: "El precio se movió." });
    mocks.gas.mockImplementation(async ({ data }: { data: { quoteOnly?: boolean } }) => ({ success: true, transaction: data.quoteOnly ? null : "BAUG", lamports: "65000000", chargeMicro: "3814174" }));
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "30" } });
    render(<PilotDeposit vaultId="btc" amount="10" usdc={30_000_000n} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText(/Tu cuenta ya quedó activada/);
    expect(screen.queryByText(/No se cobró nada/)).toBeNull();
    expect(screen.queryByText(/No se movió dinero/)).toBeNull();
  });
  it("opens the activation popup instead of a guarantee box when the account lacks reserve", async () => {
    mocks.prepare.mockResolvedValue({ success: false, stage: "reserve", message: "reserve" });
    // The reserve costs more than the dollars available: only then does the add-funds sheet take over.
    mocks.gas.mockResolvedValue({ success: true, transaction: null, lamports: "65000000", chargeMicro: "3814174" });
    mocks.wallet.mockResolvedValue({ success: true, data: { usdc: "2" } });
    render(<PilotDeposit vaultId="gta6" amount="2" usdc={2_000_000n} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("dialog");
    expect(screen.queryByText(/garantía/i)).toBeNull();
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("cannot authorize an amount above 5,000 USDC", () => {
    render(<PilotDeposit vaultId="sol" amount="5000.000001" onBusyChange={() => {}} />);
    expect(screen.getByRole("button", { name: /depositar/i })).toBeDisabled();
  });
  it("passes MET deposits to the wallet and checks confirmation automatically", async () => {
    render(<PilotDeposit vaultId="met" amount="1" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.prepare).toHaveBeenCalledWith({ data: { wallet: FEE_WALLET, vaultId: "met", amount: "1" } });
    expect(mocks.sign).toHaveBeenCalledWith(new Uint8Array([1, 2, 3]), expect.any(Object));
    expect(mocks.status).toHaveBeenCalledWith({ data: { signature: "signature" } });
  });
  it("never checks a sent transaction when Privy rejects the signature", async () => {
    mocks.sign.mockRejectedValue(new Error("User rejected"));
    render(<PilotDeposit vaultId="sol" amount="1" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("alert");
    expect(mocks.status).not.toHaveBeenCalled();
  });
  it("does not report a confirmed deposit when the network rejects it", async () => {
    mocks.status.mockResolvedValue({ status: "failed" });
    render(<PilotDeposit vaultId="sol" amount="1" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("alert");
    expect(screen.queryByText("Depósito confirmado en la red (confirmado).")).toBeNull();
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("re-centres an out-of-range vault first, then deposits the new dollars", async () => {
    const pos = "7bKZXfDvsMEoFnRy8SdCZGBvUEyjzw3HKoce5rr4UH4R";
    mocks.prepare.mockResolvedValueOnce({ success: false, outOfRange: true, message: "fuera" }).mockResolvedValueOnce({ success: true, prepared: { transaction: "AQID" } });
    mocks.rebalance.mockResolvedValue({ success: true, prepared: { transaction: "BAUG" } });
    render(<PilotDeposit vaultId="dcty" amount="5" position={pos} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.rebalance).toHaveBeenCalledWith({ data: { wallet: FEE_WALLET, position: pos, vaultId: "dcty", prepare: true } });
    expect(mocks.sign).toHaveBeenNthCalledWith(1, new Uint8Array([4, 5, 6]), expect.any(Object));
    expect(mocks.sign).toHaveBeenNthCalledWith(2, new Uint8Array([1, 2, 3]), expect.any(Object));
  });
  it("separates connecting, signing and sending stages and lets the user cancel while signing", async () => {
    let finishSign!: (sig: string) => void;
    let reportStage!: (stage: "connecting" | "signing" | "sending") => void;
    mocks.sign.mockImplementation((_tx: Uint8Array, opts?: { onStage?: (stage: "connecting" | "signing" | "sending") => void; signal?: AbortSignal }) => {
      reportStage = opts?.onStage ?? (() => {});
      return new Promise<string>((resolve, reject) => {
        finishSign = resolve;
        opts?.signal?.addEventListener("abort", () => reject(Object.assign(new Error("Cancelaste la firma."), { name: "AbortError" })), { once: true });
      });
    });
    render(<PilotDeposit vaultId="btc" amount="2" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findAllByText("Conectando tu billetera…");
    expect(screen.getByRole("button", { name: "Cancelar autorización" })).toBeVisible();
    act(() => reportStage("signing"));
    expect(screen.getAllByText("Firmando autorización…").length).toBeGreaterThan(0);
    act(() => reportStage("sending"));
    expect(screen.getAllByText("Enviando a la red…").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Cancelar autorización" })).toBeNull();
    act(() => finishSign("signature"));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
  });
  it("cancels a hanging signature when the user taps Cancelar autorización", async () => {
    mocks.sign.mockImplementation((_tx: Uint8Array, opts?: { signal?: AbortSignal }) => new Promise<string>((_resolve, reject) => {
      opts?.signal?.addEventListener("abort", () => reject(Object.assign(new Error("Cancelaste la firma."), { name: "AbortError" })), { once: true });
    }));
    render(<PilotDeposit vaultId="btc" amount="2" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    const cancel = await screen.findByRole("button", { name: "Cancelar autorización" });
    fireEvent.click(cancel);
    expect(await screen.findByRole("alert")).toHaveTextContent("Cancelaste la aprobación.");
    expect(mocks.status).not.toHaveBeenCalled();
  });
  it("shows a timeout message instead of cancellation when the wallet never responds", async () => {
    mocks.sign.mockRejectedValue(Object.assign(new Error("La billetera tardó demasiado en responder. Inténtalo de nuevo."), { name: "SignTimeout" }));
    render(<PilotDeposit vaultId="btc" amount="2" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("La billetera tardó demasiado en responder.");
    expect(mocks.status).not.toHaveBeenCalled();
    // One quiet second attempt with a fresh preparation, then it stops and asks.
    expect(mocks.prepare).toHaveBeenCalledTimes(2);
    expect(mocks.sign).toHaveBeenCalledTimes(2);
  });
  it("signs a freshly prepared deposit on its own when the first signature timed out", async () => {
    mocks.prepare.mockResolvedValueOnce({ success: true, prepared: { transaction: "AQID" } }).mockResolvedValueOnce({ success: true, prepared: { transaction: "BAUG" } });
    mocks.sign.mockRejectedValueOnce(Object.assign(new Error("La billetera tardó demasiado en responder. Inténtalo de nuevo."), { name: "SignTimeout" })).mockResolvedValueOnce("signature");
    render(<PilotDeposit vaultId="btc" amount="2" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    expect(await screen.findByText("Depósito confirmado en la red (confirmado).")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(mocks.sign.mock.calls.map((c) => [...(c[0] as Uint8Array)])).toEqual([[1, 2, 3], [4, 5, 6]]);
  });
});
