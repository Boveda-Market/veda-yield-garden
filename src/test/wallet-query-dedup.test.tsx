import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { useRealWallet, walletBalances } from "@/hooks/use-real-wallet";
import { useWalletTokens } from "@/hooks/use-wallet-extras";
import type { RealWalletResult } from "@/lib/solana-data";

const mocks = vi.hoisted(() => ({ read: vi.fn(), tokens: vi.fn() }));
vi.mock("@tanstack/react-start", async (original) => ({ ...(await original<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: mocks.read }));
vi.mock("@/lib/wallet-chain.functions", () => ({ getWalletTokenBalances: mocks.tokens }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const result: RealWalletResult = { success: true, data: { wallet: "a", sol: "0.01", usdc: "3", positions: [], positionsComplete: true, checkedAt: new Date().toISOString() } };
function Cash({ label, wallet = "a" }: { label: string; wallet?: string }) {
  const read = useRealWallet(wallet);
  const cash = walletBalances(read.data);
  return <p>{label}: {cash?.usdc.toString() ?? "loading"}</p>;
}
it("Billetera and the resumed deposit share one complete read and retain it on failure", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  mocks.read.mockResolvedValue(result);
  render(<QueryClientProvider client={client}><Cash label="Billetera" /><Cash label="Depósito" /></QueryClientProvider>);
  await screen.findByText("Billetera: 3000000");
  expect(screen.getByText("Depósito: 3000000")).toBeVisible();
  expect(mocks.read).toHaveBeenCalledTimes(1);
  mocks.read.mockResolvedValue({ success: false, error: "Temporary" });
  await client.invalidateQueries({ queryKey: ["real-solana", "a"] }, { cancelRefetch: false });
  expect(mocks.read).toHaveBeenCalledTimes(2);
  expect(screen.getByText("Billetera: 3000000")).toBeVisible();
  client.clear();
});
it("never shares the other account's cash read", async () => {
  const client = new QueryClient();
  mocks.read.mockImplementation(async ({ data }: { data: { wallet: string } }) => ({ ...result, data: { ...result.data, usdc: data.wallet === "a" ? "3" : "8" } }));
  render(<QueryClientProvider client={client}><Cash label="A" /><Cash label="B" wallet="b" /></QueryClientProvider>);
  await screen.findByText("A: 3000000");
  await screen.findByText("B: 8000000");
  expect(mocks.read).toHaveBeenCalledTimes(2);
  client.clear();
});
function Coins() { const tokens = useWalletTokens("a"); return <p>{tokens.isSuccess ? "coins ready" : "coins loading"}</p>; }
it("all coin displays share one authenticated batch rather than a request per coin", async () => {
  const client = new QueryClient();
  mocks.tokens.mockResolvedValue({ success: true, amounts: {} });
  render(<QueryClientProvider client={client}><Coins /><Coins /></QueryClientProvider>);
  await waitFor(() => expect(screen.getAllByText("coins ready")).toHaveLength(2));
  expect(mocks.tokens).toHaveBeenCalledTimes(1);
  client.clear();
});