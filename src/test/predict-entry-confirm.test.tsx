import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BovedaSession } from "@/hooks/use-boveda-session";
import type { LiveRound } from "@/lib/predict";
import type { ResumePlay } from "@/lib/resume-deposit";

const mock = vi.hoisted(() => ({ session: {} as BovedaSession, usdc: "0", wait: null as Promise<void> | null, sheet: vi.fn(), prepare: vi.fn(), execute: vi.fn(), record: vi.fn().mockResolvedValue({ ok: true }), buy: vi.fn(), positions: [] as unknown[], state: "pending" }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => mock.session }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => vi.fn() }));
vi.mock("@/hooks/use-activation-quote", () => ({ useActivationQuote: () => ({ data: { charge: 500_000n }, isFetching: false }) }));
vi.mock("@/lib/predict.functions", () => ({ preparePredictBuy: mock.prepare, executePredict: mock.execute, recordPredictRealPlay: mock.record, getPredictPositions: async () => ({ success: true, positions: mock.positions }), getPredictOrderStatus: async () => ({ success: true, state: mock.state }), preparePredictClaim: vi.fn(), preparePredictSell: vi.fn() }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: async () => { if (mock.wait) await mock.wait; return { success: true, data: { usdc: mock.usdc } }; } }));
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: (props: { label: string; needMicro: bigint; resumePlay: Omit<ResumePlay, "at" | "baseline"> }) => <button onClick={() => mock.buy(props)}>{props.label}</button> }));
vi.mock("@/components/predict-position-card", () => ({ PredictPositionCard: () => null }));
vi.mock("@/components/sol-convert-shortcut", () => ({ SolConvertShortcut: () => null }));
vi.mock("@/components/share-win", () => ({ ShareWin: () => null }));
vi.mock("@/components/gas-refill-card", () => ({ ActivationSheet: (props: { resumePlay?: Omit<ResumePlay, "at" | "baseline">; needMicro?: bigint }) => { mock.sheet(props); return null; } }));
vi.mock("@/components/login-nudge", () => ({ LoginSheet: () => null }));
vi.mock("@/components/action-success", () => ({ ActionSuccess: (props: { title: string }) => <h2>{props.title}</h2> }));
vi.mock("@tanstack/react-router", () => ({ Link: (props: { children?: unknown }) => <a>{props.children as string}</a> }));
import { PredictLive } from "@/components/predict-live";
import { LanguageProvider } from "@/lib/i18n";
import { peekPendingPlay, savePendingPlay, saveResumePlay } from "@/lib/resume-deposit";

const round = (): LiveRound => ({ marketId: "POLY-456", downMarketId: "POLY-457", eventId: "new", asset: "BTC", window: "5m", openTime: Date.now() / 1000 - 30, closeTime: Date.now() / 1000 + 270, upPrice: .4, downPrice: .6, volume: 0 });
const draft = { market: "BTC", window: "5m", side: "down" as const, amount: "5", roundId: "POLY-123", followLiveRound: true };
function view(r: LiveRound = round()) { return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><LanguageProvider forced="es"><PredictLive round={r} /></LanguageProvider></QueryClientProvider>); }
beforeEach(() => {
  localStorage.clear(); mock.usdc = "0"; mock.wait = null; mock.sheet.mockClear(); mock.prepare.mockReset(); mock.execute.mockClear(); mock.record.mockClear(); mock.buy.mockClear();
  mock.session = { ready: true, authenticated: true, userId: "test", walletAddress: "wallet", label: "Test", error: null, login: vi.fn(), logout: vi.fn(), signAndSend: vi.fn(), signOnly: vi.fn() };
});
afterEach(cleanup);


const held = { pubkey: "pos-new", marketId: "POLY-457", title: "BTC Up or Down", side: "down", outcome: "Down", contractsMicro: "8333333", costMicro: "5000000", valueMicro: "5000000", payoutMicro: "8333333", pnlMicro: "0", closeTime: Date.now() / 1000 + 270, status: "open", result: null, isYes: true };
async function play() {
  saveResumePlay({ ...draft, baseline: "0" }); mock.usdc = "6";
  mock.prepare.mockResolvedValue({ success: true, transaction: "dGVzdA==", context: "test", quote: { costMicro: "5000000", contractsMicro: "8333333" }, orderPubkey: "order", orderTicket: "ticket" });
  mock.execute.mockResolvedValue({ success: true, signature: "sig" });
  (mock.session.signOnly as ReturnType<typeof vi.fn>).mockResolvedValue(new Uint8Array([1]));
  view();
  fireEvent.click(await screen.findByRole("button", { name: "Confirmar jugada" }));
  expect(await screen.findByText("Confirmando tu entrada a la ronda…")).toBeVisible();
}
describe("entry confirmation", () => {
  beforeEach(() => { mock.positions = []; mock.state = "pending"; });
  it("confirms as soon as the position appears, even while the order feed still says pending", async () => {
    await play(); mock.positions = [held];
    expect(await screen.findByRole("heading", { name: "¡Predicción activa!" }, { timeout: 4000 })).toBeVisible();
    expect(mock.record).toHaveBeenCalledWith({ data: { wallet: "wallet", signature: "sig", asset: "BTC", window: "5m", side: "down", marketId: "POLY-457", costMicro: "5000000", order: "order", ticket: "ticket" } });
  });
  it("keeps waiting while neither the order nor a position confirms it", async () => {
    await play();
    await new Promise((r) => setTimeout(r, 1500));
    expect(screen.getByText("Confirmando tu entrada a la ronda…")).toBeVisible();
    expect(screen.queryByRole("heading", { name: "¡Predicción activa!" })).toBeNull();
    expect(mock.record).not.toHaveBeenCalled();
  });
  it("reports a refund instead of an entry when the order failed", async () => {
    await play(); mock.state = "refunded"; mock.positions = [held];
    expect(await screen.findByRole("heading", { name: "Orden no completada" }, { timeout: 4000 })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "¡Predicción activa!" })).toBeNull();
    expect(mock.record).not.toHaveBeenCalled();
  });
});
