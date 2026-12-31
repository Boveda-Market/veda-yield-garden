import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CustomPositions } from "@/components/custom-positions";
const wallet = "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91";
const mocks = vi.hoisted(() => ({ read: vi.fn(), plan: vi.fn(), disable: vi.fn(), enable: vi.fn(), grant: vi.fn(), revoke: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/custom-positions.functions", () => ({ customPositions: mocks.read, prepareCustomProPermission: mocks.plan, setCustomPositionPause: vi.fn(), setCustomProtection: vi.fn() }));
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
});
