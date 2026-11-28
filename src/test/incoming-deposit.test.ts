import { describe, expect, it } from "vitest";
import { incomingAmount, incomingCredit, INCOMING_PAIR, isPyusdSource } from "@/lib/incoming-deposit";
import { needsOfficialFundingSource } from "@/lib/sofia-funding";
const wallet = "owner", mint = "native-usdc";
const balance = (amount: string, owner = wallet, asset = mint, decimals = 6) => ({ accountIndex: 1, owner, mint: asset, uiTokenAmount: { amount, decimals } });
describe("incoming dollars", () => {
  it("converts incoming PYUSD to available USDC through the fixed provider pair", () => {
    expect(INCOMING_PAIR).toEqual({ depositCoin: "pyusd", depositNetwork: "solana", settleCoin: "usdc", settleNetwork: "solana" });
    expect(isPyusdSource("venmo")).toBe(true); expect(isPyusdSource("paypal")).toBe(true); expect(isPyusdSource("coinbase")).toBe(false);
  });
  it("enforces the existing 5,000 amount cap in exact units", () => {
    expect(incomingAmount.safeParse("5000").success).toBe(true); expect(incomingAmount.safeParse("5000.000001").success).toBe(false); expect(incomingAmount.safeParse("0").success).toBe(false);
  });
  it("requires receipt of the expected amount at the exact wallet and mint", () => {
    expect(incomingCredit([balance("1000000")], [balance("25500000")], wallet, mint, "24.5")).toBe(24_500_000n);
    expect(incomingCredit([], [balance("24500000", "stranger")], wallet, mint, "24.5")).toBeNull();
    expect(incomingCredit([], [balance("24500000", wallet, "pyusd")], wallet, mint, "24.5")).toBeNull();
  });
  it("does not mistake insufficient credit, wrong decimals or existing holdings for received dollars", () => {
    expect(incomingCredit([balance("24500000")], [balance("24500000")], wallet, mint, "24.5")).toBeNull();
    expect(incomingCredit([], [balance("24499999")], wallet, mint, "24.5")).toBeNull();
    expect(incomingCredit([], [balance("24500000", wallet, mint, 9)], wallet, mint, "24.5")).toBeNull();
  });
  it("supports a freshly created recipient token account", () => {
    expect(incomingCredit([], [balance("24500000")], wallet, mint, "24.5")).toBe(24_500_000n);
  });
});
describe("Sofía exhausts guidance before official pages", () => {
  it("does not browse on the first question", () => { expect(needsOfficialFundingSource([{ role: "user", text: "No encuentro PYUSD en Venmo" }])).toBeNull(); });
  it("only browses for an unresolved external-app issue after diagnosis", () => {
    const first = { role: "user", text: "Quiero traer desde Venmo" };
    const firstAttempt = [first, { role: "assistant", text: "¿Qué aparece?" }, { role: "user", text: "Sigue sin aparecer" }];
    expect(needsOfficialFundingSource(firstAttempt)).toBeNull();
    expect(needsOfficialFundingSource([...firstAttempt, { role: "assistant", text: "Comprueba las opciones de envío externo" }, { role: "user", text: "Sigue sin aparecer" }])).toBe("venmo");
    expect(needsOfficialFundingSource([first, { role: "user", text: "Ya llegó" }])).toBeNull();
    expect(needsOfficialFundingSource([{ role: "user", text: "Hola" }, { role: "user", text: "Consulta mi web https://otro.example" }])).toBeNull();
  });
});
