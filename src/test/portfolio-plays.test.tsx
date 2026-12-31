import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PortfolioPlays } from "@/components/portfolio-plays";
import type { PredictPosition } from "@/lib/predict";

const claim = vi.fn();
const sell = vi.fn();
const state = vi.hoisted(() => ({ won: [] as unknown[], odds: { up: 0.62, down: 0.38 } as { up: number; down: number } | undefined }));
vi.mock("@/components/open-predictions", () => ({ Countdown: () => null, useOpenPredictions: () => ({}), useSellPrediction: () => ({ sell, busy: null, msg: null, sheet: null }) }));
vi.mock("@/components/pending-claims", () => ({ usePrizeClaims: () => ({ wallet: "w", items: state.won, claim, busy: false, flow: null, sheet: null }) }));
vi.mock("@/components/predict-position-card", () => ({ usdcText: (m: string | bigint) => (Number(m) / 1e6).toFixed(2), usePositionOdds: () => state.odds, roundDurationText: () => null, PredictPositionCard: ({ onSell }: { onSell: () => void }) => <button onClick={onSell}>vender</button> }));
vi.mock("@/components/token-icon", () => ({ TokenIcon: () => null }));
vi.mock("@/lib/preferences", () => ({ MASK: "***", useHideBalances: () => [false] }));
afterEach(() => { cleanup(); state.won = []; state.odds = { up: 0.62, down: 0.38 }; claim.mockClear(); sell.mockClear(); });

const play = (over: Partial<PredictPosition>): PredictPosition => ({ pubkey: "p1", marketId: "m", title: "BTC Up or Down - 1:15PM-1:30PM ET", side: "up", outcome: "", contractsMicro: "9500000", costMicro: "5000000", valueMicro: "5500000", payoutMicro: "9500000", pnlMicro: null, closeTime: Math.floor(Date.now() / 1000) + 600, status: "open", result: null, ...over });
const view = (items: PredictPosition[]) => render(<PortfolioPlays state={{ items } as never} />);

it("no aparece sin jugadas abiertas ni premios", () => {
  expect(view([]).container.textContent).toBe("");
});

it("jugada abierta: muestra monto, premio y si va ganando con su porcentaje; al abrirla se puede cerrar antes", () => {
  view([play({})]);
  expect(screen.getByText("Vas ganando")).toBeTruthy();
  expect(screen.getByText(/62% de probabilidad/)).toBeTruthy();
  expect(screen.getByText("$5.00")).toBeTruthy();
  expect(screen.getByText("$9.50")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Ver jugada/ }));
  fireEvent.click(screen.getByText("vender"));
  expect(sell).toHaveBeenCalledTimes(1);
});

it("jugada que va perdiendo lo dice con su porcentaje", () => {
  view([play({ side: "down" })]);
  expect(screen.getByText("Vas perdiendo")).toBeTruthy();
  expect(screen.getByText(/38% de probabilidad/)).toBeTruthy();
});

it("muestra pérdida en vivo aunque la ronda vaya ganando", () => {
  view([play({ costMicro: "4830000", valueMicro: "3490000", payoutMicro: "6350000" })]);
  expect(screen.getByText("Vas ganando")).toBeTruthy();
  expect(screen.getByText("≈ -$1.34").className).toContain("text-destructive");
  expect(screen.getByText("$6.35")).toBeTruthy();
});

it("jugada ganada queda con botón Reclamar hasta cobrar", () => {
  const won = play({ pubkey: "p2", status: "closed", result: "yes" });
  state.won = [won];
  view([]);
  expect(screen.getByText("Ganaste")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Reclamar $9.50" }));
  expect(claim).toHaveBeenCalledWith(won);
});
