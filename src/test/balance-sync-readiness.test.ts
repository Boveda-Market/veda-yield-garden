import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BalanceRefresh } from "@/lib/balance-refresh";
import type { ChainPosition, RealWalletResult } from "@/lib/solana-data";
let client: QueryClient;
let sync: BalanceRefresh;
const stops: (() => void)[] = [];
const position = (amount = "10", address = "btc-position"): ChainPosition => ({ address, vaultId: "btc", symbol: "cbBTC", tokenAmount: "0.001", usdcAmount: amount, feeTokenAmount: "0", feeUsdcAmount: "0", locked: false });
const wallet = (usdc: string, positions: ChainPosition[] = [], checkedAt = Date.now(), complete = true): RealWalletResult => ({ success: true, data: { wallet: "a", usdc, sol: "0.065", positions, positionsComplete: complete, checkedAt: new Date(checkedAt).toISOString() } });
const watch = (read: () => Promise<RealWalletResult>) => { const observer = new QueryObserver(client, { queryKey: ["real-solana", "a"], queryFn: read, staleTime: Infinity }); stops.push(observer.subscribe(() => {})); };
const advance = (ms: number) => vi.advanceTimersByTimeAsync(ms);
beforeEach(() => { vi.useFakeTimers(); client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); sync = new BalanceRefresh(client); sync.setWallet("a"); });
afterEach(() => { stops.splice(0).forEach((stop) => stop()); sync.setWallet(null); client.clear(); vi.useRealTimers(); });
describe("sincronización posterior a una operación", () => {
  it("no acepta una respuesta rápida con los mismos balances y espera a la bóveda nueva", async () => {
    client.setQueryData(["real-solana", "a"], wallet("20"));
    let arrived = false;
    watch(async () => arrived ? wallet("0.59", [position()]) : wallet("20"));
    sync.transaction("a"); sync.expectPosition("a", { address: "btc-position", vaultId: "btc" }); sync.refresh("a", true);
    await advance(6500); expect(sync.snapshot()).toBe(true);
    arrived = true; await advance(2600); expect(sync.snapshot()).toBe(false);
  });
  it("un depósito adicional espera al cambio de importes de la misma posición, no solo a que exista", async () => {
    client.setQueryData(["real-solana", "a"], wallet("20", [position()]));
    let added = false;
    watch(async () => wallet("0.59", [position(added ? "15" : "10")]));
    sync.transaction("a"); sync.expectPosition("a", { address: "btc-position", vaultId: "btc" }); sync.refresh("a", true);
    await advance(4000); expect(sync.snapshot()).toBe(true);
    added = true; await advance(2600); expect(sync.snapshot()).toBe(false);
  });
  it("no confunde una lectura conservada tras fallos con una lectura nueva", async () => {
    const old = wallet("20", [], Date.now() - 1000);
    client.setQueryData(["real-solana", "a"], old);
    watch(async () => old);
    sync.refresh("a", true);
    await advance(10_000); expect(sync.snapshot()).toBe(true);
  });
  it("espera los totales y precios de la pantalla de destino aunque la billetera ya esté lista", async () => {
    watch(async () => wallet("0.59", [position()]));
    sync.setViewPending("a", "portfolio", true); sync.refresh("a", true);
    await advance(10_000); expect(sync.snapshot()).toBe(true);
    sync.setViewPending("a", "portfolio", false);
    await advance(2600); expect(sync.snapshot()).toBe(false);
  });
  it("no libera durante el salto entre pantallas sin lectores activos", async () => {
    sync.refresh("a", true); await advance(4000); expect(sync.snapshot()).toBe(true);
    watch(async () => wallet("0.59", [position()]));
    await advance(2600); expect(sync.snapshot()).toBe(false);
  });
  it("libera exactamente al minuto si la red no responde, conserva el saldo y sigue leyendo", async () => {
    const old = wallet("20", [], Date.now() - 1000);
    client.setQueryData(["real-solana", "a"], old);
    const read = vi.fn(async () => old);
    watch(read); sync.refresh("a", true);
    await advance(59999); expect(sync.snapshot()).toBe(true); expect(sync.delayedSnapshot()).toBe(false);
    await advance(1); expect(sync.snapshot()).toBe(false); expect(sync.delayedSnapshot()).toBe(true);
    expect(client.getQueryData(["real-solana", "a"])).toEqual(old);
    const calls = read.mock.calls.length; await advance(12000); expect(read.mock.calls.length).toBeGreaterThan(calls);
  });
  it("da tiempo a que la pantalla marque sus totales pendientes después de la lectura", async () => {
    watch(async () => wallet("0.59", [position()])); sync.refresh("a", true);
    await advance(1500); expect(sync.snapshot()).toBe(true);
    sync.setViewPending("a", "portfolio", true);
    await advance(100); expect(sync.snapshot()).toBe(true);
    sync.setViewPending("a", "portfolio", false);
    await advance(2500); expect(sync.snapshot()).toBe(false);
  });
  it("una comprobación manual con datos nuevos quita el aviso en la siguiente comprobación automática", async () => {
    let arrived = false;
    const old = wallet("20", [], Date.now() - 1000);
    watch(async () => arrived ? wallet("0.59", [position()]) : old);
    sync.refresh("a", true); await advance(60000); expect(sync.delayedSnapshot()).toBe(true);
    arrived = true;
    await client.refetchQueries({ queryKey: ["real-solana", "a"] });
    await advance(10100); expect(sync.delayedSnapshot()).toBe(false); expect(sync.snapshot()).toBe(false);
  });
  it("cierres duplicados no reinician el límite de un minuto", async () => {
    watch(() => new Promise(() => {})); sync.refresh("a", true);
    await advance(30000); sync.refresh("a", true);
    await advance(30000); expect(sync.snapshot()).toBe(false); expect(sync.delayedSnapshot()).toBe(true);
  });
  it("un retiro no acepta el balance anterior aunque la lectura tenga hora nueva", async () => {
    client.setQueryData(["real-solana", "a"], wallet("20"));
    let withdrawn = false; watch(async () => wallet(withdrawn ? "0.59" : "20"));
    sync.transaction("a"); sync.refresh("a", true);
    await advance(6500); expect(sync.snapshot()).toBe(true);
    withdrawn = true; await advance(2600); expect(sync.snapshot()).toBe(false);
  });
  it("cambiar de cuenta limpia el aviso y no permite que las lecturas viejas afecten a la otra", async () => {
    sync.refresh("a", true); await advance(60000); expect(sync.delayedSnapshot()).toBe(true);
    sync.setWallet("b"); expect(sync.delayedSnapshot()).toBe(false); expect(sync.snapshot()).toBe(false);
    sync.expectPosition("a", { address: "btc-position", vaultId: "btc" }); sync.setViewPending("a", "portfolio", true);
    await advance(10000); expect(sync.snapshot()).toBe(false);
  });
  it("no libera ante un error ni una lectura incompleta y termina al llegar datos completos", async () => {
    client.setQueryData(["real-solana", "a"], wallet("20", [], Date.now() - 1000));
    let ready = false;
    const read = vi.fn<() => Promise<RealWalletResult>>().mockRejectedValueOnce(new Error("Temporal"));
    read.mockImplementation(async () => ready ? wallet("0.59", [position()]) : wallet("0.59", [], Date.now(), false));
    watch(read); sync.refresh("a", true); await advance(10000); expect(sync.snapshot()).toBe(true);
    ready = true; await advance(2600); expect(sync.snapshot()).toBe(false);
  });
  it("no acepta una lectura sin fecha válida como prueba de sincronización", async () => {
    const data = wallet("20"); if (data.success) data.data.checkedAt = "invalid";
    watch(async () => data); sync.refresh("a", true);
    await advance(10000); expect(sync.snapshot()).toBe(true);
  });
  it("limita los reintentos silenciosos tras una caída persistente", async () => {
    const old = wallet("20", [], Date.now() - 1000);
    const read = vi.fn(async () => old);
    watch(read); sync.refresh("a", true);
    await advance(310000); const calls = read.mock.calls.length;
    await advance(60000); expect(read).toHaveBeenCalledTimes(calls);
    expect(sync.snapshot()).toBe(false); expect(sync.delayedSnapshot()).toBe(true);
  });
});
describe("sincronización después de un cambio de moneda", () => {
  const tokens = (read: () => Promise<Record<string, bigint | undefined>>) => { const observer = new QueryObserver(client, { queryKey: ["my-wallet-tokens", "a"], queryFn: read, staleTime: Infinity }); stops.push(observer.subscribe(() => {})); };
  it("la confirmación posterior no borra el balance de referencia y el velo se quita al reflejarse el cambio", async () => {
    client.setQueryData(["real-solana", "a"], wallet("20"));
    let swapped = false; watch(async () => wallet(swapped ? "10" : "20"));
    sync.transaction("a"); await advance(3000);
    swapped = true; await advance(3000);
    sync.transaction("a"); // seguimiento: la red confirmó
    await advance(1000); sync.refresh("a", true);
    await advance(1700); expect(sync.snapshot()).toBe(false); expect(sync.delayedSnapshot()).toBe(false);
  });
  it("una lectura lenta no impide cerrar el velo porque las demás ya no se reinician", async () => {
    client.setQueryData(["real-solana", "a"], wallet("20"));
    const fast = vi.fn(async () => wallet("10")); watch(fast);
    const slow = new QueryObserver(client, { queryKey: ["meteora-history", "a"], queryFn: () => new Promise<{ success: true }>((done) => setTimeout(() => done({ success: true }), 6000)), staleTime: Infinity });
    stops.push(slow.subscribe(() => {}));
    await advance(6100);
    sync.transaction("a"); sync.refresh("a", true);
    await advance(6300); expect(sync.snapshot()).toBe(false);
    expect(fast.mock.calls.length).toBeLessThanOrEqual(3);
  });
  it("detecta un cambio entre monedas que no son dólares ni reserva", async () => {
    client.setQueryData(["real-solana", "a"], wallet("20"));
    client.setQueryData(["my-wallet-tokens", "a"], { cbBTC: 5n, TRUMP: 0n });
    let swapped = false;
    watch(async () => wallet("20")); tokens(async () => swapped ? { cbBTC: 0n, TRUMP: 9n } : { cbBTC: 5n, TRUMP: 0n });
    sync.transaction("a"); sync.refresh("a", true);
    await advance(6500); expect(sync.snapshot()).toBe(true);
    swapped = true; await advance(2700); expect(sync.snapshot()).toBe(false);
  });
  it("«Hacer otro cambio» actualiza en segundo plano sin velo y deja de leer al reflejarse", async () => {
    client.setQueryData(["real-solana", "a"], wallet("20"));
    const read = vi.fn(async () => wallet("10")); watch(read);
    sync.transaction("a"); sync.refresh("a");
    await advance(5000); expect(sync.snapshot()).toBe(false);
    const calls = read.mock.calls.length; await advance(30000); expect(read).toHaveBeenCalledTimes(calls);
  });
});
