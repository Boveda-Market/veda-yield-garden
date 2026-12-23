import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mock = vi.hoisted(() => ({ prepare: vi.fn(), sign: vi.fn() }));
vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children: unknown }) => children }));
vi.mock("@/lib/gas-refill.functions", () => ({ prepareGasRefill: mock.prepare }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: vi.fn() }));
vi.mock("@/hooks/use-boveda-session", async (orig) => ({ ...(await orig<object>()), useBovedaSession: () => ({ walletAddress: "wallet-1", signAndSend: mock.sign }) }));
vi.mock("@/components/hot-vault-card", () => ({ HotVaultCard: () => null }));
vi.mock("@/components/deposit-simulation", () => ({ DepositSimulation: () => null }));
vi.mock("@/components/pool-details", () => ({ PoolDetails: () => null }));
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: () => null }));

import { GasRefillCard } from "@/components/gas-refill-card";

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("reserve refill card", () => {
  it("shows the price before the tap and never signs while it is still loading", async () => {
    mock.prepare.mockResolvedValue({ success: true, transaction: null, lamports: "20000000", chargeMicro: "1570000" });
    render(<QueryClientProvider client={new QueryClient()}><GasRefillCard sol={20_000_000n} usdc={30_000_000n} force target="deposit" /></QueryClientProvider>);
    expect(screen.getByRole("button", { name: /Recargar reserva de operaciones/ })).toBeDisabled();
    await waitFor(() => expect(screen.getByRole("button", { name: "Recargar reserva de operaciones (~$1.57)" })).toBeEnabled());
    expect(mock.prepare).toHaveBeenCalledWith({ data: { wallet: "wallet-1", quoteOnly: true, target: "deposit" } });
    expect(mock.sign).not.toHaveBeenCalled();
  });
  it("offers a retry instead of a blind charge when the price cannot be loaded", async () => {
    mock.prepare.mockRejectedValueOnce(new Error("network")).mockResolvedValue({ success: true, transaction: null, lamports: "1", chargeMicro: "900000" });
    render(<QueryClientProvider client={new QueryClient()}><GasRefillCard sol={20_000_000n} usdc={30_000_000n} force /></QueryClientProvider>);
    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Recargar reserva de operaciones (~$0.90)" })).toBeEnabled());
    expect(mock.sign).not.toHaveBeenCalled();
  });
});
