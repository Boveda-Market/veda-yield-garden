import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useSearch: () => ({}), useNavigate: () => vi.fn() }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: true, walletAddress: "test-layout", security: { email: "packratagent@gmail.com" } }) }));
vi.mock("@/lib/predict-paper.functions", () => ({ savePaperPlay: vi.fn() }));
vi.mock("@/hooks/use-paper-auto", () => ({ usePaperAuto: () => ({ state: { enabled: true, pnlMicro: "2000000", closes: 1, plays: [{ id: "test-done", asset: "BTC", window: "15m", side: "up", entryPrice: .3, costMicro: "5000000", valueMicro: "7000000", state: "trail" }], budget: { netMicro: "1530000", budgetMicro: "100000000", balanceMicro: "101530000", feesMicro: "470000", pnlMicro: "2000000", plays: 1, paused: false, windows: [], fundings: { times: 1, totalMicro: "100000000", lastAt: null, lastMicro: null } } }, finishedCount: 1, historyLoading: false, hasMore: false, clearCards: vi.fn(), dismissCard: vi.fn(), reset: vi.fn() }) }));
import { PredictPaper } from "@/components/predict-paper";
afterEach(cleanup);
describe("automatic test area", () => {
  it("prioritizes net profit without duplicating finished results and keeps secondary controls folded", () => {
    render(<PredictPaper rounds={[]} round={null} fresh={false} />);
    const net = screen.getByRole("status", { name: "Ganancia neta acumulada" });
    const card = screen.getByRole("button", { name: /Ver tarjetas terminadas/ });
    expect(net.textContent).toBe("+$1.53");
    expect(net.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Pruebas automáticas recientes" })).toBeNull();
    expect(screen.getByText("Presupuesto y recargas").closest("details")).toBeNull();
    expect(screen.getByRole("status", { name: "Saldo del presupuesto simulado" })).toBeTruthy();
    expect(screen.getByText("Prueba manual", { exact: true }).closest("details")?.open).toBe(false);
    expect(screen.getByText("Reglas del automático").closest("details")?.open).toBe(false);
  });
});