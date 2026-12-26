import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
const send = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({ Link: ({ children, to, search, ...props }: { children?: ReactNode; to: string; search?: { firstVault?: boolean } }) => <a href={search?.firstVault ? `${to}?firstVault=true` : to} {...props}>{children}</a> }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/consultation.functions", () => ({ submitConsultation: send }));
vi.mock("@/components/home-footer", () => ({ HomeFooter: () => null }));
import { GlobalHome } from "@/components/home-global";
import { LanguageProvider } from "@/lib/i18n";
function home(lang: "es" | "en" = "es") { return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}><LanguageProvider forced={lang}><GlobalHome /></LanguageProvider></QueryClientProvider>); }
beforeEach(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); vi.resetAllMocks(); });
function complete() {
  fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Persona de prueba" } });
  fireEvent.change(screen.getByLabelText("Email de contacto"), { target: { value: "test@example.com" } });
  fireEvent.change(screen.getByLabelText("¿Qué quieres implementar?"), { target: { value: "Evaluar pagos digitales para mi negocio." } });
  fireEvent.click(screen.getByRole("checkbox"));
}
describe("portada global", () => {
  it("always shows the institutional homepage, including returning visitors", () => {
    localStorage.setItem("boveda:returning", "1"); home();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Infraestructura Web3.");
    expect(screen.getByRole("link", { name: "Descubrir Bóveda Bitcoin" })).toHaveAttribute("href", "/bitcoin-coinbase");
    expect(screen.getByRole("link", { name: "Descubrir Doble o Nada" })).toHaveAttribute("href", "/doble-o-nada");
  });
  it("English links keep existing campaign URLs", () => {
    home("en"); expect(screen.getByRole("link", { name: "Discover the Bitcoin Vault" })).toHaveAttribute("href", "/en/coinbase-bitcoin");
    expect(screen.getByRole("link", { name: "Discover Double or Nothing" })).toHaveAttribute("href", "/en/doble-o-nada");
  });
  it("offers a guided first Bitcoin reserve while keeping the header wallet access", () => {
    home();
    expect(screen.getByRole("link", { name: "Crea tu primera reserva Bitcoin con cbBTC" })).toHaveAttribute("href", "/bitcoin-coinbase?firstVault=true");
    expect(screen.getByRole("link", { name: "Abrir Bóveda Market" })).toHaveAttribute("href", "/wallet");
  });
  it("offers the same guided first reserve in English", () => {
    home("en");
    expect(screen.getByRole("link", { name: "Create your first Bitcoin reserve with cbBTC" })).toHaveAttribute("href", "/en/coinbase-bitcoin?firstVault=true");
    expect(screen.getByRole("link", { name: "Open Boveda Market" })).toHaveAttribute("href", "/wallet");
  });
  it("sends a device that already signed in to account access", () => {
    localStorage.setItem("boveda:returning", "1"); home();
    expect(screen.getAllByRole("link", { name: "Abrir Bóveda Market" }).map((link) => link.getAttribute("href"))).toEqual(["/acceso", "/acceso"]);
  });
  it("sends an English returning device to the English access screen", () => {
    localStorage.setItem("boveda:returning", "1"); home("en");
    expect(screen.getAllByRole("link", { name: "Open Boveda Market" }).map((link) => link.getAttribute("href"))).toEqual(["/en/sign-in", "/en/sign-in"]);
  });
  it("requires contact consent before sending", async () => {
    home(); fireEvent.submit(screen.getByRole("button", { name: "Enviar solicitud" }).closest("form")!);
    expect(screen.getByRole("alert")).toHaveTextContent("acepta el uso de tus datos"); expect(send).not.toHaveBeenCalled();
  });
  it("shows success only when the request is stored", async () => {
    send.mockResolvedValue({ success: true }); home(); complete(); fireEvent.click(screen.getByRole("button", { name: "Enviar solicitud" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Solicitud recibida" })).toBeVisible());
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("keeps the form and shows a clear failure when email is unavailable", async () => {
    send.mockResolvedValue({ success: false, reason: "unavailable" }); home(); complete(); fireEvent.click(screen.getByRole("button", { name: "Enviar solicitud" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("No pudimos enviar"));
    expect(screen.queryByRole("heading", { name: "Solicitud recibida" })).toBeNull(); expect(screen.getByLabelText("Nombre")).toHaveValue("Persona de prueba");
  });
});
