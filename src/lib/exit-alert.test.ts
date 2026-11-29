import { describe, it, expect } from "vitest";
import { exitAlertText } from "./telegram-alerts.functions";
describe("exit telegram alert", () => {
  it("partial withdrawal never says the vault closed", () => { const t = exitAlertText(50, "125", "GTA6"); expect(t).toContain("Retiro completado (50%)"); expect(t).not.toContain("cerrada"); expect(t).toContain("$125.00"); });
  it("full withdrawal has no opening deposit line nor fees", () => { const t = exitAlertText(100, "250", "GTA6"); expect(t).toContain("Retiro total"); expect(t).not.toMatch(/Garantía|comisi/i); });
});

describe("strategy alerts", () => {
  it("one partial message covers both vaults", () => {
    const s = exitAlertText(25, "8.40", "Estrategia BTC TRUMP");
    expect(s).toContain("Bitcoin + TRUMP");
    expect(s).toContain("75% restante en las dos bóvedas");
  });
  it("closing everything says the strategy is closed", () => {
    expect(exitAlertText(100, "30", "Estrategia BTC TRUMP")).toContain("Estrategia cerrada");
  });
});
