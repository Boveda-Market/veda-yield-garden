import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PriceChart } from "@/components/price-chart";

vi.mock("@/lib/i18n", () => ({ useT: () => (text: string) => text }));
vi.mock("@/lib/markets", () => ({ fetchCandles: vi.fn().mockResolvedValue([]) }));
afterEach(cleanup);

const props = {
  market: "BTC" as const,
  points: [100, 101],
  odds: { up: 0.6, down: 0.4 },
  oddsSeries: [{ t: Date.now() - 1000, up: 0.55 }, { t: Date.now(), up: 0.6 }],
};

describe("Duel across round durations", () => {
  it.each(["5m", "15m", "4h"])("opens %s in Duel", (window) => {
    render(<PriceChart {...props} window={window} />);
    expect(screen.getByRole("tab", { name: "Duelo" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("Va ganando Sube")).toBeInTheDocument();
  });

  it("returns to Duel when switching from a classic view to another duration", () => {
    const { rerender } = render(<PriceChart {...props} window="5m" />);
    fireEvent.click(screen.getByRole("tab", { name: "Línea" }));
    expect(screen.getByRole("tab", { name: "Línea" })).toHaveAttribute("aria-selected", "true");
    for (const window of ["15m", "4h", "5m"]) {
      rerender(<PriceChart {...props} window={window} />);
      expect(screen.getByRole("tab", { name: "Duelo" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByLabelText("Va ganando Sube")).toBeInTheDocument();
    }
  });

  it.each(["5m", "15m", "4h"])("keeps compact %s cards in Duel without a style selector", (window) => {
    render(<PriceChart {...props} window={window} compact />);
    expect(screen.getByLabelText("Va ganando Sube")).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });
});