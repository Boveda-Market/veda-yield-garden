import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InitialSyncVeil } from "@/components/initial-sync-veil";
import { LanguageProvider } from "@/lib/i18n";

beforeEach(() => vi.useFakeTimers());
afterEach(() => { cleanup(); vi.useRealTimers(); });
const content = <button>Depositar</button>;
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("Velo inicial de Billetera y Portafolio", () => {
  it("cubre la primera lectura y mantiene el contenido montado e inactivo", () => {
    render(<InitialSyncVeil pending>{content}</InitialSyncVeil>);
    expect(screen.getByRole("status")).toHaveTextContent("Sincronizando billetera…");
    expect(screen.getByText("Depositar").parentElement).toHaveAttribute("inert");
  });
  it("oculta el contenido mientras carga para que sus cambios no cuenten como saltos, y lo muestra al terminar", () => {
    const view = render(<InitialSyncVeil pending>{content}</InitialSyncVeil>);
    expect(screen.getByText("Depositar").parentElement).toHaveClass("invisible");
    view.rerender(<InitialSyncVeil pending={false}>{content}</InitialSyncVeil>);
    expect(screen.getByText("Depositar").parentElement).not.toHaveClass("invisible");
  });
  it.each(["cuenta con saldo", "cuenta sin saldo"])("desvanece al terminar la lectura: %s", () => {
    const view = render(<InitialSyncVeil pending>{content}</InitialSyncVeil>);
    view.rerender(<InitialSyncVeil pending={false}>{content}</InitialSyncVeil>);
    expect(screen.getByTestId("initial-sync-veil")).toHaveClass("opacity-0");
    advance(300);
    expect(screen.queryByTestId("initial-sync-veil")).not.toBeInTheDocument();
    expect(screen.getByText("Depositar").parentElement).not.toHaveAttribute("inert");
  });
  it("libera la pantalla después de seis segundos aunque la consulta siga pendiente", () => {
    render(<InitialSyncVeil pending>{content}</InitialSyncVeil>);
    advance(5999);
    expect(screen.getByTestId("initial-sync-veil")).toHaveClass("opacity-100");
    advance(1);
    expect(screen.getByTestId("initial-sync-veil")).toHaveClass("opacity-0");
    advance(300);
    expect(screen.queryByTestId("initial-sync-veil")).not.toBeInTheDocument();
  });
  it("sigue cubriendo después de tres segundos hasta que los totales estén listos", () => {
    const view = render(<InitialSyncVeil pending>{content}</InitialSyncVeil>);
    advance(4500);
    expect(screen.getByTestId("initial-sync-veil")).toHaveClass("opacity-100");
    view.rerender(<InitialSyncVeil pending={false}>{content}</InitialSyncVeil>);
    expect(screen.getByTestId("initial-sync-veil")).toHaveClass("opacity-0");
    advance(300);
    expect(screen.queryByTestId("initial-sync-veil")).not.toBeInTheDocument();
  });
  it("no vuelve a cubrir la pantalla en refrescos posteriores", () => {
    const view = render(<InitialSyncVeil pending>{content}</InitialSyncVeil>);
    view.rerender(<InitialSyncVeil pending={false}>{content}</InitialSyncVeil>);
    advance(300);
    view.rerender(<InitialSyncVeil pending>{content}</InitialSyncVeil>);
    expect(screen.queryByTestId("initial-sync-veil")).not.toBeInTheDocument();
  });
  it("no muestra espera cuando la lectura ya está lista", () => {
    render(<InitialSyncVeil pending={false}>{content}</InitialSyncVeil>);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("muestra el texto en inglés", () => {
    render(<LanguageProvider forced="en"><InitialSyncVeil pending>{content}</InitialSyncVeil></LanguageProvider>);
    expect(screen.getByRole("status")).toHaveTextContent("Syncing wallet…");
  });
});