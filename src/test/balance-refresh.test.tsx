import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider, QueryObserver } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BalanceRefresh, isBalanceRead } from "@/lib/balance-refresh";
import { BalanceRefreshHost, BalanceRefreshVeil } from "@/components/balance-refresh-host";
import { LanguageProvider } from "@/lib/i18n";
import type { BovedaSession } from "@/hooks/use-boveda-session";
import { publishSession } from "@/lib/session-host";
import { ActionSuccess } from "@/components/action-success";
import { balanceRefresh, refreshAfterTransaction } from "@/lib/balance-refresh";
import { useReceiptRefresh } from "@/hooks/use-receipt-refresh";
import { StrictMode } from "react";

vi.mock("@tanstack/react-router", () => ({ useRouter: () => null }));
let client: QueryClient;
let refresh: BalanceRefresh;
beforeEach(() => { vi.useFakeTimers(); client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); refresh = new BalanceRefresh(client); refresh.setWallet("a"); });
afterEach(() => { cleanup(); publishSession(null); refresh.setWallet(null); balanceRefresh(client).setWallet(null); client.clear(); vi.useRealTimers(); });
const advance = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };

describe("actualización de balances solo de lectura", () => {
  it("selecciona todas las lecturas financieras de la cuenta, nunca las de otra cuenta", () => {
    for (const name of ["my-wallet", "real-solana", "my-wallet-tokens", "meteora-history", "wallet-activity", "predict-positions", "predict-refunds", "strategy-pairs", "start-guide", "coin-arrival", "activation-quote"]) {
      expect(isBalanceRead([name, "a"], "a")).toBe(true);
      expect(isBalanceRead([name, "b"], "a")).toBe(false);
    }
    expect(isBalanceRead(["admin", "a"], "a")).toBe(false);
  });
  it("marca las pantallas inactivas como pendientes sin lanzar consultas ajenas", async () => {
    client.setQueryData(["my-wallet", "a"], { usdc: 20 });
    client.setQueryData(["my-wallet", "b"], { usdc: 80 });
    refresh.refresh("a", true);
    expect(refresh.snapshot()).toBe(true);
    await advance(1500);
    expect(client.getQueryState(["my-wallet", "a"])?.isInvalidated).toBe(true);
    expect(client.getQueryState(["my-wallet", "b"])?.isInvalidated).toBe(false);
    expect(client.getQueryData(["my-wallet", "a"])).toEqual({ usdc: 20 });
    expect(refresh.snapshot()).toBe(true);
    await advance(58500); expect(refresh.snapshot()).toBe(false);
  });
  it("consulta de nuevo y detiene los reintentos cuando el balance está listo", async () => {
    const read = vi.fn().mockResolvedValue({ usdc: 24 });
    client.setQueryData(["my-wallet", "a"], { usdc: 20 });
    const observer = new QueryObserver(client, { queryKey: ["my-wallet", "a"], queryFn: read, staleTime: Infinity });
    const stop = observer.subscribe(() => {});
    refresh.refresh("a", true);
    await advance(0); expect(read).toHaveBeenCalledTimes(1);
    // Una lectura completa basta: no se reinicia solo para comprobarla.
    await advance(1600); expect(read).toHaveBeenCalledTimes(1); expect(refresh.snapshot()).toBe(false);
    await advance(2400); expect(read).toHaveBeenCalledTimes(1);
    await advance(2600); expect(read).toHaveBeenCalledTimes(1);
    expect(client.getQueryData(["my-wallet", "a"])).toEqual({ usdc: 24 });
    stop();
  });
  it("libera al minuto aunque una consulta quede sin responder", async () => {
    client.setQueryData(["my-wallet", "a"], { usdc: 20 });
    const read = vi.fn(() => new Promise<never>(() => {}));
    const observer = new QueryObserver(client, { queryKey: ["my-wallet", "a"], queryFn: read, staleTime: Infinity });
    const stop = observer.subscribe(() => {});
    refresh.refresh("a", true);
    await advance(59999); expect(refresh.snapshot()).toBe(true);
    await advance(1); expect(refresh.snapshot()).toBe(false);
    expect(client.getQueryData(["my-wallet", "a"])).toEqual({ usdc: 20 });
    stop();
  });
  it("no libera antes por posiciones incompletas o fallos temporales", async () => {
    const observer = new QueryObserver(client, { queryKey: ["real-solana", "a"], queryFn: async () => ({ success: true, data: { positionsComplete: false } }) });
    const stop = observer.subscribe(() => {});
    refresh.refresh("a", true);
    await advance(1500); expect(refresh.snapshot()).toBe(true);
    await advance(58500); expect(refresh.snapshot()).toBe(false);
    stop();
  });
  it("cancela esperas y reintentos antiguos al cambiar de cuenta o salir", async () => {
    const invalidation = vi.spyOn(client, "invalidateQueries");
    refresh.refresh("a", true); expect(invalidation).toHaveBeenCalledTimes(1);
    refresh.setWallet("b"); expect(refresh.snapshot()).toBe(false);
    refresh.refresh("a", true); await advance(10000);
    expect(invalidation).toHaveBeenCalledTimes(1);
    refresh.refresh("b", true); refresh.setWallet(null); await advance(10000);
    expect(invalidation).toHaveBeenCalledTimes(2);
  });
  it("conserva el último saldo ante errores y reintenta solo la lectura", async () => {
    const read = vi.fn().mockRejectedValueOnce(new Error("Temporal")).mockRejectedValueOnce(new Error("Temporal")).mockResolvedValue({ usdc: 24 });
    client.setQueryData(["my-wallet", "a"], { usdc: 20 });
    const observer = new QueryObserver(client, { queryKey: ["my-wallet", "a"], queryFn: read, staleTime: Infinity });
    const stop = observer.subscribe(() => {});
    refresh.refresh("a", true);
    await advance(1500);
    expect(refresh.snapshot()).toBe(true);
    expect(client.getQueryData(["my-wallet", "a"])).toEqual({ usdc: 20 });
    await advance(3500);
    expect(client.getQueryData(["my-wallet", "a"])).toEqual({ usdc: 24 });
    await advance(1000); expect(refresh.snapshot()).toBe(false);
    expect(read.mock.calls.length).toBeGreaterThanOrEqual(3);
    stop();
  });
  it("los refrescos silenciosos nunca muestran el velo ni reinician la sesión", async () => {
    refresh.refresh("a"); refresh.refresh("a");
    expect(refresh.snapshot()).toBe(false);
    await advance(10000); expect(refresh.snapshot()).toBe(false);
  });
  it("el cierre del recibo muestra el velo aunque ya terminó su primera lectura", async () => {
    refresh.refresh("a"); await advance(2000);
    refresh.refresh("a", true); expect(refresh.snapshot()).toBe(true);
    await advance(1500); expect(refresh.snapshot()).toBe(true);
    await advance(58500); expect(refresh.snapshot()).toBe(false);
  });
  it.each(["es", "en"] as const)("muestra espera animada sin porcentajes ficticios en %s", (lang) => {
    const view = render(<LanguageProvider forced={lang}><BalanceRefreshVeil pending /></LanguageProvider>);
    expect(screen.getByRole("status")).toHaveTextContent(lang === "es" ? "Sincronizando balances con la red…" : "Syncing balances with the network…");
    expect(screen.getByTestId("balance-refresh-veil").querySelector(".wait-bar")).not.toBeNull();
    view.rerender(<BalanceRefreshVeil pending={false} />);
    expect(screen.queryByTestId("balance-refresh-veil")).toBeNull();
  });
  it("mantiene el recibo sin velo y solo lo solicita al pulsar Listo", async () => {
    const coordinator = balanceRefresh(client); coordinator.setWallet("a");
    const session = { authenticated: true, walletAddress: "a", userId: "a" } as BovedaSession;
    publishSession(session);
    const close = vi.fn();
    const expectedPosition = { address: "btc-position", vaultId: "btc" };
    const expected = vi.spyOn(coordinator, "expectPosition");
    render(<QueryClientProvider client={client}><ActionSuccess expectedPosition={expectedPosition} title="Depósito completado" body="Tu comprobante" signature="sig" destination={null} onClose={close} /></QueryClientProvider>);
    await advance(2000);
    expect(expected).toHaveBeenCalledWith("a", expectedPosition);
    expect(screen.getByText("Depósito completado")).toBeVisible();
    expect(close).not.toHaveBeenCalled(); expect(coordinator.snapshot()).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /^Listo$/ }));
    expect(close).toHaveBeenCalledTimes(1); expect(coordinator.snapshot()).toBe(true);
  });
  it("también cubre al cerrar la hoja, pero no por el montaje doble de React", async () => {
    const coordinator = balanceRefresh(client); coordinator.setWallet("a");
    publishSession({ authenticated: true, walletAddress: "a", userId: "a" } as BovedaSession);
    const view = render(<QueryClientProvider client={client}><StrictMode><ActionSuccess title="Depósito completado" body="Tu comprobante" signature="sig" destination={null} onClose={vi.fn()} /></StrictMode></QueryClientProvider>);
    await advance(0); expect(coordinator.snapshot()).toBe(false);
    await act(async () => { view.unmount(); await Promise.resolve(); });
    await advance(0);
    expect(coordinator.snapshot()).toBe(true);
  });
  it("regla central: cualquier operación firmada lee balances en silencio, sin velo y solo de su cuenta", async () => {
    const coordinator = balanceRefresh(client); coordinator.setWallet("a");
    const read = vi.fn().mockResolvedValue({ usdc: 4 });
    client.setQueryData(["my-wallet", "a"], { usdc: 20 });
    const observer = new QueryObserver(client, { queryKey: ["my-wallet", "a"], queryFn: read, staleTime: Infinity });
    const stop = observer.subscribe(() => {});
    refreshAfterTransaction(client, null); refreshAfterTransaction(client, "b");
    await advance(10000); expect(read).not.toHaveBeenCalled();
    refreshAfterTransaction(client, "a");
    expect(coordinator.snapshot()).toBe(false);
    await advance(10000);
    expect(read.mock.calls.length).toBeGreaterThanOrEqual(3);
    expect(client.getQueryData(["my-wallet", "a"])).toEqual({ usdc: 4 });
    expect(coordinator.snapshot()).toBe(false);
    stop();
  });
  it("los avisos de retiro (Coinbase, Cash App, MoneyGram) leen al aparecer y cubren solo al cerrarse", async () => {
    const coordinator = balanceRefresh(client); coordinator.setWallet("a");
    publishSession({ authenticated: true, walletAddress: "a", userId: "a" } as BovedaSession);
    const invalidation = vi.spyOn(client, "invalidateQueries");
    function Notice({ done, status }: { done: boolean; status?: string }) { useReceiptRefresh(done, status); return null; }
    const ui = (done: boolean, status?: string) => <QueryClientProvider client={client}><StrictMode><Notice done={done} {...(status ? { status } : {})} /></StrictMode></QueryClientProvider>;
    const view = render(ui(false));
    await advance(0); expect(invalidation).not.toHaveBeenCalled();
    view.rerender(ui(true));
    await advance(0); expect(invalidation).toHaveBeenCalled(); expect(coordinator.snapshot()).toBe(false);
    view.rerender(ui(true, "refunded"));
    await advance(0); expect(coordinator.snapshot()).toBe(false);
    await act(async () => { view.unmount(); await Promise.resolve(); });
    await advance(0); expect(coordinator.snapshot()).toBe(true);
    await advance(60000); expect(coordinator.snapshot()).toBe(false);
  });
  it("el velo global se quita inmediatamente al cerrar sesión", async () => {
    publishSession({ authenticated: true, walletAddress: "a", userId: "a" } as BovedaSession);
    render(<QueryClientProvider client={client}><BalanceRefreshHost /></QueryClientProvider>);
    act(() => balanceRefresh(client).refresh("a", true));
    expect(screen.getByTestId("balance-refresh-veil")).toBeVisible();
    act(() => publishSession(null));
    expect(screen.queryByTestId("balance-refresh-veil")).toBeNull();
    await advance(10000);
    expect(screen.queryByTestId("balance-refresh-veil")).toBeNull();
  });
});