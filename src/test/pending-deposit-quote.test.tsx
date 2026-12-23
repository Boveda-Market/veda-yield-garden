import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PendingDepositQuote } from "@/components/pending-deposit-quote";
import { depositQuote } from "@/lib/deposit-quote";
import { VAULTS } from "@/lib/vaults";
import { LanguageProvider } from "@/lib/i18n";

const vault = VAULTS.find((v) => v.id === "btc")!;
afterEach(cleanup);
describe("pending deposit review", () => {
  it("shows the funded balance only after it is read and includes the actual estimated conversion cost", () => {
    const quote = depositQuote(10_000_000n, 8_880_000n, 0n, { balanceMicro: 18_418_243n, feePct: 0.1 });
    render(<PendingDepositQuote vault={vault} balance={18_418_243n} quote={quote} loading={false} onRetry={() => {}} />);
    expect(screen.getByText("Tu dinero ya está en Billetera")).toBeVisible();
    expect(quote.net).toBe(9_538_243n);
    expect(quote.inVault).toBe(9_523_936n);
    expect(screen.getByText("≈ $9.52")).toBeVisible();
    expect(screen.queryByText("Cargo de activación")).not.toBeInTheDocument();
    expect(screen.getByText("$8.88")).toBeVisible();
    expect(screen.getByText("$18.42")).toBeVisible();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
  it.each([undefined, 0n])("never claims money has arrived for balance %s", (balance) => {
    render(<PendingDepositQuote vault={vault} balance={balance} quote={null} loading onRetry={() => {}} />);
    expect(screen.queryByText("Tu dinero ya está en Billetera")).not.toBeInTheDocument();
    expect(screen.getByText("Confirmando tu saldo…")).toBeVisible();
    expect(screen.getByRole("status")).toBeVisible();
    expect(screen.queryByText("$5.00")).not.toBeInTheDocument();
  });
  it("preserves the chosen amount when the balance covers the charges", () => {
    const quote = depositQuote(20_000_000n, 8_880_000n, 0n, { balanceMicro: 100_000_000n, swaps: false });
    render(<PendingDepositQuote vault={vault} balance={100_000_000n} quote={quote} loading={false} onRetry={() => {}} />);
    expect(screen.getByText("≈ $20.00")).toBeVisible();
    expect(screen.getByText("$28.88")).toBeVisible();
  });
  it("does not disguise an insufficient balance as a valid minimum deposit", () => {
    const quote = depositQuote(10_000_000n, 8_880_000n, 0n, { balanceMicro: 9_000_000n });
    render(<PendingDepositQuote vault={vault} balance={9_000_000n} quote={quote} loading={false} onRetry={() => {}} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Necesitas más saldo");
  });
  it("translates the compact review into English", () => {
    render(<LanguageProvider forced="en"><PendingDepositQuote vault={vault} balance={20_000_000n} quote={depositQuote(10_000_000n, 0n, 0n)} loading={false} onRetry={() => {}} /></LanguageProvider>);
    expect(screen.getByText("Your money is now in Wallet")).toBeVisible();
    expect(screen.getByText("Total from your balance")).toBeVisible();
    expect(screen.getByText("Your vault's value can rise or fall with the market.")).toBeVisible();
  });
});
