import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CustomPositions } from "@/components/custom-positions";
import { newProtection } from "@/lib/custom-protection";
const wallet = "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91";
const mocks = vi.hoisted(() => ({ read: vi.fn(), plan: vi.fn(), feeMode: vi.fn(), takeProfit: vi.fn(), disable: vi.fn(), enable: vi.fn(), grant: vi.fn(), revoke: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/custom-positions.functions", () => ({ customPositions: mocks.read, prepareCustomProPermission: mocks.plan, setCustomPositionPause: vi.fn(), setCustomFeeMode: mocks.feeMode, setCustomProtection: vi.fn(), setCustomTakeProfit: mocks.takeProfit }));
vi.mock("@/lib/autopilot.functions", () => ({ disableAutopilot: mocks.disable, enableAutopilot: mocks.enable }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ walletAddress: "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91", autopilot: { grant: mocks.grant, revoke: mocks.revoke } }) }));
const row = { position: wallet, pool: wallet, program: "dlmm-pro", pair: "COIN / SOL", quote: "SOL", outOfRange: false, paused: false };
async function open() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  client.setQueryData(["custom-positions", wallet], [{ ...row, blocked: "permission" }]);
  render(<QueryClientProvider client={client}><CustomPositions wallet={wallet} /></QueryClientProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Buscar mis posiciones" }));
  await screen.findByRole("button", { name: "Autorizar piloto Pro" });
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.plan.mockResolvedValue({ replace: true });
  mocks.disable.mockResolvedValue({ enabled: false });
  mocks.enable.mockResolvedValue({ enabled: true });
  mocks.grant.mockResolvedValue(undefined);
  mocks.revoke.mockResolvedValue(undefined);
  mocks.read.mockResolvedValue([row]);
});
afterEach(cleanup);
describe("posiciones propias visibles", () => {
  it("permite escoger una posición Pro que pasa la lectura de varios rangos", async () => {
    const war = { ...row, pair: "WAR / SOL", position: "7TrdkvZ8QtTYz9TZWp58cVpG5oeDvQzTD1Cv5AomViVd" };
    mocks.read.mockResolvedValue([war]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(["custom-positions", wallet], [war]);
    render(<QueryClientProvider client={client}><CustomPositions wallet={wallet} /></QueryClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Buscar mis posiciones" }));
    const control = await screen.findByRole("switch", { name: "Piloto automático para WAR / SOL" });
    expect(control).toBeEnabled();
    expect(control).toBeChecked();
  });

  it("abre el área dedicada con dirección y métricas, conservando ajustes accesibles", async () => {
    const protection = { ...newProtection("100000000", "SOL"), valueRaw: "160000000", peakRaw: "160000000", trailingFloorRaw: "148000000", checkedAt: 1000 };
    const rows = [{ ...row, protection }];
    mocks.read.mockResolvedValue(rows);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(["custom-positions", wallet], rows);
    render(<QueryClientProvider client={client}><CustomPositions wallet={wallet} panel /></QueryClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Mis posiciones en Meteora" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Dirección de la posición COIN / SOL")).toHaveValue(wallet);
    expect(screen.getByText("0.160000000 SOL")).toBeVisible();
    expect(screen.getByText("0.148000000 SOL")).toBeVisible();
    expect(screen.getByRole("button", { name: "Autocompound" }).closest("details")).not.toHaveAttribute("open");
    fireEvent.click(screen.getByText("Ajustes del piloto y salida"));
    expect(screen.getByRole("button", { name: "Autocompound" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Guardar Take Profit" })).toBeVisible();
  });

  it("oculta las cerradas del caché y conserva las abiertas, en salida y bloqueadas", async () => {
    const protection = newProtection("100000000", "SOL");
    const rows = [
      { ...row, position: "closed", pair: "SAM / SOL", blocked: "permission", protection: { ...protection, status: "closed" } },
      { ...row, position: "open", pair: "LEANBOY / SOL" },
      { ...row, position: "exiting", pair: "EXITING / SOL", protection: { ...protection, status: "exiting" } },
      { ...row, position: "blocked", pair: "BLOCKED / SOL", protection: { ...protection, status: "blocked" } },
    ];
    mocks.read.mockResolvedValue(rows);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(["custom-positions", wallet], rows);
    render(<QueryClientProvider client={client}><CustomPositions wallet={wallet} /></QueryClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Buscar mis posiciones" }));
    expect(screen.queryByRole("switch", { name: "Piloto automático para SAM / SOL" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Autorizar piloto Pro" })).not.toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Piloto automático para LEANBOY / SOL" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "Piloto automático para EXITING / SOL" })).toBeDisabled();
    expect(screen.getByRole("switch", { name: "Piloto automático para BLOCKED / SOL" })).toBeDisabled();
    expect(client.getQueryData(["custom-positions", wallet])).toEqual(rows);
  });

  it("retira una posición al actualizar con su salida confirmada y muestra la lista vacía", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(["custom-positions", wallet], [row]);
    mocks.read.mockResolvedValue([{ ...row, protection: { ...newProtection("100000000", "SOL"), status: "closed" } }]);
    render(<QueryClientProvider client={client}><CustomPositions wallet={wallet} /></QueryClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Buscar mis posiciones" }));
    expect(screen.getByRole("switch", { name: "Piloto automático para COIN / SOL" })).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    await waitFor(() => expect(screen.queryByRole("switch", { name: "Piloto automático para COIN / SOL" })).not.toBeInTheDocument());
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Actualizar" })).toBeEnabled();
  });
});
describe("autorización Pro", () => {
  it("pausa y renueva el permiso anterior antes de encender y verificar Pro", async () => {
    await open();
    expect(mocks.grant).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Autorizar piloto Pro" }));
    await waitFor(() => expect(screen.getByRole("switch", { name: "Piloto automático para COIN / SOL" })).toBeChecked());
    expect(mocks.plan.mock.invocationCallOrder[0]).toBeLessThan(mocks.disable.mock.invocationCallOrder[0]!);
    expect(mocks.disable.mock.invocationCallOrder[0]).toBeLessThan(mocks.revoke.mock.invocationCallOrder[0]!);
    expect(mocks.revoke.mock.invocationCallOrder[0]).toBeLessThan(mocks.grant.mock.invocationCallOrder[0]!);
    expect(mocks.grant.mock.invocationCallOrder[0]).toBeLessThan(mocks.enable.mock.invocationCallOrder[0]!);
    expect(mocks.enable.mock.invocationCallOrder[0]).toBeLessThan(mocks.read.mock.invocationCallOrder[0]!);
  });
  it("no retira permisos cuando el servidor no puede comprobar que son propios", async () => {
    mocks.plan.mockRejectedValue(new Error("Other signers"));
    await open();fireEvent.click(screen.getByRole("button", { name: "Autorizar piloto Pro" }));
    await screen.findByRole("alert");
    expect(mocks.revoke).not.toHaveBeenCalled();expect(mocks.grant).not.toHaveBeenCalled();expect(mocks.enable).not.toHaveBeenCalled();
  });
  it("no necesita revocar si no hay un permiso anterior", async () => {
    mocks.plan.mockResolvedValue({ replace: false });
    await open();fireEvent.click(screen.getByRole("button", { name: "Autorizar piloto Pro" }));
    await waitFor(() => expect(screen.getByRole("switch", { name: "Piloto automático para COIN / SOL" })).toBeChecked());
    expect(mocks.revoke).not.toHaveBeenCalled();expect(mocks.disable).not.toHaveBeenCalled();expect(mocks.grant).toHaveBeenCalledOnce();
  });
  it("reactiva un permiso Pro ya concedido sin pedirlo de nuevo", async () => {
    mocks.plan.mockResolvedValue({ replace: false, granted: true });
    await open();fireEvent.click(screen.getByRole("button", { name: "Autorizar piloto Pro" }));
    await waitFor(() => expect(screen.getByRole("switch", { name: "Piloto automático para COIN / SOL" })).toBeChecked());
    expect(mocks.revoke).not.toHaveBeenCalled();expect(mocks.grant).not.toHaveBeenCalled();expect(mocks.enable).toHaveBeenCalledOnce();
  });
  it("un permiso sin verificar nunca se muestra como activo", async () => {
    mocks.read.mockResolvedValue([{ ...row, blocked: "permission" }]);
    await open();fireEvent.click(screen.getByRole("button", { name: "Autorizar piloto Pro" }));
    await screen.findByRole("alert");expect(screen.getByRole("switch", { name: "Piloto automático para COIN / SOL" })).not.toBeChecked();
  });

  it("permite alternar entre Swap fees y Autocompound en la cuenta autorizada", async () => {
    mocks.feeMode.mockResolvedValueOnce([{ ...row, feeMode: "compound" }]).mockResolvedValueOnce([{ ...row, feeMode: "harvest" }]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    client.setQueryData(["custom-positions", wallet], [{ ...row, feeMode: "harvest" }]);
    render(<QueryClientProvider client={client}><CustomPositions wallet={wallet} /></QueryClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Buscar mis posiciones" }));
    const swapBtn = await screen.findByRole("button", { name: "Swap fees" });
    const compoundBtn = screen.getByRole("button", { name: "Autocompound" });
    expect(swapBtn).toHaveAttribute("aria-pressed", "true");
    expect(compoundBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(compoundBtn);
    await waitFor(() => expect(screen.getByRole("button", { name: "Autocompound" })).toHaveAttribute("aria-pressed", "true"));
    expect(mocks.feeMode).toHaveBeenCalledWith({ data: { wallet, position: wallet, feeMode: "compound" } });
    fireEvent.click(screen.getByRole("button", { name: "Swap fees" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Swap fees" })).toHaveAttribute("aria-pressed", "true"));
    expect(mocks.feeMode).toHaveBeenCalledWith({ data: { wallet, position: wallet, feeMode: "harvest" } });
  });
  it("guarda y quita el Take Profit por escalones de PnL solo en posiciones con protección activa", async () => {
    const watching = newProtection("100000000", "SOL");
    mocks.takeProfit.mockResolvedValueOnce([{ ...row, protection: { ...watching, takeProfit: { stepPct: 30, level: 2, hitAt: null } } }]).mockResolvedValueOnce([{ ...row, protection: { ...watching, takeProfit: null } }]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    client.setQueryData(["custom-positions", wallet], [{ ...row, protection: watching }, { ...row, position: "plain", pair: "PLAIN / SOL" }]);
    render(<QueryClientProvider client={client}><CustomPositions wallet={wallet} /></QueryClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Buscar mis posiciones" }));
    await screen.findByRole("group", { name: "Take Profit rápido para COIN / SOL" });
    expect(screen.queryByRole("group", { name: "Take Profit rápido para PLAIN / SOL" })).toBeNull();
    expect(screen.getByText(/Con menos de 0\.005 SOL en comisiones, espera/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "+30%" }));
    await screen.findByText("Cada +30% de PnL · próxima cosecha en +90%");
    expect(screen.getByText("Cada +30% · próx. +90%")).toBeVisible();
    expect(mocks.takeProfit).toHaveBeenCalledWith({ data: { wallet, position: wallet, stepPct: 30 } });
    fireEvent.click(screen.getByRole("button", { name: "Quitar Take Profit" }));
    await screen.findByRole("button", { name: "Guardar Take Profit" });
    expect(mocks.takeProfit).toHaveBeenLastCalledWith({ data: { wallet, position: wallet } });
    const save = screen.getByRole("button", { name: "Guardar Take Profit" });
    fireEvent.change(screen.getByLabelText("Escalón de PnL para COIN / SOL"), { target: { value: "3" } });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Escalón de PnL para COIN / SOL"), { target: { value: "45" } });
    mocks.takeProfit.mockResolvedValueOnce([{ ...row, protection: { ...watching, takeProfit: { stepPct: 45, level: 0, hitAt: null } } }]);
    fireEvent.click(save);
    await screen.findByText("Cada +45% de PnL · próxima cosecha en +45%");
    expect(mocks.takeProfit).toHaveBeenLastCalledWith({ data: { wallet, position: wallet, stepPct: 45 } });
  });
});
