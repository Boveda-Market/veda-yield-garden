import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BovedaSession } from "@/hooks/use-boveda-session";
import type { LiveRound } from "@/lib/predict";
import type { ResumePlay } from "@/lib/resume-deposit";

const mock = vi.hoisted(() => ({ session: {} as BovedaSession, usdc: "0", wait: null as Promise<void> | null, sheet: vi.fn(), prepare: vi.fn(), execute: vi.fn(), buy: vi.fn() }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => mock.session }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => vi.fn() }));
vi.mock("@/hooks/use-activation-quote", () => ({ useActivationQuote: () => ({ data: { charge: 500_000n }, isFetching: false }) }));
vi.mock("@/lib/predict.functions", () => ({ preparePredictBuy: mock.prepare, executePredict: mock.execute, recordPredictRealPlay: vi.fn().mockResolvedValue({ ok: true }), getPredictPositions: async () => ({ success: true, positions: [] }), getPredictOrderStatus: vi.fn(), preparePredictClaim: vi.fn(), preparePredictSell: vi.fn() }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: async () => { if (mock.wait) await mock.wait; return { success: true, data: { usdc: mock.usdc } }; } }));
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: (props: { label: string; needMicro: bigint; resumePlay: Omit<ResumePlay, "at" | "baseline"> }) => <button onClick={() => mock.buy(props)}>{props.label}</button> }));
vi.mock("@/components/predict-position-card", () => ({ PredictPositionCard: () => null }));
vi.mock("@/components/sol-convert-shortcut", () => ({ SolConvertShortcut: () => null }));
vi.mock("@/components/share-win", () => ({ ShareWin: () => null }));
vi.mock("@/components/gas-refill-card", () => ({ ActivationSheet: (props: { resumePlay?: Omit<ResumePlay, "at" | "baseline">; needMicro?: bigint }) => { mock.sheet(props); return null; } }));
vi.mock("@/components/login-nudge", () => ({ LoginSheet: () => null }));
vi.mock("@/components/action-success", () => ({ ActionSuccess: () => null }));
vi.mock("@tanstack/react-router", () => ({ Link: () => null }));
import { PredictLive } from "@/components/predict-live";
import { LanguageProvider } from "@/lib/i18n";
import { peekPendingPlay, savePendingPlay, saveResumePlay } from "@/lib/resume-deposit";
import { readGuard } from "@/lib/predict-guard";

const round = (): LiveRound => ({ marketId: "POLY-456", downMarketId: "POLY-457", eventId: "new", asset: "BTC", window: "5m", openTime: Date.now() / 1000 - 30, closeTime: Date.now() / 1000 + 270, upPrice: .4, downPrice: .6, volume: 0 });
const draft = { market: "BTC", window: "5m", side: "down" as const, amount: "5", roundId: "POLY-123", followLiveRound: true };
function view(r: LiveRound = round(), lang: "es" | "en" = "es") { return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><LanguageProvider forced={lang}><PredictLive round={r} /></LanguageProvider></QueryClientProvider>); }
beforeEach(() => {
  localStorage.clear(); mock.usdc = "0"; mock.wait = null; mock.sheet.mockClear(); mock.prepare.mockReset(); mock.execute.mockClear(); mock.buy.mockClear();
  mock.session = { ready: true, authenticated: true, userId: "test", walletAddress: "wallet", label: "Test", error: null, login: vi.fn(), logout: vi.fn(), signAndSend: vi.fn(), signOnly: vi.fn() };
});
afterEach(cleanup);

