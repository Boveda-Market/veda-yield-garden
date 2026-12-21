import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, cleanup, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MoneygramCash } from "@/components/moneygram-cash";

const m = vi.hoisted(() => ({ read: vi.fn(), access: vi.fn(), start: vi.fn(), created: vi.fn(), prepare: vi.fn(), saveSig: vi.fn(), sign: vi.fn(), signOnly: vi.fn(), affiliate: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: m.read }));
vi.mock("@/lib/moneygram.functions", () => ({ getMoneygramAccess: m.access, startMoneygramSession: m.start, saveMoneygramCreated: m.created, prepareMoneygramSend: m.prepare, saveMoneygramSignature: m.saveSig }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ signAndSend: m.sign, signOnly: m.signOnly }) }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => m.affiliate }));
vi.mock("@/components/gas-refill-card", () => ({ GasRefillCard: () => null }));

const wallet = "7eAb9SwyxdZj6jr88pMAnGAG41iPgMNa67xGT377zFT7";
const ORIGIN = "https://xramps.moneygram.com";
const signPayload = { to: "GZ3wFmrMdXJAigwooa8GTginE6tLeTzgGLbXhgYTp7HR", amount: "98.25", tokenAddress: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", tokenDecimals: 6, requiredNetwork: "mainnet", chain: "solana", asset: "USDC" };
beforeEach(() => {
  vi.clearAllMocks();
  m.read.mockResolvedValue({ success: true, data: { sol: "0.02", usdc: "150" } });
  m.access.mockResolvedValue({ available: true, sandbox: false, last: null });
  m.start.mockResolvedValue({ id: "a4ab6d24-f4e2-44f6-8d51-0480a077c52b", flow: "cash-out", sessionToken: "session-token-for-tests-only", widgetUrl: `${ORIGIN}/widget.html?mode=off-ramp`, sandbox: false, net: "98.250000", view: null });
  m.created.mockResolvedValue({ ok: true });
  m.prepare.mockResolvedValue({ transaction: [1, 2, 3], fee: "1750000" });
  m.saveSig.mockResolvedValue({ ok: true });
  m.sign.mockResolvedValue("1".repeat(64));
});
afterEach(cleanup);

async function openWindow() {
  const close = vi.fn();
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MoneygramCash wallet={wallet} flow="cash-out" onClose={close} /></QueryClientProvider>);
  fireEvent.change(screen.getByRole("textbox", { name: "Cantidad ($)" }), { target: { value: "100" } });
  const go = screen.getByRole("button", { name: "Continuar con MoneyGram" });
  await waitFor(() => expect(go).toBeEnabled());
  fireEvent.click(go);
  const frame = (await screen.findByTitle("Ventana de MoneyGram")) as HTMLIFrameElement;
  const posted = vi.fn();
  Object.defineProperty(frame, "contentWindow", { value: { postMessage: posted }, configurable: true });
  const say = (type: string, payload?: unknown, origin = ORIGIN, source: unknown = frame.contentWindow) => act(async () => {
    const event = new MessageEvent("message", { data: { type, payload }, origin });
    Object.defineProperty(event, "source", { value: source });
    window.dispatchEvent(event);
  });
  return { frame, posted, say, close };
}
const sent = (posted: ReturnType<typeof vi.fn>, type: string) => posted.mock.calls.filter(([msg]) => (msg as { type: string }).type === type).map(([msg, origin]) => ({ payload: (msg as { payload: Record<string, unknown> }).payload, origin }));

describe("MoneyGram cash pickup window", () => {
  it("opens with the reviewed amount and hands the window the amount after the fee, locked", async () => {
    const { posted, say } = await openWindow();
    expect(m.start).toHaveBeenCalledWith({ data: { wallet, flow: "cash-out", amount: "100.000000" } });
    await say("RAMPS_READY");
    const [config] = sent(posted, "RAMPS_CONFIG");
    expect(config?.origin).toBe(ORIGIN);
    expect(config?.payload["transaction"]).toEqual({ type: "off-ramp", asset: "USDC", amount: 98.25 });
    expect(config?.payload["wallet"]).toMatchObject({ address: wallet, chain: "solana", walletType: "non-custodial" });
  });
  it("files the operation, then prepares and signs exactly once and reports the signature", async () => {
    const { posted, say } = await openWindow();
    await say("RAMPS_READY");
    await say("RAMPS_TRANSACTION_CREATED", { id: "tx_abc123", mgiTransactionId: "12d6a8c1-9d7b-4dd1-9b4a-7b4169885fad" });
    expect(m.created).toHaveBeenCalledWith({ data: { id: "a4ab6d24-f4e2-44f6-8d51-0480a077c52b", rampsId: "tx_abc123", mgiId: "12d6a8c1-9d7b-4dd1-9b4a-7b4169885fad" } });
    await say("RAMPS_SIGN_TRANSACTION", signPayload);
    await waitFor(() => expect(sent(posted, "RAMPS_SIGN_SUCCESS")).toHaveLength(1));
    expect(m.prepare).toHaveBeenCalledTimes(1);
    expect(m.prepare.mock.calls[0]?.[0].data.sign).toEqual({ to: signPayload.to, amount: "98.25", tokenAddress: signPayload.tokenAddress, tokenDecimals: 6, requiredNetwork: "mainnet" });
    expect(m.sign).toHaveBeenCalledTimes(1);
    expect(sent(posted, "RAMPS_SIGN_SUCCESS")[0]?.payload).toEqual({ txHash: "1".repeat(64), walletAddress: wallet });
    expect(m.saveSig).toHaveBeenCalledWith({ data: { id: "a4ab6d24-f4e2-44f6-8d51-0480a077c52b", signature: "1".repeat(64) } });
    expect(m.affiliate).toHaveBeenCalledWith("1".repeat(64), "withdraw");
  });
  it("re-signs the same prepared transfer when the person retries after cancelling", async () => {
    m.sign.mockRejectedValueOnce(new Error("Cancelaste la firma."));
    const { posted, say } = await openWindow();
    await say("RAMPS_READY");
    await say("RAMPS_TRANSACTION_CREATED", { id: "tx_abc123" });
    await say("RAMPS_SIGN_TRANSACTION", signPayload);
    await waitFor(() => expect(sent(posted, "RAMPS_SIGN_ERROR")).toHaveLength(1));
    await say("RAMPS_SIGN_TRANSACTION", signPayload);
    await waitFor(() => expect(sent(posted, "RAMPS_SIGN_SUCCESS")).toHaveLength(1));
    expect(m.prepare).toHaveBeenCalledTimes(1);
    expect(m.sign).toHaveBeenCalledTimes(2);
  });
  it("ignores sign requests from any other page or frame", async () => {
    const { posted, say } = await openWindow();
    await say("RAMPS_READY");
    await say("RAMPS_SIGN_TRANSACTION", signPayload, "https://evil.app");
    await say("RAMPS_SIGN_TRANSACTION", signPayload, ORIGIN, window);
    expect(m.prepare).not.toHaveBeenCalled();
    expect(m.sign).not.toHaveBeenCalled();
    expect(sent(posted, "RAMPS_SIGN_SUCCESS")).toHaveLength(0);
  });
  it("never signs a request for a different coin", async () => {
    const { posted, say } = await openWindow();
    await say("RAMPS_READY");
    await say("RAMPS_SIGN_TRANSACTION", { ...signPayload, tokenDecimals: 9 });
    await waitFor(() => expect(sent(posted, "RAMPS_SIGN_ERROR")).toHaveLength(1));
    expect(m.sign).not.toHaveBeenCalled();
  });
});
