import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BovedaSession } from "@/hooks/use-boveda-session";
import type { LiveRound } from "@/lib/predict";
import type { ResumePlay } from "@/lib/resume-deposit";
import type { ReactNode } from "react";

const mock = vi.hoisted(() => ({ session: {} as BovedaSession, read: vi.fn(), reserve: vi.fn(), navigate: vi.fn(), buy: vi.fn(), request: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mock.navigate }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => mock.session }));
vi.mock("@/lib/session-host", () => ({ requestSessionEngine: mock.request }));
vi.mock("@/components/session-host", () => ({ HostedSession: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/components/login-nudge", () => ({ LoginSheet: () => <div role="dialog">Google · Email · Avanzado</div> }));
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: (props: { label: string }) => <button onClick={() => mock.buy(props)}>{props.label}</button> }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: mock.read }));
vi.mock("@/lib/gas-refill.functions", () => ({ prepareGasRefill: mock.reserve }));
import { FirstPlayJourney, FirstPlayFunding } from "@/components/first-play-journey";
import { LanguageProvider } from "@/lib/i18n";
import { peekPendingPlay } from "@/lib/resume-deposit";

const round = (): LiveRound => ({ marketId: "POLY-1", downMarketId: "POLY-2", eventId: "BTC", asset: "BTC", window: "5m", openTime: Date.now() / 1000 - 20, closeTime: Date.now() / 1000 + 200, upPrice: .4, downPrice: .6, volume: 0 });
const draft: ResumePlay = { market: "BTC", window: "5m", side: "up", amount: "20", entryJourney: true, chooseNewSide: true, at: Date.now() };
const clients: QueryClient[] = [];
function view(children: ReactNode, lang: "es" | "en" = "es") { const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } }); clients.push(client); return render(<QueryClientProvider client={client}><LanguageProvider forced={lang}>{children}</LanguageProvider></QueryClientProvider>); }
beforeEach(() => {
  localStorage.clear(); mock.navigate.mockReset(); mock.buy.mockReset(); mock.request.mockReset(); mock.read.mockReset(); mock.reserve.mockReset();
  mock.session = { ready: true, authenticated: true, userId: "test", walletAddress: "wallet", label: "Test", error: null, login: vi.fn(), logout: vi.fn(), signAndSend: vi.fn(), signOnly: vi.fn() };
  mock.read.mockResolvedValue({ success: true, data: { usdc: "2" } }); mock.reserve.mockResolvedValue({ success: true, chargeMicro: "500000" });
});
afterEach(() => { cleanup(); clients.splice(0).forEach((client) => client.clear()); });

describe("guided first play", () => {
  it("starts with Sophia, then five editable dollars and quick amounts before login", () => {
    view(<FirstPlayJourney side="up" round={round()} fresh onClose={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Vamos a preparar tu primera jugada" })).toBeVisible(); expect(peekPendingPlay()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByLabelText("Monto de la jugada ($)")).toHaveValue("5");
    expect(screen.getByText(/Premio estimado: \$12.50/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "$20" }));
    expect(screen.getByLabelText("Monto de la jugada ($)")).toHaveValue("20");
    fireEvent.click(screen.getByRole("button", { name: "Continuar" })); sessionStorage.clear();
    expect(peekPendingPlay()).toMatchObject({ amount: "20", entryJourney: true, chooseNewSide: true, side: "up" });
    expect(screen.getByRole("dialog")).toHaveTextContent("Google · Email · Avanzado"); expect(mock.session.signOnly).not.toHaveBeenCalled();
  });
  it.each(["4", "251", "no"])("blocks an invalid amount %s before account access", (value) => {
    view(<FirstPlayJourney side="down" round={round()} fresh onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" })); fireEvent.change(screen.getByLabelText("Monto de la jugada ($)"), { target: { value } });
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled(); expect(peekPendingPlay()).toBeNull();
  });
  it("quotes only the chosen amount and real reserve shortfall and offers Coinbase directly", async () => {
    view(<FirstPlayFunding draft={draft} />);
    fireEvent.click(await screen.findByRole("button", { name: "Comprar USDC con Coinbase" }));
    expect(mock.buy).toHaveBeenCalledWith(expect.objectContaining({ coinbaseOnly: true, needMicro: 18_500_000n, fundingTotalMicro: 20_500_000n, resumePlay: expect.objectContaining({ amount: "20", chooseNewSide: true }) }));
    expect(screen.queryByText(/MoonPay/)).toBeNull(); expect(mock.session.signOnly).not.toHaveBeenCalled();
  });
  it("waits for the wallet without treating an unread balance as zero", () => {
    mock.session.walletAddress = null; view(<FirstPlayFunding draft={draft} />);
    expect(screen.getByRole("status")).toHaveTextContent("Preparando tu billetera…"); expect(mock.read).not.toHaveBeenCalled(); expect(mock.reserve).not.toHaveBeenCalled(); expect(mock.buy).not.toHaveBeenCalled();
  });
  it("does not offer a purchase when the reserve cannot be verified", async () => {
    mock.reserve.mockResolvedValue({ success: false, error: "test" }); view(<FirstPlayFunding draft={draft} />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Volver a intentar" })).toBeVisible());
    expect(screen.queryByRole("button", { name: "Comprar USDC con Coinbase" })).toBeNull(); expect(mock.buy).not.toHaveBeenCalled();
  });
  it("skips buying when the dollars and reserve are sufficient, but still asks for a new play", async () => {
    mock.read.mockResolvedValue({ success: true, data: { usdc: "20" } }); mock.reserve.mockResolvedValue({ success: false, ready: true });
    view(<FirstPlayFunding draft={draft} />); fireEvent.click(await screen.findByRole("button", { name: "Escoger mi jugada" }));
    expect(peekPendingPlay()).toMatchObject({ amount: "20", chooseNewSide: true }); expect(peekPendingPlay()?.entryJourney).toBeUndefined();
    expect(mock.navigate).toHaveBeenCalledWith({ to: "/mercados", replace: true }); expect(mock.buy).not.toHaveBeenCalled(); expect(mock.session.signOnly).not.toHaveBeenCalled();
  });
  it("shows the same first two steps in English", () => {
    view(<FirstPlayJourney side="down" round={round()} fresh onClose={vi.fn()} />, "en");
    fireEvent.click(screen.getByRole("button", { name: "Next" })); expect(screen.getByLabelText("Play amount ($)")).toHaveValue("5");
    expect(screen.getByRole("button", { name: "$50" })).toBeEnabled(); expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
  });
});