import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarketPulse } from "@/components/market-pulse";

const POOL = "8Xx3VeN92DsZksHs2nXMiJUcR5JBofqmbXqacoeUTj2g";
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function mount(changes?: { h1: number; h6: number; h24: number }, pairAddress = POOL) {
  const fetcher = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ pairs: [{
    chainId: "solana", pairAddress,
    baseToken: { symbol: "NVDAx", address: "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh" },
    quoteToken: { symbol: "USDC" }, priceUsd: "138.4", priceChange: changes,
    volume: { h24: 1_040_000 }, txns: { h24: { buys: 600, sells: 400 } },
  }] }) });
  vi.stubGlobal("fetch", fetcher);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><MarketPulse vaults={["nvda"]} /></QueryClientProvider>);
  return fetcher;
}

describe("NVIDIA market pulse", () => {
  it("queries the private pilot's exact pool and shows all three market changes", async () => {
    const fetcher = mount({ h1: 0.2, h6: -6.9, h24: 12.7 });
    expect(await screen.findByText("1 h ▲ +0.2%")).toBeInTheDocument();
    expect(screen.getByText("6 h ▼ -6.9%")).toBeInTheDocument();
    expect(screen.getByText("24 h ▲ +12.7%")).toBeInTheDocument();
    expect(screen.getByText("NVIDIA")).toBeInTheDocument();
    expect(screen.getByText("$138.40")).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledWith(`https://api.dexscreener.com/latest/dex/pairs/solana/${POOL}`, { signal: expect.any(AbortSignal) });
  });
  it("keeps absent market changes unavailable instead of inventing percentages", async () => {
    mount();
    await screen.findByText("$138.40");
    for (const label of ["1 h —", "6 h —", "24 h —"]) expect(screen.getByText(label)).toBeInTheDocument();
  });
  it("rejects statistics returned for a different pool", async () => {
    mount({ h1: 0.2, h6: 6.9, h24: 12.7 }, "another-pool");
    await screen.findByText("—");
    expect(screen.queryByText("24 h ▲ +12.7%")).not.toBeInTheDocument();
    expect(screen.queryByText("$138.40")).not.toBeInTheDocument();
  });
});