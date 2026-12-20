import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PortfolioSummary } from "@/components/portfolio-summary";

const state = vi.hoisted(() => ({ heldPending: false, historyPending: true, hasNextPage: false, valued: true }));
vi.mock("@/hooks/use-wallet-extras", () => ({ useWalletExtrasUsd: () => ({ total: 0, pending: state.heldPending }) }));
vi.mock("@/hooks/use-meteora-history", () => ({ useMeteoraHistory: () => ({ query: { isPending: state.historyPending, isFetching: state.historyPending, hasNextPage: state.hasNextPage, isError: false }, complete: !state.historyPending && !state.hasNextPage, ready: !state.historyPending, pages: [], flows: [], records: [], poolPrices: {}, pnl: state.historyPending ? null : "0" }) }));
vi.mock("@/hooks/use-position-rows", () => ({ usePositionRows: () => ({ rows: state.valued ? [] : [{ p: { vaultId: "btc" }, value: null, fees: null, apr: null }], totalFees: 0, top: null }) }));
vi.mock("@/lib/preferences", () => ({ MASK: "***", useHideBalances: () => [false] }));
vi.mock("@/components/market-pulse", () => ({ MarketPulse: () => null }));
afterEach(() => { cleanup(); Object.assign(state, { heldPending: false, historyPending: true, hasNextPage: false, valued: true }); });

it("no anuncia totales listos hasta terminar historial, precios y saldo", () => {
  const report = vi.fn();
  const props = { wallet: "wallet", cashUsd: 10, solLamports: 0n, positions: [], positionsComplete: true, predictionsMicro: 0n, onHarvest: vi.fn(), onInitialPendingChange: report };
  const view = render(<PortfolioSummary {...props} />);
  expect(report).toHaveBeenLastCalledWith(true);
  state.historyPending = false; state.heldPending = true;
  view.rerender(<PortfolioSummary {...props} />);
  expect(report).toHaveBeenLastCalledWith(true);
  state.heldPending = false; state.valued = false;
  view.rerender(<PortfolioSummary {...props} />);
  expect(report).toHaveBeenLastCalledWith(true);
  state.valued = true;
  view.rerender(<PortfolioSummary {...props} />);
  expect(report).toHaveBeenLastCalledWith(false);
});

it("espera las páginas restantes del historial y las posiciones completas", () => {
  state.historyPending = false; state.hasNextPage = true;
  const report = vi.fn();
  const props = { wallet: "wallet", cashUsd: 10, positions: [], positionsComplete: false, predictionsMicro: 0n, onHarvest: vi.fn(), onInitialPendingChange: report };
  const view = render(<PortfolioSummary {...props} />);
  expect(report).toHaveBeenLastCalledWith(true);
  state.hasNextPage = false;
  view.rerender(<PortfolioSummary {...props} />);
  expect(report).toHaveBeenLastCalledWith(true);
  view.rerender(<PortfolioSummary {...props} positionsComplete />);
  expect(report).toHaveBeenLastCalledWith(false);
});
