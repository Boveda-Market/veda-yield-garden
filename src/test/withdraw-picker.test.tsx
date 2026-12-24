import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WithdrawPicker } from "@/components/withdraw-picker";

afterEach(cleanup);

/** The Retirar sheet must offer the Coinbase bank offramp once, first, and clearly recommended. */
describe("withdraw destination picker", () => {
  it.each([false, true])("offers only Coinbase even when cash access is %s", (cash) => {
    render(<WithdrawPicker cash={cash} onPick={() => {}} />);
    const names = screen.getAllByRole("listitem").map((el) => el.textContent ?? "");
    // The duplicate direct-USDC Coinbase tile is gone: exactly one Coinbase destination.
    expect(names.filter((n) => n.includes("Coinbase"))).toHaveLength(1);
    // It leads the list and carries the recommendation chip.
    expect(names[0] ?? "").toContain("Coinbase");
    expect(names[0] ?? "").toContain("Recomendado");
    expect(names).toHaveLength(1);
  });
});
