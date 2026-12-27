import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ email: "packratagent@gmail.com", external: false, prepare: vi.fn(), execute: vi.fn(), sign: vi.fn() }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ ready: true, authenticated: true, externalWallet: mock.external, security: { email: mock.email }, walletAddress: "test-wallet", signOnly: mock.sign, signAndSend: vi.fn() }) }));
vi.mock("@/lib/predict.functions", () => ({ preparePredictSell: mock.prepare, executePredict: mock.execute }));
vi.mock("@/lib/wallet-actions", () => ({ buildSwap: vi.fn(), quoteSwap: vi.fn(), readTokenBalance: vi.fn(), JUPUSD_MINT: "x" }));
vi.mock("@/lib/notify", () => ({ notify: vi.fn() }));
vi.mock("@/lib/i18n", () => ({ useT: () => (text: string, v?: Record<string, string>) => text.replace("{v}", v?.["v"] ?? "") }));
import { PredictGuardControl, PredictGuardRow, usePredictGuard } from "@/components/predict-guard";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { readGuard, writeGuard } from "@/lib/predict-guard";
import type { PredictPosition } from "@/lib/predict";

const play = (title: string): PredictPosition => ({ pubkey: "pos1", marketId: "POLY-1", title, side: "up", outcome: "Up", contractsMicro: "7000000", costMicro: "5000000", valueMicro: "4900000", payoutMicro: "7000000", pnlMicro: null, closeTime: Math.floor(Date.now() / 1000) + 240, status: "open", result: null });
beforeEach(() => { localStorage.clear(); mock.email = "packratagent@gmail.com"; mock.external = false; mock.prepare.mockReset(); mock.execute.mockReset(); mock.sign.mockReset(); });
afterEach(cleanup);

describe("Protección equilibrada en la tarjeta", () => {
  it("opts in before entry and shares that choice with the open play", () => {
    const { rerender } = render(<PredictGuardControl costMicro="5000000" seconds={300} />);
    const sw = screen.getByRole("switch", { name: "Protección equilibrada" });
    expect(sw.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(sw);
    expect(readGuard("test-wallet").on).toBe(true);
    expect(screen.getByText("$6.00")).toBeTruthy();
    rerender(<PredictGuardRow p={play("Bitcoin Up or Down - 1:15PM-1:20PM ET")} />);
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("switch"));
    expect(readGuard("test-wallet").on).toBe(false);
  });
  it("uses the new quoted amount for a 15-minute entry", () => {
    mock.email = "locbassman@gmail.com";
    const { rerender } = render(<PredictGuardControl costMicro="5000000" seconds={900} />);
    fireEvent.click(screen.getByRole("switch"));
    rerender(<PredictGuardControl costMicro="10000000" seconds={900} />);
    expect(screen.getByText("$12.00")).toBeTruthy();
    expect(screen.getByText("60%")).toBeTruthy();
    expect(screen.getByText("$6.50")).toBeTruthy();
  });
  it("does not offer pre-entry protection to other accounts or 4-hour rounds", () => {
    mock.email = "otra@example.com";
    const { container, rerender } = render(<PredictGuardControl costMicro="5000000" seconds={300} />);
    expect(container.innerHTML).toBe("");
    mock.email = "packratagent@gmail.com";
    rerender(<PredictGuardControl costMicro="5000000" seconds={14_400} />);
    expect(container.innerHTML).toBe("");
  });
  it("starts off and shows the dollar levels of a $5 play once switched on", () => {
    render(<PredictGuardRow p={play("Bitcoin Up or Down - 1:15PM-1:20PM ET")} />);
    const sw = screen.getByRole("switch", { name: "Protección equilibrada" });
    expect(sw.getAttribute("aria-checked")).toBe("false");
    expect(screen.queryByText("$6.00")).toBeNull();
    fireEvent.click(sw);
    expect(screen.getByText("$6.00")).toBeTruthy();
    expect(screen.getByText("60%")).toBeTruthy();
    expect(screen.getByText("$3.25")).toBeTruthy();
  });
  it("keeps the $8 peak and shows its $6.80 floor when the card reopens", () => {
    writeGuard("test-wallet", () => ({ on: true, plays: { pos1: { armedAt: Date.now() - 60_000, shielded: true, peakMicro: "8000000" } } }));
    const first = render(<PredictGuardRow p={play("Bitcoin Up or Down - 1:15PM-1:20PM ET")} />);
    expect(screen.getByText("$6.80")).toBeTruthy();
    first.unmount();
    render(<PredictGuardRow p={play("Bitcoin Up or Down - 1:15PM-1:20PM ET")} />);
    expect(screen.getByText("$6.80")).toBeTruthy();
    expect(readGuard("test-wallet").plays["pos1"]?.peakMicro).toBe("8000000");
  });
  it("does not sign or execute when the fresh bid falls below the protected floor", async () => {
    writeGuard("test-wallet", () => ({ on: true, plays: { pos1: { armedAt: Date.now() - 60_000, shielded: true, peakMicro: "8000000" } } }));
    mock.prepare.mockResolvedValue({ success: true, estimateMicro: "6700000", transaction: "unused" });
    const p = { ...play("Bitcoin Up or Down - 1:15PM-1:20PM ET"), valueMicro: "6800000" };
    const refresh = vi.fn();
    const hook = renderHook(() => usePredictGuard(useBovedaSession(), [p], refresh));
    await waitFor(() => expect(mock.prepare).toHaveBeenCalledTimes(1));
    await act(async () => { await Promise.resolve(); });
    expect(mock.sign).not.toHaveBeenCalled();
    expect(mock.execute).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
    expect(readGuard("test-wallet").plays["pos1"]?.done).toBeUndefined();
    hook.unmount();
  });
  it("is hidden for other accounts, own wallets and 4 hour rounds", () => {
    mock.email = "otra@example.com";
    const { container, rerender } = render(<PredictGuardRow p={play("Bitcoin Up or Down - 1:15PM-1:20PM ET")} />);
    expect(container.innerHTML).toBe("");
    mock.email = "locbassman@gmail.com"; mock.external = true;
    rerender(<PredictGuardRow p={play("Bitcoin Up or Down - 1:15PM-1:20PM ET")} />);
    expect(container.innerHTML).toBe("");
    mock.external = false;
    rerender(<PredictGuardRow p={play("Bitcoin Up or Down - 1:00PM-5:00PM ET")} />);
    expect(container.innerHTML).toBe("");
  });
});
