import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ email: "packratagent@gmail.com", sign: vi.fn(), send: vi.fn() }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ ready: true, authenticated: true, externalWallet: false, security: { email: mock.email }, walletAddress: "test-wallet", signOnly: mock.sign, signAndSend: mock.send }) }));
vi.mock("@/lib/i18n", () => ({ useT: () => (text: string, v?: Record<string, string>) => Object.entries(v ?? {}).reduce((s, [k, x]) => s.split(`{${k}}`).join(x), text) }));
import { PredictPaper } from "@/components/predict-paper";
import { readPaper } from "@/lib/predict-paper";
import type { LiveRound } from "@/lib/predict";

const T0 = 1_800_000_000_000;
const round = (up: number, window: LiveRound["window"] = "5m"): LiveRound => ({ eventId: "e", asset: "BTC", window, openTime: T0 / 1000, closeTime: T0 / 1000 + 300, marketId: "POLY-1", downMarketId: "POLY-2", upPrice: up, downPrice: 1 - up, volume: 0 });
beforeEach(() => { localStorage.clear(); mock.email = "packratagent@gmail.com"; mock.sign.mockReset(); mock.send.mockReset(); vi.useFakeTimers(); vi.setSystemTime(T0); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("tarjeta Prueba sin dinero", () => {
  it("stays hidden for every other account, including the second pilot", () => {
    mock.email = "locbassman@gmail.com";
    const { container } = render(<PredictPaper rounds={[round(0.2)]} round={round(0.2)} fresh />);
    expect(container.innerHTML).toBe("");
  });
  it("follows the real round's odds and logs the protection without signing anything", () => {
    const { rerender } = render(<PredictPaper rounds={[round(0.2)]} round={round(0.2)} fresh />);
    fireEvent.click(screen.getByRole("button", { name: /Probar Sube/ }));
    expect(readPaper("test-wallet")).toHaveLength(1);
    expect(screen.getByText("Espera inicial")).toBeTruthy();
    const up = [round(0.28)];
    rerender(<PredictPaper rounds={up} round={up[0]!} fresh />);
    act(() => { vi.advanceTimersByTime(30_000); });
    expect(screen.getByText("Tocó +20%: ganancia protegida activa. Piso $6.20.")).toBeTruthy();
    expect(screen.getAllByText("$7.00")).toHaveLength(2);
    const back = [round(0.248)];
    rerender(<PredictPaper rounds={back} round={back[0]!} fresh />);
    act(() => { vi.advanceTimersByTime(2_000); });
    expect(screen.getByText("Cierre simulado por ganancia protegida: $6.20.")).toBeTruthy();
    expect(screen.getByRole("status", { name: "Resultado acumulado" }).textContent).toBe("+$1.20");
    fireEvent.click(screen.getByRole("button", { name: "Reiniciar a cero" }));
    expect(screen.getByRole("status", { name: "Resultado acumulado" }).textContent).toBe("$0.00");
    expect(readPaper("test-wallet")).toHaveLength(1);
    expect(screen.getByText("Cierre simulado por ganancia protegida: $6.20.")).toBeTruthy();
    expect(mock.sign).not.toHaveBeenCalled();
    expect(mock.send).not.toHaveBeenCalled();
  });
  it("does not use stale odds and offers no test on 4-hour rounds", () => {
    const { rerender } = render(<PredictPaper rounds={[round(0.2)]} round={round(0.2)} fresh />);
    fireEvent.click(screen.getByRole("button", { name: /Probar Baja/ }));
    rerender(<PredictPaper rounds={[round(0.9)]} round={round(0.9)} fresh={false} />);
    act(() => { vi.advanceTimersByTime(40_000); });
    expect(readPaper("test-wallet")[0]?.lastMicro).toBe("5000000");
    expect(readPaper("test-wallet")[0]?.events.map((e) => e.kind)).toEqual(["start"]);
    rerender(<PredictPaper rounds={[round(0.2, "4h")]} round={round(0.2, "4h")} fresh />);
    expect(screen.queryByRole("button", { name: /Probar Sube/ })).toBeNull();
    expect(screen.getByText("La prueba usa solo rondas de 5 y 15 minutos.")).toBeTruthy();
  });
  it("freezes a triggered test, retains its breakdown on remount, and deletes only on request", () => {
    const view = render(<PredictPaper rounds={[round(0.2)]} round={round(0.2)} fresh />);
    fireEvent.click(screen.getByRole("button", { name: /Probar Sube/ }));
    view.rerender(<PredictPaper rounds={[round(0.28)]} round={round(0.28)} fresh />);
    act(() => { vi.advanceTimersByTime(30_000); });
    view.rerender(<PredictPaper rounds={[round(0.244)]} round={round(0.244)} fresh />);
    act(() => { vi.advanceTimersByTime(2_000); });
    expect(screen.getByText("Cierre simulado por ganancia protegida: $6.10.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Detener y borrar esta prueba" })).toBeNull();
    view.unmount();
    render(<PredictPaper rounds={[round(0.4)]} round={round(0.4)} fresh />);
    act(() => { vi.advanceTimersByTime(20_000); });
    expect(screen.getByText("Cierre simulado por ganancia protegida: $6.10.")).toBeTruthy();
    expect(screen.getByRole("status", { name: "Resultado acumulado" }).textContent).toBe("+$1.10");
    fireEvent.click(screen.getByRole("button", { name: "Borrar esta prueba" }));
    expect(readPaper("test-wallet")).toHaveLength(0);
    expect(screen.getByRole("status", { name: "Resultado acumulado" }).textContent).toBe("+$1.10");
    expect(mock.sign).not.toHaveBeenCalled();
    expect(mock.send).not.toHaveBeenCalled();
  });
});
