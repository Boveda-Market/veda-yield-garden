import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearPendingPlay, peekPendingPlay, RESUME_MAX_MS, resumePlayRoundId, savePendingPlay, saveResumePlay, peekResumePlay } from "@/lib/resume-deposit";

const state = vi.hoisted(() => ({ path: "/blog/example", session: { ready: true, authenticated: false, walletAddress: null as string | null }, navigate: vi.fn(), request: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => state.navigate, useRouterState: () => state.path }));
vi.mock("@/lib/session-host", () => ({ useHostedSession: () => state.session, requestSessionEngine: state.request }));
vi.mock("@/components/first-play-journey", () => ({ FirstPlayFunding: () => <div>Fondos con Coinbase</div> }));
import { PendingPlayReturn } from "@/components/session-host";

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); state.path = "/blog/example"; state.session = { ready: true, authenticated: false, walletAddress: null }; state.navigate.mockClear(); state.request.mockClear(); });
afterEach(cleanup);
const draft = { market: "BTC", window: "5m", side: "down" as const, amount: "5", roundId: "POLY-123", followLiveRound: true };

describe("return to a pending play", () => {
  it("opens guided funding only after verified access instead of jumping to the old ticket", async () => {
    savePendingPlay({ ...draft, entryJourney: true, chooseNewSide: true });
    const view = render(<PendingPlayReturn />);
    expect(screen.queryByText("Fondos con Coinbase")).toBeNull();
    state.session = { ready: true, authenticated: true, walletAddress: null }; view.rerender(<PendingPlayReturn />);
    expect(await screen.findByText("Fondos con Coinbase")).toBeVisible(); expect(state.navigate).not.toHaveBeenCalled();
  });
  it("survives losing tab storage on OAuth, but never authenticates from storage", () => {
    savePendingPlay(draft); sessionStorage.clear(); render(<PendingPlayReturn />);
    expect(peekPendingPlay()).toMatchObject(draft);
    expect(state.request).toHaveBeenCalled(); expect(state.navigate).not.toHaveBeenCalled();
  });
  it.each(["/", "/acceso", "/en/blog/example"])("returns from %s after verified login without waiting for a new wallet", (path) => {
    savePendingPlay(draft); state.path = path; const view = render(<PendingPlayReturn />);
    state.session = { ready: true, authenticated: true, walletAddress: null }; view.rerender(<PendingPlayReturn />);
    expect(state.navigate).toHaveBeenCalledWith({ to: "/mercados", replace: true });
    expect(peekPendingPlay()?.side).toBe("down");
  });
  it("does not redirect while the provider is still restoring access", () => {
    savePendingPlay(draft); state.session = { ready: false, authenticated: true, walletAddress: null }; render(<PendingPlayReturn />);
    expect(state.navigate).not.toHaveBeenCalled();
  });
  it("does not redirect a Coinbase return early or loop on the rounds page", () => {
    state.session.authenticated = true; saveResumePlay(draft); render(<PendingPlayReturn />);
    expect(state.navigate).not.toHaveBeenCalled(); cleanup();
    savePendingPlay(draft); state.path = "/mercados"; render(<PendingPlayReturn />); expect(state.navigate).not.toHaveBeenCalled();
  });
  it("discards an expired or cancelled intent without navigating", () => {
    savePendingPlay(draft, localStorage, Date.now() - RESUME_MAX_MS - 1); state.session.authenticated = true;
    render(<PendingPlayReturn />); expect(peekPendingPlay()).toBeNull(); expect(state.navigate).not.toHaveBeenCalled(); cleanup();
    savePendingPlay(draft); clearPendingPlay(); render(<PendingPlayReturn />); expect(state.navigate).not.toHaveBeenCalled();
  });
  it("reviews the current round on registration and funding returns, keeping side and amount", () => {
    savePendingPlay(draft); expect(resumePlayRoundId(peekPendingPlay()!, "POLY-456")).toBe("POLY-456");
    saveResumePlay({ ...draft, amount: "10", baseline: "0" }); const back = peekResumePlay()!;
    expect(resumePlayRoundId(back, "POLY-789")).toBe("POLY-789"); expect(back).toMatchObject({ side: "down", amount: "10", baseline: "0" });
  });
  it("never silently moves an existing exact-round review", () => {
    expect(resumePlayRoundId({ ...draft, followLiveRound: false, at: Date.now() }, "POLY-456")).toBe("POLY-123");
  });
});