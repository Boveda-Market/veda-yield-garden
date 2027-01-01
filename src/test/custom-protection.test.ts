// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { Keypair, TransactionMessage, PublicKey, type Connection } from "@solana/web3.js";
import { creditProtection, newProtection, observeProtection, protectionAmount, stepTakeProfit, takeProfitLevel } from "@/lib/custom-protection";
import { protectionReceipt } from "@/lib/custom-protection.server";
import { proExitImpactAllowed, proImpactAllowed } from "@/lib/custom-pro";
import { WSOL_MINT } from "@/lib/custom-positions";
import type { PositionPilot } from "@/lib/autopilot-receipt.server";

describe("Protección del dueño", () => {
  it("no vende por pérdidas antes de alcanzar +60%, incluso con un piso legado", () => {
    const p = { ...newProtection("100", "SOL"), floorBps: 2000 as const, breachAt: 1 };
    const first = observeProtection(p, "20", 1000);
    expect(first.state.trailingFloorRaw).toBeNull(); expect(first.state.breachAt).toBeNull();
    expect(observeProtection(first.state, "10", 121000).exit).toBe(false);
    expect(observeProtection(newProtection("100", "SOL"), "159", 1000).state.trailingFloorRaw).toBeNull();
  });
  it("activa en +60% y protege +48%; luego +80% y +120% sin bajar", () => {
    let p = observeProtection(newProtection("100", "USDC"), "160", 1000).state;
    expect(p.trailingFloorRaw).toBe("148");
    p = observeProtection(p, "200", 121000).state;
    expect(p.trailingFloorRaw).toBe("180");
    p = observeProtection(p, "250", 241000).state;
    expect(p.trailingFloorRaw).toBe("220"); expect(p.peakRaw).toBe("250");
    expect(observeProtection(p, "230", 361000).state.trailingFloorRaw).toBe("220");
  });
  it("cuenta cosechas confirmadas desde la activación sin duplicarlas en el piso", () => {
    const p = creditProtection(newProtection("100", "SOL"), "receipt", "60", 61n);
    const armed = observeProtection(p, "100", 1000).state;
    expect(armed.trailingFloorRaw).toBe("148");
    expect(observeProtection(armed, "89", 121000).state.breachAt).toBeNull();
    const first = observeProtection(armed, "88", 121000);
    expect(first.exit).toBe(false);
    expect(observeProtection(first.state, "87", 241000).exit).toBe(true);
  });
  it("exige dos revisiones bajo el piso y reinicia si se recupera o hay un hueco", () => {
    const armed = observeProtection(newProtection("100", "USDC"), "160", 1000).state;
    const first = observeProtection(armed, "147", 121000).state;
    expect(observeProtection(first, "146", 241000).state.exitReason).toBe("trailing-floor");
    const recovered = observeProtection(first, "150", 241000).state;
    expect(recovered.breachAt).toBeNull();
    expect(observeProtection(recovered, "147", 361000).exit).toBe(false);
    expect(observeProtection(first, "147", 500000).exit).toBe(false);
  });
  it("una salida disparada no se cancela ni reabre al recuperarse el precio", () => {
    const armed = observeProtection(newProtection("100", "USDC"), "160", 1000).state;
    const first = observeProtection(armed, "147", 121000).state;
    const triggered = observeProtection(first, "147", 241000).state;
    expect(observeProtection(triggered, "250", 361000).exit).toBe(true);
    expect(observeProtection({ ...triggered, status: "closed" }, "250", 361000).exit).toBe(false);
  });
  it("calcula con enteros grandes y nunca usa porcentajes redondeados para activar", () => {
    const initial = 1000000000000000000n;
    const p = newProtection(initial.toString(), "USDC");
    expect(observeProtection(p, (initial * 160n / 100n - 1n).toString(), 1000).state.trailingFloorRaw).toBeNull();
    expect(observeProtection(p, (initial * 160n / 100n).toString(), 1000).state.trailingFloorRaw).toBe("1480000000000000000");
  });
  it("no duplica cosechas ni acredita una cantidad mayor que la recibida", () => {
    const p = newProtection("100", "SOL"), paid = creditProtection(p, "s", "10", 10n);
    expect(creditProtection(paid, "s", "10", 10n).earnedRaw).toBe("10");
    expect(creditProtection(paid, "other", "20", 19n).earnedRaw).toBe("29");
    expect(creditProtection(paid, "other", "20", -1n).earnedRaw).toBe("10");
  });
  it("mantiene 1.5% para recentrados y permite hasta 5% únicamente para salidas", () => {
    expect(proImpactAllowed(10000n, 10200n, 150)).toBe(false);
    expect(proExitImpactAllowed(10000n, 10200n, 500)).toBe(true);
    expect(proExitImpactAllowed(10000n, 10250n, 500)).toBe(false);
    expect(proExitImpactAllowed(10000n, 10200n, 501)).toBe(false);
  });
  it("interpreta capital editable sin redondear ni aceptar negativos", () => {
    expect(protectionAmount("1.234567891", "SOL")).toBe(1234567891n);
    expect(protectionAmount("1.234567891", "USDC")).toBeNull();
    expect(protectionAmount("-1", "SOL")).toBeNull(); expect(protectionAmount("0", "SOL")).toBeNull();
  });
});

