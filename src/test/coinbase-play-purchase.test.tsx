import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
const m = vi.hoisted(() => ({ read: vi.fn(), buy: vi.fn(), leave: vi.fn() }));
vi.mock("@/lib/token-transfer.functions", () => ({ prepareTokenTransfer: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: true, walletAddress: "wallet" }) }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: m.read }));
vi.mock("@/lib/coinbase-offramp.functions", () => ({ startCoinbaseBuy: m.buy, coinbaseOnrampStatus: () => Promise.resolve({ done: false }), recordCoinbaseOnramp: vi.fn() }));
vi.mock("@/lib/coinbase-navigation", () => ({ navigateToCoinbase: m.leave }));
vi.mock("@/components/incoming-funds", () => ({ IncomingFunds: () => null }));
vi.mock("@/components/idle-logout", () => ({ holdSessionForExternalFlow: () => () => {} }));
vi.mock("@/components/sofia-guide", () => ({ SofiaGuide: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/components/moneygram-cash", () => ({ MoneygramCash: () => null, useMoneygramAccess: () => ({ data: null }) }));
import { BuyUsdc } from "@/components/buy-usdc";
import { LanguageProvider } from "@/lib/i18n";
import { peekResumePlay } from "@/lib/resume-deposit";
const clients: QueryClient[] = [];
beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); m.read.mockResolvedValue({ success: true, data: { usdc: "0", sol: "0.02" } }); m.buy.mockResolvedValue({ success: true, url: "https://pay.coinbase.com/test" }); });
afterEach(() => { cleanup(); clients.splice(0).forEach((c) => c.clear()); });
function view(play: boolean, lang: "es" | "en" = "es", need = 5_000_000n, stake = "5", total = 5_000_000n) {
  const client = new QueryClient(); clients.push(client);
  return render(<QueryClientProvider client={client}><LanguageProvider forced={lang}><BuyUsdc coinbaseOnly label="Coinbase test" needMicro={need} fundingTotalMicro={total} {...(play ? { resumePlay: { market: "BTC", window: "5m", side: "up" as const, amount: stake, chooseNewSide: true } } : {})} /></LanguageProvider></QueryClientProvider>);
}
it.each(["es", "en"] as const)("discloses the $1 cushion in %s then requests $6 while keeping a $5 play", async (lang) => {
  view(true, lang);
  expect(screen.getByText(lang === "es" ? "Colchón para tu jugada de $5" : "Cushion for your $5 play").parentElement).toHaveTextContent("$1.00");
  expect(screen.getByText(lang === "es" ? "USDC a recibir" : "USDC to receive").parentElement).toHaveTextContent("$6.00");
  fireEvent.click(screen.getByRole("button", { name: "Coinbase test" }));
  await waitFor(() => expect(m.buy).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ amountUsd: 6, receiveExact: true }) })));
  expect(peekResumePlay()).toMatchObject({ amount: "5", baseline: "0", chooseNewSide: true });
});
it("rechecks the real wallet and only completes the $0.46 shortfall plus cushion", async () => {
  m.read.mockResolvedValue({ success: true, data: { usdc: "4.54", sol: "0.02" } });
  view(true, "es", 460_000n);
  fireEvent.click(screen.getByRole("button", { name: "Coinbase test" }));
  await waitFor(() => expect(m.buy).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ amountUsd: 2, receiveExact: true }) })));
  expect(peekResumePlay()).toMatchObject({ amount: "5", baseline: "4540000" });
});
it.each(["es", "en"] as const)("shows the reserve and rounding in %s and requests the displayed seven dollars", async (lang) => {
  view(true, lang, 5_250_000n, "5", 5_250_000n);
  expect(screen.getByText(lang === "es" ? "Reserva de operaciones" : "Operations reserve").parentElement).toHaveTextContent("$0.25");
  expect(screen.getByText(lang === "es" ? "Redondeo" : "Rounding").parentElement).toHaveTextContent("$0.75");
  expect(screen.getByText(lang === "es" ? "USDC a recibir" : "USDC to receive").parentElement).toHaveTextContent("$7.00");
  fireEvent.click(screen.getByRole("button", { name: "Coinbase test" }));
  await waitFor(() => expect(m.buy).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ amountUsd: 7, receiveExact: true }) })));
});
it("does not add a cushion to vault funding", async () => {
  view(false);
  expect(screen.queryByText(/colchón/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Coinbase test" }));
  await waitFor(() => expect(m.buy).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ amountUsd: 5 }) })));
  expect(m.buy.mock.calls[0]?.[0].data).not.toHaveProperty("receiveExact");
});
it.each(["es", "en"] as const)("requests a $20 play without a cushion in %s, even when only $5 is missing", async (lang) => {
  m.read.mockResolvedValue({ success: true, data: { usdc: "15", sol: "0.02" } });
  view(true, lang, 5_000_000n, "20", 20_000_000n);
  expect(screen.getByText(lang === "es" ? "USDC a recibir" : "USDC to receive").parentElement).toHaveTextContent("$5.00");
  expect(screen.queryByText(lang === "es" ? /colchón/ : /cushion/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Coinbase test" }));
  await waitFor(() => expect(m.buy).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ amountUsd: 5, receiveExact: true }) })));
  expect(peekResumePlay()).toMatchObject({ amount: "20", baseline: "15000000" });
});
