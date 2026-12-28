// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const captured = vi.hoisted(() => ({ fetch: null as ((input: string, init: RequestInit) => Promise<Response>) | null }));
vi.mock("@solana/web3.js", () => ({ Connection: class { constructor(_url: string, config: { fetch: typeof captured.fetch }) { captured.fetch = config.fetch; } } }));
import { heliusConnection, isRpcBusy, RPC_BUSY } from "@/lib/helius.server";
const upstream = vi.fn();
const call = (method = "getAccountInfo") => captured.fetch!("https://private.invalid/?api-key=never-log", { body: JSON.stringify({ method, params: ["private-wallet"] }) });
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal("fetch", upstream); upstream.mockReset(); vi.spyOn(console, "warn").mockImplementation(() => {}); heliusConnection("never-log"); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
describe("bounded RPC read recovery", () => {
  it.each([408, 429, 500, 502, 503, 504])("recovers HTTP %s on a read", async (status) => {
    upstream.mockResolvedValueOnce(new Response("", { status })).mockResolvedValue(new Response("ok"));
    const pending = call(); await vi.runAllTimersAsync();
    expect(await (await pending).text()).toBe("ok"); expect(upstream).toHaveBeenCalledTimes(2);
  });
  it.each([new TypeError("private-url never-log"), Object.assign(new Error("private-wallet"), { name: "TimeoutError" })])("recovers a temporary connection or timeout failure", async (error) => {
    upstream.mockRejectedValueOnce(error).mockResolvedValue(new Response("ok"));
    const pending = call(); await vi.runAllTimersAsync(); await pending;
    expect(upstream).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toMatch(/never-log|private-wallet|private-url/);
  });
  it("caps persistent failures at three attempts", async () => {
    upstream.mockResolvedValue(new Response("", { status: 503 }));
    const pending = expect(call()).rejects.toThrow("La consulta de Solana no está disponible"); await vi.runAllTimersAsync(); await pending;
    expect(upstream).toHaveBeenCalledTimes(3);
  });
  it("marks a persistent request limit so callers can slow down, and nothing else", async () => {
    upstream.mockResolvedValue(new Response("", { status: 429 }));
    const limited = call().catch((e: unknown) => e); await vi.runAllTimersAsync();
    // web3.js rewraps transport errors in a new message; the marker must survive that.
    expect(isRpcBusy(new Error(`failed to get balance of account x: ${String(await limited)}`))).toBe(true);
    expect(String(await limited)).toContain("La consulta de Solana no está disponible"); expect(RPC_BUSY).not.toMatch(/never-log/);
    upstream.mockResolvedValue(new Response("", { status: 503 }));
    const down = call().catch((e: unknown) => e); await vi.runAllTimersAsync();
    expect(isRpcBusy(await down)).toBe(false);
  });
  it.each(["sendTransaction", "requestAirdrop", "unknownMethod"])("never automatically retries %s", async (method) => {
    upstream.mockRejectedValue(new Error("offline"));
    await expect(call(method)).rejects.toThrow("La consulta de Solana no está disponible"); expect(upstream).toHaveBeenCalledTimes(1);
  });
  it("does not retry a nontransient authentication failure", async () => {
    upstream.mockResolvedValue(new Response("", { status: 401 }));
    await expect(call()).rejects.toThrow(); expect(upstream).toHaveBeenCalledTimes(1);
  });
  it("does not reinterpret a successful HTTP response containing a transaction rejection", async () => {
    upstream.mockResolvedValue(new Response('{"error":{"code":-32002,"message":"rejected"}}'));
    expect(await (await call("simulateTransaction")).json()).toHaveProperty("error.code", -32002); expect(upstream).toHaveBeenCalledTimes(1);
  });
  it("respects a short Retry-After", async () => {
    upstream.mockResolvedValueOnce(new Response("", { status: 429, headers: { "retry-after": "1" } })).mockResolvedValue(new Response("ok"));
    const pending = call(); await vi.advanceTimersByTimeAsync(999); expect(upstream).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1); await pending; expect(upstream).toHaveBeenCalledTimes(2);
  });
});
