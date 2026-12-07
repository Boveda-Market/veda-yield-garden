import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { IncomingFunds } from "@/components/incoming-funds";
const mocks = vi.hoisted(() => ({ quote: vi.fn(), start: vi.fn(), resume: vi.fn(), status: vi.fn(), cancel: vi.fn(), navigate: vi.fn() }));
vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mocks.navigate, Link: ({ children }: { children: ReactNode }) => <a>{children}</a> }));
vi.mock("@/lib/incoming-deposit.functions", () => ({ cancelIncomingDeposit: mocks.cancel, incomingDepositQuote: mocks.quote, startIncomingDeposit: mocks.start, resumeIncomingDeposit: mocks.resume, incomingDepositStatus: mocks.status }));
vi.mock("@/hooks/use-boveda-session", async (orig) => ({ ...(await orig<object>()), useBovedaSession: () => ({ authenticated: true, walletAddress: "7eAb9SwyxdZj6jr88pMAnGAG41iPgMNa67xGT377zFT7" }) }));
vi.mock("@/components/telegram-alerts", () => ({ TelegramAlerts: () => null }));
vi.mock("@/components/idle-logout", () => ({ holdSessionForExternalFlow: () => () => {} }));
vi.mock("@/components/action-success", () => ({ ActionSuccess: ({ onClose }: { onClose: () => void }) => <button onClick={onClose}>Open vault</button> }));
const entry = { id: "one", source: "venmo", mode: "pyusd", deposit_address: "7eAb9SwyxdZj6jr88pMAnGAG41iPgMNa67xGT377zFT7", deposit_amount: "25", settle_amount: "24.5", status: "waiting", expires_at: new Date(Date.now() + 900_000).toISOString(), closed: false, credited: false, settle_hash: null, received_micro: null };
function mount(onContinue?: () => void, onClose = () => {}) { return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><IncomingFunds onClose={onClose} {...(onContinue ? { onContinue } : {})} /></QueryClientProvider>); }
const track = vi.fn<(event: string, properties?: Record<string, unknown>) => string | null>(() => null);
beforeEach(() => { vi.clearAllMocks(); window.__lovableEvents = { track }; mocks.resume.mockResolvedValue(null); mocks.quote.mockResolvedValue({ id: "quote", depositAmount: "25", settleAmount: "24.5", expiresAt: entry.expires_at }); mocks.start.mockResolvedValue(entry); });
afterEach(() => { cleanup(); delete window.__lovableEvents; });
describe("incoming funds flow", () => {
  it.each(["venmo", "paypal", "coinbase", "robinhood", "kraken", "bitso", "binance", "billetera"] as const)("blocks repeat preparation for %s until the address arrives", async (source) => {
    let finish: ((value: typeof entry) => void) | undefined;
    mocks.start.mockImplementationOnce(() => new Promise<typeof entry>((resolve) => { finish = resolve; }));
    render(<QueryClientProvider client={new QueryClient()}><IncomingFunds initialSource={source} onClose={vi.fn()} /></QueryClientProvider>);
    const show = await screen.findByRole("button", { name: "Mostrar dirección de depósito" });
    expect(show).toBeEnabled();
    fireEvent.click(show);
    await waitFor(() => expect(show).toBeDisabled());
    fireEvent.click(show);
    expect(mocks.start).toHaveBeenCalledExactlyOnceWith({ data: { wallet: entry.deposit_address, source } });
    if (!finish) throw new Error("Preparation did not start");
    finish({ ...entry, source });
    expect(await screen.findByRole("button", { name: "Copiar dirección" })).toBeEnabled();
  });
  it("allows retrying after address preparation fails", async () => {
    mocks.start.mockRejectedValueOnce(new Error("No se pudo preparar la dirección."));
    render(<QueryClientProvider client={new QueryClient()}><IncomingFunds initialSource="paypal" onClose={vi.fn()} /></QueryClientProvider>);
    const show = await screen.findByRole("button", { name: "Mostrar dirección de depósito" });
    fireEvent.click(show);
    await screen.findByRole("alert");
    expect(show).toBeEnabled();
    fireEvent.click(show);
    expect(await screen.findByRole("button", { name: "Copiar dirección" })).toBeEnabled();
    expect(mocks.start).toHaveBeenCalledTimes(2);
  });
  it("closing the pending screen never cancels the quote and reopening restores tracking", async () => {
    const close = vi.fn();
    mocks.resume.mockResolvedValue(entry);
    const first = mount(undefined, close);
    fireEvent.click(await screen.findByRole("button", { name: "Entendido" }));
    expect(close).toHaveBeenCalledOnce();
    expect(mocks.cancel).not.toHaveBeenCalled();
    first.unmount(); mount();
    await screen.findByText("Esperando la transferencia…");
    expect(mocks.cancel).not.toHaveBeenCalled();
  });
  it("opens the address straight away: no checkbox, no amount, no provider quote", async () => {
    mount(); fireEvent.click(await screen.findByRole("button", { name: /Venmo/ }));
    expect(track).toHaveBeenCalledWith("project.deposit_method_selected", { method: "venmo", list: "sources" });
    const show = screen.getByRole("button", { name: "Mostrar dirección de depósito" });
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(show).toBeEnabled(); expect(mocks.start).not.toHaveBeenCalled();
    fireEvent.click(show);
    await waitFor(() => expect(mocks.start).toHaveBeenCalledWith({ data: { wallet: entry.deposit_address, source: "venmo" } }));
    expect(mocks.quote).not.toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: "Copiar dirección" })).toBeEnabled();
    expect(track).not.toHaveBeenCalledWith("project.venmo_quote_resumed", {});
  });
  it("reopens the same pending order instead of creating another", async () => {
    mocks.resume.mockResolvedValue(entry); mount();
    await screen.findByRole("button", { name: "Copiar dirección" });
    expect(mocks.start).not.toHaveBeenCalled(); expect(mocks.quote).not.toHaveBeenCalled();
  });
  it("does not permit copying an expired provider address", async () => {
    mocks.resume.mockResolvedValue({ ...entry, expires_at: new Date(Date.now() - 1000).toISOString() }); mount();
    expect(await screen.findByRole("button", { name: "Copiar dirección" })).toBeDisabled();
    expect(track).not.toHaveBeenCalledWith("project.venmo_quote_resumed", {});
  });
  it.each([{ ...entry, source: "paypal" }, { ...entry, closed: true }, { ...entry, credited: true, closed: true }, { ...entry, deposit_address: null }])("does not count a non-active Venmo quote as resumed (%j)", async (result) => {
    mocks.resume.mockResolvedValue(result); mount();
    await waitFor(() => expect(screen.queryByText("Comprobando recepción…")).not.toBeInTheDocument());
    expect(track).not.toHaveBeenCalledWith("project.venmo_quote_resumed", {});
  });
  it("measures going back to sources, not closing the sheet", async () => {
    mount(); fireEvent.click(await screen.findByRole("button", { name: /Venmo/ }));
    fireEvent.click(screen.getByRole("button", { name: "Cambiar origen" }));
    expect(track).toHaveBeenCalledWith("project.deposit_list_returned", { source: "venmo", list: "sources", control: "back" });
  });
  it("measures the pending quote back arrow once without cancelling", async () => {
    const back = vi.fn(); mocks.resume.mockResolvedValue(entry);
    render(<QueryClientProvider client={new QueryClient()}><IncomingFunds onClose={vi.fn()} onBackToOptions={back} /></QueryClientProvider>);
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar método de depósito" }));
    expect(back).toHaveBeenCalledOnce();
    expect(track).toHaveBeenCalledWith("project.deposit_list_returned", { source: "venmo", list: "methods", control: "back" });
    expect(mocks.cancel).not.toHaveBeenCalled();
  });
  it("offers opening a vault only after dollars are verified as credited", async () => {
    mocks.resume.mockResolvedValue({ ...entry, credited: true, closed: true, received_micro: "24500000" }); mount();
    fireEvent.click(await screen.findByRole("button", { name: "Open vault" }));
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/app" });
  });
  it("returns to the existing deposit or play flow instead of overriding its destination", async () => {
    const continueFlow = vi.fn(); mocks.resume.mockResolvedValue({ ...entry, credited: true, closed: true, received_micro: "24500000" }); mount(continueFlow);
    fireEvent.click(await screen.findByRole("button", { name: "Open vault" }));
    expect(continueFlow).toHaveBeenCalledOnce(); expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
