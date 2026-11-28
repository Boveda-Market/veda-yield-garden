import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StablecoinWithdraw } from "@/components/stablecoin-withdraw";
import { withdrawalDestination } from "@/lib/withdrawal-destinations";

const m = vi.hoisted(() => ({ read: vi.fn(), quote: vi.fn(), create: vi.fn(), prepare: vi.fn(), status: vi.fn(), sign: vi.fn(), affiliate: vi.fn(), link: vi.fn(), linkStatus: vi.fn(), token: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: m.read }));
vi.mock("@/lib/stablecoin-withdraw.functions", () => ({ quoteStablecoinWithdraw: m.quote, createStablecoinWithdraw: m.create, prepareDollarWithdraw: m.prepare, stablecoinWithdrawStatus: m.status }));
vi.mock("@/lib/telegram-alerts.functions", () => ({ startTelegramLink: m.link, telegramLinkStatus: m.linkStatus }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ signAndSend: m.sign, getAccessToken: m.token }) }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => m.affiliate }));
vi.mock("@/components/gas-refill-card", () => ({ GasRefillCard: () => null }));

const wallet = "7eAb9SwyxdZj6jr88pMAnGAG41iPgMNa67xGT377zFT7";
const address = "GZ3wFmrMdXJAigwooa8GTginE6tLeTzgGLbXhgYTp7HR";
const quote = () => ({ quoteId: "a4ab6d24-f4e2-44f6-8d51-0480a077c52b", depositAmount: "24.5", settleAmount: "24.033178", expiresAt: new Date(Date.now() + 120_000).toISOString(), fee: "0.500000", gross: "25" });
beforeEach(() => {
  vi.clearAllMocks();
  m.read.mockResolvedValue({ success: true, data: { sol: "0.02", usdc: "30" } });
  m.quote.mockImplementation(async () => quote());
  m.create.mockImplementation(async () => ({ shiftId: "order-123", depositAddress: address, depositAmount: "24.5", settleAmount: "24.033178", expiresAt: new Date(Date.now() + 120_000).toISOString(), wallet }));
  m.prepare.mockResolvedValue({ transaction: [1, 2, 3], depositAmount: "24.500000" });
  m.sign.mockResolvedValue("1".repeat(64));
  m.status.mockResolvedValue({ status: "waiting" });
  m.token.mockResolvedValue("test-session-token");
  m.linkStatus.mockResolvedValue({ linked: false, enabled: true, muted: [] });
});
afterEach(cleanup);
function mount(id: "venmo" | "paypal" | "bitso") {
  const destination = withdrawalDestination(id);
  if (!destination) throw new Error("Missing destination");
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const close = vi.fn();
  render(<QueryClientProvider client={client}><StablecoinWithdraw wallet={wallet} destination={destination} onReadyChange={() => {}} onBusyChange={() => {}} onClose={close} /></QueryClientProvider>);
  fireEvent.change(screen.getByRole("textbox", { name: "Cantidad ($)" }), { target: { value: "25" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Dirección para recibir" }), { target: { value: address } });
  fireEvent.click(screen.getByRole("checkbox"));
  return { close, client };
}
describe("One-confirm stablecoin withdrawal", () => {
  it.each(["venmo", "paypal"] as const)("%s prepares, signs once, follows the order and can close", async (id) => {
    const { close } = mount(id);
    const confirm = screen.getByRole("button", { name: "Confirmar retiro" });
    await waitFor(() => expect(confirm).toBeEnabled());
    fireEvent.click(confirm);
    await waitFor(() => expect(m.status).toHaveBeenCalled());
    expect(m.quote).toHaveBeenCalledWith({ data: { wallet, destination: id, amount: "25" } });
    expect(m.create).toHaveBeenCalledTimes(1);
    expect(m.prepare).toHaveBeenCalledWith({ data: { wallet, address, amount: "25" } });
    expect(m.sign).toHaveBeenCalledTimes(1);
    expect(m.sign).toHaveBeenCalledWith(Uint8Array.from([1, 2, 3]));
    expect(m.affiliate).toHaveBeenCalledWith("1".repeat(64), "withdraw");
    fireEvent.click(screen.getByRole("button", { name: "Entendido, cerrar" }));
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("blocks signing when the reserve would not cover a checked transfer", async () => {
    m.read.mockResolvedValue({ success: true, data: { sol: "0.01", usdc: "30" } });
    mount("venmo");
    await waitFor(() => expect(m.quote).toHaveBeenCalled());
    expect(screen.getByRole("button", { name: "Confirmar retiro" })).toBeDisabled();
    expect(m.sign).not.toHaveBeenCalled();
  });
  it("never signs a provider order with a different reviewed amount", async () => {
    m.create.mockImplementation(async () => ({ shiftId: "order-123", depositAddress: address, depositAmount: "26", settleAmount: "24", expiresAt: new Date(Date.now() + 120_000).toISOString(), wallet }));
    mount("venmo");
    const confirm = screen.getByRole("button", { name: "Confirmar retiro" });
    await waitFor(() => expect(confirm).toBeEnabled());
    fireEvent.click(confirm);
    await waitFor(() => expect(m.prepare).toHaveBeenCalled());
    expect(m.sign).not.toHaveBeenCalled();
  });
  it("never signs an expired quote", async () => {
    m.quote.mockImplementation(async () => ({ ...quote(), expiresAt: new Date(Date.now() - 1000).toISOString() }));
    mount("venmo");
    await waitFor(() => expect(m.quote).toHaveBeenCalled());
    expect(screen.getByRole("button", { name: "Confirmar retiro" })).toBeDisabled();
    expect(m.sign).not.toHaveBeenCalled();
  });
});