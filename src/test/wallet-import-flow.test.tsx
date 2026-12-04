import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";
import { AdvancedAutopilot } from "@/components/advanced-autopilot";
const api = vi.hoisted(() => ({ enable: vi.fn(), verify: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/autopilot.functions", () => ({ enableAutopilot: api.enable, autopilotStatus: api.verify }));
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "es" }) }));
vi.mock("@/components/autopilot-toggle", () => ({ useAutopilot: () => {
  const q = useQuery({ queryKey: ["autopilot", currentWallet], queryFn: api.verify, enabled: false });
  return { status: q.data ?? null };
} }));
let currentWallet = "";
const inactive = { enabled: false, enrolled: false, enabledAt: null, lastRebalanceAt: null, lastSignature: null };
beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); sessionStorage.clear(); api.enable.mockResolvedValue({ ...inactive, enabled: true }); api.verify.mockResolvedValue({ ...inactive, enabled: true }); });
afterEach(cleanup);
function mount(wallet: string, importWallet = vi.fn().mockResolvedValue(undefined)) {
  currentWallet = wallet;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const session: BovedaSession = { ready: true, authenticated: true, userId: "did:privy:test", label: "Test", walletAddress: wallet, error: null, login: vi.fn(), logout: vi.fn(), signAndSend: vi.fn(), externalWallet: true, beginnerGuides: false, importWallet };
  render(<QueryClientProvider client={queryClient}><BovedaSessionContext.Provider value={session}><AdvancedAutopilot /></BovedaSessionContext.Provider></QueryClientProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Importar mi billetera" }));
  return { importWallet, queryClient };
}
describe("import and authorize flow", () => {
  it("keeps unknown provider errors private and does not enroll after a failed import", async () => {
    const wallet = Keypair.generate();
    const importWallet = vi.fn().mockRejectedValue(new Error("provider failure visual-test-only"));
    mount(wallet.publicKey.toBase58(), importWallet);
    fireEvent.change(screen.getByLabelText("Llave privada de la billetera conectada"), { target: { value: bs58.encode(wallet.secretKey) } });
    fireEvent.click(screen.getByRole("button", { name: "Importar y autorizar piloto automático" }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.getByRole("alert")).not.toHaveTextContent("provider failure");
    expect(screen.getByRole("alert")).not.toHaveTextContent("TEE");
    expect(api.enable).not.toHaveBeenCalled();
    expect(api.verify).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Llave privada de la billetera conectada")).toHaveValue("");
  });
  it("distinguishes successful import from failed authorization without importing twice", async () => {
    api.enable.mockRejectedValue(new Error("permission unavailable"));
    const wallet = Keypair.generate();
    const { importWallet } = mount(wallet.publicKey.toBase58());
    fireEvent.change(screen.getByLabelText("Llave privada de la billetera conectada"), { target: { value: bs58.encode(wallet.secretKey) } });
    fireEvent.click(screen.getByRole("button", { name: "Importar y autorizar piloto automático" }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.getByRole("alert")).toHaveTextContent("Referencia: AUTH");
    expect(importWallet).toHaveBeenCalledOnce();
    expect(api.verify).not.toHaveBeenCalled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("imports a Base64 export as Base58 without storing it or sending it to server functions", async () => {
    const wallet = Keypair.generate();
    const { importWallet } = mount(wallet.publicKey.toBase58());
    fireEvent.change(screen.getByLabelText("Llave privada de la billetera conectada"), { target: { value: btoa(String.fromCharCode(...wallet.secretKey)) } });
    fireEvent.click(screen.getByRole("button", { name: "Importar y autorizar piloto automático" }));
    expect(screen.getByLabelText("Llave privada de la billetera conectada")).toHaveValue("");
    await waitFor(() => expect(api.verify).toHaveBeenCalledOnce());
    expect(importWallet).toHaveBeenCalledOnce();
    expect(importWallet.mock.calls[0]?.[0] === bs58.encode(wallet.secretKey)).toBe(true);
    expect(api.enable).toHaveBeenCalledWith({ data: { wallet: wallet.publicKey.toBase58() } });
    expect(api.verify).toHaveBeenCalledWith({ data: { wallet: wallet.publicKey.toBase58() } });
    expect(localStorage.length).toBe(0); expect(sessionStorage.length).toBe(0);
  });
  it("masks the key by default, allows revealing it without importing, and masks it again after reopening", () => {
    const wallet = Keypair.generate();
    const { importWallet } = mount(wallet.publicKey.toBase58());
    const input = screen.getByLabelText("Llave privada de la billetera conectada");
    fireEvent.change(input, { target: { value: "visual-test-only" } });
    expect(input).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Mostrar llave privada" }));
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveValue("visual-test-only");
    fireEvent.click(screen.getByRole("button", { name: "Ocultar llave privada" }));
    expect(input).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Mostrar llave privada" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Importar mi billetera" }));
    expect(screen.getByLabelText("Llave privada de la billetera conectada")).toHaveAttribute("type", "password");
    expect(screen.getByLabelText("Llave privada de la billetera conectada")).toHaveValue("");
    expect(importWallet).not.toHaveBeenCalled();
    expect(api.enable).not.toHaveBeenCalled();
  });
  it("clears the field before import and confirms only after server permission verification", async () => {
    const wallet = Keypair.generate();
    const { importWallet } = mount(wallet.publicKey.toBase58());
    fireEvent.change(screen.getByLabelText("Llave privada de la billetera conectada"), { target: { value: bs58.encode(wallet.secretKey) } });
    fireEvent.click(screen.getByRole("button", { name: "Importar y autorizar piloto automático" }));
    expect(screen.getByLabelText("Llave privada de la billetera conectada")).toHaveValue("");
    await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
    expect(importWallet).toHaveBeenCalledOnce();
    expect(api.enable).toHaveBeenCalledWith({ data: { wallet: wallet.publicKey.toBase58() } });
    expect(api.verify).toHaveBeenCalledOnce();
    expect(localStorage.length).toBe(0); expect(sessionStorage.length).toBe(0);
  });
  it("never imports a different wallet's key", () => {
    const wallet = Keypair.generate();
    const other = Keypair.generate();
    const { importWallet } = mount(wallet.publicKey.toBase58());
    fireEvent.change(screen.getByLabelText("Llave privada de la billetera conectada"), { target: { value: bs58.encode(other.secretKey) } });
    fireEvent.click(screen.getByRole("button", { name: "Importar y autorizar piloto automático" }));
    expect(importWallet).not.toHaveBeenCalled(); expect(api.enable).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Llave privada de la billetera conectada")).toHaveValue("");
  });
  it("does not show authorization when enrollment succeeds but live permission is absent", async () => {
    api.verify.mockResolvedValue(inactive);
    const wallet = Keypair.generate(); mount(wallet.publicKey.toBase58());
    fireEvent.change(screen.getByLabelText("Llave privada de la billetera conectada"), { target: { value: bs58.encode(wallet.secretKey) } });
    fireEvent.click(screen.getByRole("button", { name: "Importar y autorizar piloto automático" }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});