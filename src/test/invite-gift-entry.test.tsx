import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ email: "locbassman@gmail.com", list: vi.fn(), quote: vi.fn(), clipboard: vi.fn(), create: vi.fn() }));
vi.mock("@tanstack/react-start", async (original) => ({ ...await original<typeof import("@tanstack/react-start")>(), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a> }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ ready: true, authenticated: true, security: { email: mock.email }, walletAddress: "test-wallet", getAccessToken: async () => "test-token" }) }));
vi.mock("@/hooks/use-real-wallet", () => ({ useRealWallet: () => ({ data: { success: true, data: { usdc: "0" } }, refetch: vi.fn() }) }));
vi.mock("@/lib/vault-gifts.functions", () => ({ listVaultGifts: mock.list, quoteVaultGift: mock.quote, createVaultGift: mock.create, prepareVaultGiftFunding: vi.fn(), confirmVaultGiftFunding: vi.fn(), prepareVaultGiftCancellation: vi.fn(), confirmVaultGiftCancellation: vi.fn() }));
vi.mock("@/lib/affiliate.functions", () => ({ getAffiliateDashboard: vi.fn(async () => ({ success: true, dashboard: { code: "ANGEL", shareBps: 5000, referred: 3, subReferred: 2, pendingRaw: "1250000", paidRaw: "0", payoutWallet: "test-wallet", joinedCode: false, earnings: [] } })), joinAffiliate: vi.fn(), savePayoutWallet: vi.fn(), customizeAffiliateCode: vi.fn(), cancelAffiliateClaim: vi.fn(), finalizeAffiliateClaim: vi.fn(), claimAffiliatePayout: vi.fn() }));
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: () => null }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@/lib/notify", () => ({ notify: vi.fn() }));
vi.mock("@/lib/i18n", () => ({ useT: () => (text: string) => text }));
import { AffiliatePanel } from "@/components/affiliate-panel";
beforeEach(() => { vi.clearAllMocks(); mock.email = "locbassman@gmail.com"; mock.list.mockResolvedValue([]); mock.quote.mockResolvedValue({ amountMicro: "10000000", totalMicro: "13960000", reserveChargeMicro: "3960000" }); Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: mock.clipboard.mockResolvedValue(undefined) } }); });
afterEach(cleanup);
describe("private gifts in the invitation center", () => {
  it("opens the administrator's live quote from Invita without creating a gift", async () => {
    render(<AffiliatePanel />);
    fireEvent.click(await screen.findByRole("button", { name: "Regala una reserva personal estratégica de Bitcoin" }));
    fireEvent.click(await screen.findByRole("button", { name: "Preparar regalo" }));
    await waitFor(() => expect(mock.quote).toHaveBeenCalledWith({ data: { vault: "btc", amount: "10" } }));
    expect(mock.create).not.toHaveBeenCalled();
  });
  it("loads the live gift flow for any signed-in account", async () => {
    mock.email = "other@example.com"; render(<AffiliatePanel />);
    await screen.findByRole("button", { name: "Copiar" });
    await waitFor(() => expect(mock.list).toHaveBeenCalled());
  });
  it("copies the existing personalized invitation without creating a gift", async () => {
    render(<AffiliatePanel />);
    fireEvent.click(await screen.findByRole("button", { name: "Copiar" }));
    await waitFor(() => expect(mock.clipboard).toHaveBeenCalledWith(`${window.location.origin}/?ref=ANGEL`));
    expect(mock.create).not.toHaveBeenCalled();
  });
  it("keeps all five sharing actions available without a separate large copy button", async () => {
    render(<AffiliatePanel />);
    await screen.findByRole("button", { name: "Copiar" });
    const area = within(screen.getByRole("region", { name: "Otras formas de invitar" }));
    const actions = within(area.getByRole("group", { name: "Compartir" }));
    expect(actions.getByRole("button", { name: "Compartir" })).toBeVisible();
    expect(actions.getByRole("link", { name: "WhatsApp" })).toBeVisible();
    expect(actions.getByRole("link", { name: "Telegram" })).toBeVisible();
    expect(actions.getByRole("button", { name: "Mostrar QR" })).toBeVisible();
    expect(actions.getByRole("link", { name: "Enviar por correo" })).toBeVisible();
    expect(area.queryByRole("button", { name: "Copiar mi enlace" })).not.toBeInTheDocument();
  });
  it("lists pending gifts in the Mis Regalos tab and copies the saved link", async () => {
    mock.list.mockResolvedValue([{ id: "g1", vaultId: "btc", amountMicro: "10000000", totalMicro: "13960000", reserveChargeMicro: "3960000", status: "pending", message: "", recipientEmail: null, createdAt: new Date().toISOString(), fundedAt: null, cancelledAt: null }]);
    window.localStorage.setItem("boveda-gift-link:g1", "tok");
    render(<AffiliatePanel />);
    fireEvent.click(await screen.findByRole("tab", { name: "Mis Regalos" }));
    fireEvent.click(await screen.findByRole("button", { name: "Copiar enlace" }));
    await waitFor(() => expect(mock.clipboard).toHaveBeenCalledWith(`${window.location.origin}/regalo?v=btc#c=tok`));
    expect(mock.create).not.toHaveBeenCalled();
  });
});
