import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

// The strategy pair the mocked reader always returns.
const mocks = vi.hoisted(() => ({
  pair: {
    btc: { address: "btc-pos", vaultId: "btc", symbol: "BTC", tokenAmount: "1", usdcAmount: "1", feeTokenAmount: "0", feeUsdcAmount: "0", locked: false },
    trump: { address: "trump-pos", vaultId: "trump", symbol: "TRUMP", tokenAmount: "1", usdcAmount: "1", feeTokenAmount: "0", feeUsdcAmount: "0", locked: false },
  },
}));

// jsdom has no layout engine: the action sheet measures itself with these.
class ObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = globalThis.ResizeObserver || (ObserverStub as unknown as typeof ResizeObserver);
if (!Element.prototype.scrollTo) Element.prototype.scrollTo = () => {};
if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};

vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: unknown }) => children, useRouter: () => null, useNavigate: () => vi.fn() }));
vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@/hooks/use-boveda-session", async (orig) => ({ ...(await orig<object>()), useBovedaSession: () => ({ authenticated: true, ready: true, login: vi.fn() }) }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({ data: { success: true, data: { positions: [mocks.pair.btc, mocks.pair.trump], positionsComplete: true, usdc: "10", sol: "1", checkedAt: new Date().toISOString() } }, refetch: vi.fn() }),
  useQueryClient: () => ({ getQueryData: () => undefined, invalidateQueries: vi.fn() }),
  useQueries: ({ queries }: { queries: unknown[] }) => queries.map(() => ({ data: undefined })),
  useInfiniteQuery: () => ({ data: undefined, isPending: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn() }),
}));
vi.mock("@/hooks/use-strategy-pairs", () => ({ useStrategyPairs: () => [mocks.pair], useStrategyEver: () => true }));
vi.mock("@/components/open-predictions", () => ({ WalletOpenPredictions: () => null, OpenPredictions: () => null, useOpenPredictions: () => ({ items: [] }) }));
vi.mock("@/components/pending-claims", () => ({ PendingClaims: () => null }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: vi.fn() }));
vi.mock("@/lib/autopilot.functions", () => ({ autopilotStatus: vi.fn(), enableAutopilot: vi.fn(), disableAutopilot: vi.fn() }));
vi.mock("@/lib/migrate-policy.functions", () => ({ getMigratePolicy: vi.fn(async () => ({ enabled: false })), setMigratePolicy: vi.fn() }));
vi.mock("@/components/deposit-simulation", () => ({ DepositSimulation: () => null }));
vi.mock("@/components/withdrawal-simulation", () => ({ WithdrawalSimulation: () => null }));
vi.mock("@/components/harvest-dialog", () => ({ HarvestDialog: () => null }));
vi.mock("@/components/pool-yield", () => ({ PoolYield: () => null }));
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: () => null }));
vi.mock("@/components/real-portfolio-panel", () => ({ RealPortfolioPanel: () => null }));
vi.mock("@/components/portfolio-summary", () => ({ PortfolioSummary: () => null }));
vi.mock("@/components/rebalance-button", () => ({ RebalanceButton: () => null }));
vi.mock("@/components/strategy-deposit", () => ({ StrategyDeposit: () => null }));
vi.mock("@/components/harvest-all-dialog", () => ({ HarvestAllDialog: () => null }));
vi.mock("@/components/multi-close-sheet", () => ({ MultiCloseSheet: () => null }));
vi.mock("@/components/strategy-pilot", () => ({ StrategyPilot: () => null }));

import { RealOverview } from "@/components/real-overview";

afterEach(cleanup);
const card = () => document.querySelector("[data-strategy-card]");

it("shows a Cerrar button that closes the strategy pop-up", () => {
  render(<RealOverview portfolioOnly walletAddress="wallet-1" onDetails={vi.fn()} />);
  expect(card()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Bitcoin \+ TRUMP/ }));
  expect(card()).not.toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(card()).toBeNull();
});

it("returns to the strategy pop-up after closing a single vault opened from it", () => {
  render(<RealOverview portfolioOnly walletAddress="wallet-1" onDetails={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: /Bitcoin \+ TRUMP/ }));
  fireEvent.click(screen.getByRole("button", { name: "Ver rendimiento de Bitcoin" }));
  // The individual card is open and the strategy pop-up is not.
  expect(screen.getByText("Parte de tu estrategia Bitcoin + TRUMP. Añade, cosecha o cierra desde su tarjeta en Mi Portafolio.")).toBeInTheDocument();
  expect(card()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(card()).not.toBeNull();
});

it("opens the same strategy card from the Bóvedas pill when the strategy is active", () => {
  render(<RealOverview walletAddress="wallet-1" onDetails={vi.fn()} />);
  expect(card()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Estrategia Bitcoin \+ TRUMP/ }));
  expect(card()).not.toBeNull();
});

it("from Bóvedas, a coin box opens its own card and closing returns to the strategy card", () => {
  render(<RealOverview walletAddress="wallet-1" onDetails={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: /Estrategia Bitcoin \+ TRUMP/ }));
  fireEvent.click(screen.getByRole("button", { name: "Ver rendimiento de Bitcoin" }));
  expect(card()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(card()).not.toBeNull();
});
