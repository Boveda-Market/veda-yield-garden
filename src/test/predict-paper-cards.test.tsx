import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PredictPaperCards } from "@/components/predict-paper-cards";

afterEach(cleanup);
const play = { id: "open", asset: "BTC", window: "5m", side: "up" as const, entryPrice: .25, costMicro: "5000000", valueMicro: "5000000", state: "open" };
const props = { plays: [play, { ...play, id: "closed", window: "15m", state: "trail", valueMicro: "7000000" }], window: null, onWindow: vi.fn(), count: 25, loading: false, hasMore: true, loadingMore: false, onMore: vi.fn(), onClear: vi.fn().mockResolvedValue({ success: true }), clearing: false };
describe("organized automatic test cards", () => {
  it("opens results only on request and closing the panel preserves cards and running tests", () => {
    const hide = vi.fn();
    render(<PredictPaperCards {...props} onDismiss={hide} />);
    expect(screen.queryByRole("article", { name: "Prueba automática terminada" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Ver tarjetas terminadas/ }));
    expect(screen.getByRole("article", { name: "Prueba automática terminada" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Cerrar$/ }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(hide).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Ver tarjetas terminadas/ }));
    expect(screen.getByRole("article", { name: "Prueba automática terminada" })).toBeTruthy();
  });
  it("keeps running tests visible when a different finished duration is selected", () => {
    render(<PredictPaperCards {...props} window="4h" />);
    expect(screen.getByRole("article", { name: "Prueba automática en curso" })).toBeTruthy();
    expect(screen.queryByRole("article", { name: "Prueba automática terminada" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Ver tarjetas terminadas/ }));
    fireEvent.click(screen.getByRole("button", { name: /^15 min$/ }));
    expect(props.onWindow).toHaveBeenCalledWith("15m");
  });
  it("requires confirmation, supports cancel and never clears on filtering or expanding", async () => {
    const clear = vi.fn().mockResolvedValue({ success: true });
    render(<PredictPaperCards {...props} onClear={clear} />);
    fireEvent.click(screen.getByRole("button", { name: /Ver tarjetas terminadas/ }));
    fireEvent.click(screen.getByRole("button", { name: "Limpiar terminadas" }));
    expect(clear).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(clear).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Limpiar terminadas" }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar todas las terminadas" }));
    await waitFor(() => expect(clear).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(screen.getByRole("article", { name: "Prueba automática en curso", hidden: true })).toBeTruthy();
  });
  it("keeps confirmation open and offers retry if clearing fails", async () => {
    render(<PredictPaperCards {...props} onClear={vi.fn().mockRejectedValue(new Error("offline"))} />);
    fireEvent.click(screen.getByRole("button", { name: /Ver tarjetas terminadas/ }));
    fireEvent.click(screen.getByRole("button", { name: "Limpiar terminadas" }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar todas las terminadas" }));
    await waitFor(() => expect(within(screen.getByRole("alertdialog")).getByRole("alert").textContent).toContain("No se pudieron limpiar"));
    expect(screen.getByRole("button", { name: "Cerrar todas las terminadas" })).toBeTruthy();
  });
});