describe("Take Profit por escalones de PnL del dueño", () => {
  const ladder = { stepPct: 30, level: 0, hitAt: null };
  const armed = { ...newProtection("100", "SOL"), takeProfit: ladder };
  it("cuenta escalones completos: +30% exacto es el primero y una pérdida no cuenta", () => {
    expect(takeProfitLevel(100n, 129n, 30)).toBe(0);
    expect(takeProfitLevel(100n, 130n, 30)).toBe(1);
    expect(takeProfitLevel(100n, 190n, 30)).toBe(3);
    expect(takeProfitLevel(100n, 80n, 30)).toBe(0);
    expect(takeProfitLevel(100n, 500n, 0)).toBe(0);
    expect(takeProfitLevel(1000000000000000000n, 1299999999999999999n, 30)).toBe(0);
  });
  it("cosecha tras dos revisiones seguidas en el escalón y nunca cierra la posición", () => {
    const first = observeProtection(armed, "130", 1000);
    expect(first.harvestLevel).toBeNull(); expect(first.exit).toBe(false); expect(first.state.takeProfit?.hitAt).toBe(1000);
    const second = observeProtection(first.state, "131", 121000);
    expect(second.harvestLevel).toBe(1); expect(second.exit).toBe(false); expect(second.state.status).toBe("watching");
    const rich = observeProtection(armed, "300", 1000).state;
    const still = observeProtection(rich, "300", 121000);
    expect(still.exit).toBe(false); expect(still.harvestLevel).toBe(6);
  });
  it("no repite un escalón ya cosechado y espera al siguiente", () => {
    const done = { ...armed, takeProfit: { ...ladder, level: 1 } };
    const back = observeProtection(observeProtection(done, "125", 1000).state, "135", 121000);
    expect(back.harvestLevel).toBeNull(); expect(back.state.takeProfit?.hitAt).toBeNull();
    const next = observeProtection(observeProtection(back.state, "160", 241000).state, "161", 361000);
    expect(next.harvestLevel).toBe(2);
  });
  it("una caída bajo el escalón o un hueco entre revisiones reinicia la confirmación", () => {
    const first = observeProtection(armed, "130", 1000).state;
    const fell = observeProtection(first, "129", 121000);
    expect(fell.harvestLevel).toBeNull(); expect(fell.state.takeProfit?.hitAt).toBeNull();
    expect(observeProtection(first, "130", 400000).harvestLevel).toBeNull();
  });
  it("las cosechas confirmadas cuentan para el PnL del escalón", () => {
    const paid = creditProtection(armed, "receipt", "20", 20n);
    const first = observeProtection(paid, "110", 1000).state;
    expect(observeProtection(first, "110", 121000).harvestLevel).toBe(1);
  });
  it("ignora las metas antiguas por precio: ni cierran ni cosechan", () => {
    const legacy = { ...newProtection("100", "SOL"), takeProfit: { target: 1.5, base: 1, pct: 50, hitAt: null } as never };
    expect(stepTakeProfit(legacy)).toBeNull();
    const first = observeProtection(legacy, "100", 1000, 99).state;
    const second = observeProtection(first, "100", 121000, 99);
    expect(second.exit).toBe(false); expect(second.harvestLevel).toBeNull();
  });
  it("el piso móvil sigue siendo el único cierre y gana sobre una cosecha pendiente", () => {
    const raised = observeProtection(armed, "160", 1000).state;
    const first = observeProtection(raised, "147", 121000).state;
    const out = observeProtection(first, "146", 241000);
    expect(out.exit).toBe(true); expect(out.state.exitReason).toBe("trailing-floor"); expect(out.harvestLevel).toBeNull();
  });
});