describe("normal first-play ticket", () => {
  it("offers protection before confirmation only for the pilot account without signing", async () => {
    mock.session.security = { email: "packratagent@gmail.com" } as NonNullable<BovedaSession["security"]>;
    saveResumePlay({ ...draft, baseline: "0" }); mock.usdc = "6";
    mock.prepare.mockResolvedValue({ success: true, transaction: "unsigned-test", context: "test", quote: { costMicro: "5000000", contractsMicro: "8333333" } });
    view();
    const confirm = await screen.findByRole("button", { name: "Confirmar jugada" }, { timeout: 3000 });
    const control = screen.getByRole("switch", { name: "Protección equilibrada" });
    expect(control).not.toBeChecked();
    expect(control.compareDocumentPosition(confirm) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(control);
    expect(readGuard("wallet").on).toBe(true);
    expect(within(control.parentElement!.parentElement!).getByText("$6.00")).toBeVisible();
    expect(confirm).toBeEnabled();
    expect(mock.execute).not.toHaveBeenCalled();
    expect(mock.session.signOnly).not.toHaveBeenCalled();
  });
  it("opens five dollars on the current round, preserving the side and without signing", async () => {
    savePendingPlay(draft); view();
    expect(screen.getByRole("heading", { name: /Predecir Baja/ })).toBeVisible();
    expect(screen.getByLabelText("Estás poniendo ($)")).toHaveValue("5");
    expect(screen.queryByRole("heading", { name: /La ronda que elegiste ya cerró/ })).toBeNull();
    await waitFor(() => expect(screen.getByRole("button", { name: "Comprar USDC" })).toBeVisible());
    fireEvent.click(screen.getByRole("button", { name: "Comprar USDC" }));
    expect(mock.buy).toHaveBeenCalledWith(expect.objectContaining({ needMicro: 5_500_000n, resumePlay: expect.objectContaining({ amount: "5", side: "down", followLiveRound: true, chooseNewSide: true }) }));
    expect(peekPendingPlay()).toBeNull(); expect(mock.execute).not.toHaveBeenCalled(); expect(mock.session.signOnly).not.toHaveBeenCalled();
  });
  it("waits for the verified wallet before consuming the pending play", () => {
    savePendingPlay(draft); mock.session.walletAddress = null; view();
    expect(peekPendingPlay()?.amount).toBe("5"); expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("requires the user's confirmation when dollars and reserve are sufficient", async () => {
    saveResumePlay({ ...draft, baseline: "0" }); mock.usdc = "6";
    mock.prepare.mockResolvedValue({ success: true, transaction: "unsigned-test", context: "test", quote: { costMicro: "5000000", contractsMicro: "8333333" } });
    view();
    expect(await screen.findByRole("button", { name: "Confirmar jugada" }, { timeout: 3000 })).toBeEnabled();
    expect(screen.getByLabelText("Estás poniendo ($)")).toHaveValue("5");
    expect(screen.queryByRole("button", { name: "Comprar USDC" })).toBeNull();
    expect(mock.prepare).toHaveBeenCalledWith({ data: { wallet: "wallet", marketId: "POLY-456", isYes: false, amount: "5000000" } });
    expect(mock.execute).not.toHaveBeenCalled(); expect(mock.session.signOnly).not.toHaveBeenCalled();
  });
  it("resumes a Coinbase return on the current round and includes missing reserve in funding", async () => {
    saveResumePlay({ ...draft, baseline: "0" }); mock.usdc = "5"; view();
    await waitFor(() => expect(screen.getByRole("button", { name: "Comprar USDC" })).toBeVisible());
    fireEvent.click(screen.getByRole("button", { name: "Comprar USDC" }));
    expect(mock.buy).toHaveBeenCalledWith(expect.objectContaining({ needMicro: 500_000n }));
    expect(screen.queryByRole("heading", { name: /La ronda que elegiste ya cerró/ })).toBeNull(); expect(mock.execute).not.toHaveBeenCalled();
  });
  it("never quotes or asks for activation before the balance is read, so the amount stays editable", async () => {
    mock.wait = new Promise(() => {}); saveResumePlay({ ...draft, baseline: "0" }); view();
    await new Promise((r) => setTimeout(r, 800));
    expect(mock.prepare).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Estás poniendo ($)")).toHaveValue("5");
    expect(screen.getByRole("button", { name: "$10" })).toBeEnabled();
  });
  it("hands the play to the activation card so buying dollars there still returns to the round", async () => {
    savePendingPlay(draft); view();
    await waitFor(() => expect(mock.sheet).toHaveBeenLastCalledWith(expect.objectContaining({ needMicro: 5_500_000n, resumePlay: expect.objectContaining({ market: "BTC", window: "5m", side: "down", amount: "5", followLiveRound: true, chooseNewSide: true }) })));
  });
  it("returns from Coinbase with the chosen amount but no selected side or automatic quote", async () => {
    saveResumePlay({ ...draft, amount: "20", baseline: "0", chooseNewSide: true }); mock.usdc = "25"; view();
    await waitFor(() => expect(screen.getByRole("button", { name: "$20" })).toHaveAttribute("aria-pressed", "true"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(mock.prepare).not.toHaveBeenCalled(); expect(mock.execute).not.toHaveBeenCalled();
    expect(mock.session.signOnly).not.toHaveBeenCalled(); expect(peekPendingPlay()).toBeNull();
  });
  it.each(["up", "down"] as const)("returns after a repeat %s play top-up with no side, even in a new round", async (side) => {
    savePendingPlay({ ...draft, side, amount: "20" });
    const first = view();
    fireEvent.click(await screen.findByRole("button", { name: "Comprar USDC" }));
    const props = mock.buy.mock.lastCall?.[0] as { resumePlay: Omit<ResumePlay, "at" | "baseline"> };
    expect(props.resumePlay.chooseNewSide).toBe(true);
    first.unmount();
    saveResumePlay({ ...props.resumePlay, baseline: "0" }); mock.usdc = "25";
    view({ ...round(), marketId: "POLY-next", upPrice: .7, downPrice: .3 });
    await waitFor(() => expect(screen.getByRole("button", { name: "$20" })).toHaveAttribute("aria-pressed", "true"));
    expect(screen.getByRole("status")).toHaveTextContent("Elige una nueva jugada con las probabilidades actuales.");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(mock.prepare).not.toHaveBeenCalled(); expect(mock.execute).not.toHaveBeenCalled();
    expect(mock.session.signOnly).not.toHaveBeenCalled();
  });
  it.each(["es", "en"] as const)("shows the fresh-choice notice in %s without opening a review", async (lang) => {
    saveResumePlay({ ...draft, baseline: "0", chooseNewSide: true }); mock.usdc = "10";
    view(round(), lang);
    expect(await screen.findByRole("status")).toHaveTextContent(lang === "es" ? "Elige una nueva jugada con las probabilidades actuales." : "Choose a new play with the current odds.");
    expect(screen.queryByRole("dialog")).toBeNull(); expect(mock.prepare).not.toHaveBeenCalled();
  });
  it("does not consume the account-and-Coinbase journey before funding", () => {
    savePendingPlay({ ...draft, entryJourney: true, chooseNewSide: true }); view();
    expect(peekPendingPlay()?.entryJourney).toBe(true);
    expect(screen.queryByRole("dialog")).toBeNull(); expect(mock.prepare).not.toHaveBeenCalled();
  });
  it("accepts a new-side amount when funding finishes on the already mounted rounds page", async () => {
    savePendingPlay({ ...draft, entryJourney: true, chooseNewSide: true }); view();
    savePendingPlay({ ...draft, amount: "20", chooseNewSide: true });
    await waitFor(() => expect(screen.getByRole("button", { name: "$20" })).toHaveAttribute("aria-pressed", "true"));
    expect(peekPendingPlay()).toBeNull(); expect(screen.queryByRole("dialog")).toBeNull(); expect(mock.prepare).not.toHaveBeenCalled();
  });
  it("keeps the closed-round warning for a previously exact-round ticket", async () => {
    savePendingPlay({ ...draft, followLiveRound: false }); view();
    expect(await screen.findByRole("heading", { name: /La ronda que elegiste ya cerró/ })).toBeVisible();
    expect(mock.execute).not.toHaveBeenCalled();
  });
});