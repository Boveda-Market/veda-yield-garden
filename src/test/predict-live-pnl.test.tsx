import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LivePositionStats } from "@/components/predict-position-card";
import type { PredictPosition } from "@/lib/predict";
vi.mock("@/components/price-chart", () => ({ PriceChart: () => null }));
vi.mock("@/hooks/use-live-price", () => ({ useLivePrice: () => ({}) }));
vi.mock("@/hooks/use-price-to-beat", () => ({ usePriceToBeat: () => undefined }));
vi.mock("@/lib/predict-rounds-query", () => ({ useLiveRounds: () => ({ data: [] }) }));
afterEach(cleanup);
const p: PredictPosition = { pubkey: "p", marketId: "POLY-1", title: "Bitcoin Up or Down", side: "up", outcome: "Up", contractsMicro: "6350000", costMicro: "4830000", valueMicro: "3490000", payoutMicro: "6350000", pnlMicro: "1520000", closeTime: Math.floor(Date.now() / 1000) + 300, status: "open", result: null };
it.each([false, true])("shows the sell-value loss even when leading, compact=%s", (compact) => {
  render(<LivePositionStats p={p} price={95000} strike={94000} odds={{ up: 0.7, down: 0.3 }} compact={compact} />);
  expect(screen.getByText("≈ -$1.34").className).toContain("text-destructive");
  expect(screen.queryByText("+$1.52")).toBeNull();
  if (!compact) expect(screen.getByText("Vas ganando")).toBeTruthy();
});
it("positive PNL remains green even when the round is behind", () => {
  render(<LivePositionStats p={{ ...p, valueMicro: "5330000" }} price={93000} strike={94000} odds={{ up: 0.3, down: 0.7 }} />);
  expect(screen.getByText("≈ +$0.50").className).toContain("text-success");
  expect(screen.getByText("Vas perdiendo")).toBeTruthy();
});
it("missing sell value stays unavailable rather than using the potential payout", () => {
  render(<LivePositionStats p={{ ...p, valueMicro: null }} price={95000} strike={94000} odds={{ up: 0.7, down: 0.3 }} />);
  expect(screen.getByText("—")).toBeTruthy();
  expect(screen.queryByText("+$1.52")).toBeNull();
});
it("after expiry waits for the official result instead of showing live PNL", () => {
  render(<LivePositionStats p={{ ...p, closeTime: 1 }} price={95000} strike={94000} odds={{ up: 0.7, down: 0.3 }} />);
  expect(screen.getByText(/Confirmando el resultado oficial/)).toBeTruthy();
  expect(screen.queryByText("≈ -$1.34")).toBeNull();
});
