import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({
  balance: "0" as string | null,
  buy: vi.fn(), navigate: vi.fn(), sign: vi.fn(), refetch: vi.fn(),
  quote: vi.fn(), create: vi.fn(), prepare: vi.fn(), confirm: vi.fn(), list: vi.fn(),
}));
vi.mock("@tanstack/react-start", async (importOriginal) => ({ ...await importOriginal<typeof import("@tanstack/react-start")>(), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mock.navigate }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: true, ready: true, walletAddress: "test-wallet", signAndSend: mock.sign }) }));
vi.mock("@/hooks/use-real-wallet", () => ({ useRealWallet: () => ({ data: mock.balance === null ? undefined : { success: true, data: { usdc: mock.balance } }, refetch: mock.refetch }) }));
vi.mock("@/lib/vault-gifts.functions", () => ({
  quoteVaultGift: mock.quote, createVaultGift: mock.create, prepareVaultGiftFunding: mock.prepare,
  confirmVaultGiftFunding: mock.confirm, listVaultGifts: mock.list,
  prepareVaultGiftCancellation: vi.fn(), confirmVaultGiftCancellation: vi.fn(),
}));
vi.mock("@/components/buy-usdc", () => ({ BuyUsdc: (props: { auto: number; needMicro?: bigint; onFinished?: () => void }) => { mock.buy(props); return <button onClick={props.onFinished}>Complete funding</button>; } }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@/lib/notify", () => ({ notify: vi.fn() }));
vi.mock("@/lib/i18n", () => ({ useT: () => (text: string, args?: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key: string) => args?.[key] ?? key) }));

import { VaultGiftsAdmin } from "@/components/vault-gifts-admin";

beforeEach(() => {
  vi.clearAllMocks(); localStorage.clear(); mock.balance = "0";
  mock.quote.mockResolvedValue({ amountMicro: "10000000", reserveChargeMicro: "3960000", totalMicro: "13960000" });
  mock.list.mockResolvedValue([]);
  mock.create.mockResolvedValue({ id: "test-gift" });
  mock.prepare.mockResolvedValue({ transaction: [1, 2, 3] });
  mock.sign.mockResolvedValue("test-signature");
  mock.confirm.mockResolvedValue({ state: "confirmed", gift: { id: "test-gift", amountMicro: "10000000", totalMicro: "13960000", vaultId: "btc", message: "" } });
});
afterEach(cleanup);

async function openGift() {
  fireEvent.click(screen.getByRole("button", { name: "Preparar regalo" }));
  fireEvent.click(screen.getByRole("button", { name: "$10" }));
}

describe("gift funding and direct authorization", () => {
  it("quotes the $10, $25, $50 and $100 quick amounts", async () => {
    render(<VaultGiftsAdmin />); await openGift();
    for (const amount of [10, 25, 50, 100]) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^\\$${amount}$`) }));
      await waitFor(() => expect(mock.quote).toHaveBeenLastCalledWith({ data: { vault: "btc", amount: String(amount) } }));
    }
  });
  it("opens funding for the missing total without creating or signing a gift", async () => {
    mock.balance = "13";
    render(<VaultGiftsAdmin />); await openGift();
    fireEvent.click(await screen.findByRole("button", { name: "Añadir fondos" }));
    expect(mock.buy).toHaveBeenCalledWith(expect.objectContaining({ auto: 1, needMicro: 960_000n }));
    expect(mock.create).not.toHaveBeenCalled(); expect(mock.sign).not.toHaveBeenCalled();
  });
  it("refreshes the quote after funds arrive but only sends after the user's authorization", async () => {
    const view = render(<VaultGiftsAdmin />); await openGift();
    await screen.findByRole("button", { name: "Añadir fondos" });
    mock.balance = "13.96"; view.rerender(<VaultGiftsAdmin />);
    const send = await screen.findByRole("button", { name: "Enviar" });
    await waitFor(() => expect(send).toBeEnabled());
    expect(mock.create).not.toHaveBeenCalled(); expect(mock.sign).not.toHaveBeenCalled();
    fireEvent.click(send);
    await waitFor(() => expect(mock.confirm).toHaveBeenCalledWith({ data: { id: "test-gift", signature: "test-signature" } }));
    expect(mock.sign).toHaveBeenCalledTimes(1);
    expect(mock.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ amount: "10", wallet: "test-wallet" }) }));
  });
  it("closes the gift quote and returns to the normal wallet after funding without sending", async () => {
    const view = render(<VaultGiftsAdmin />); await openGift();
    fireEvent.click(await screen.findByRole("button", { name: "Añadir fondos" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    mock.balance = "13.96"; view.rerender(<VaultGiftsAdmin />);
    fireEvent.click(screen.getByRole("button", { name: "Complete funding" }));
    expect(mock.navigate).toHaveBeenCalledWith({ to: "/wallet" });
    expect(screen.queryByRole("button", { name: "Enviar" })).not.toBeInTheDocument();
    expect(mock.create).not.toHaveBeenCalled(); expect(mock.sign).not.toHaveBeenCalled();
  });
  it("does not authorize a payment with an unknown balance", async () => {
    mock.balance = null; render(<VaultGiftsAdmin />); await openGift();
    const checking = await screen.findByRole("button", { name: "Comprobando saldo…" });
    expect(checking).toBeDisabled(); fireEvent.click(checking);
    expect(mock.create).not.toHaveBeenCalled(); expect(mock.sign).not.toHaveBeenCalled();
  });
});