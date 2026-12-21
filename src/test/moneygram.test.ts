import { describe, expect, it } from "vitest";
import { ed25519 } from "@noble/curves/ed25519.js";
import { moneygramAllowed, moneygramCashout, moneygramNotice, moneygramPayable, moneygramWidgetUrl, usdcUnits } from "@/lib/moneygram";
import { MONEYGRAM_WEBHOOK_KEYS, parseSignatureHeader, strkeyPublicKey, verifyMoneygramWebhook } from "@/lib/moneygram-webhook";
import { withdrawOrder } from "@/lib/withdraw-brands";

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
/** Stellar-style key text: version byte, 32 key bytes, two checksum bytes (unchecked by the decoder). */
function strkey(raw: Uint8Array) {
  let bits = "";
  for (const b of [0x30, ...raw, 0, 0]) bits += b.toString(2).padStart(8, "0");
  let out = "";
  for (let i = 0; i < bits.length; i += 5) out += BASE32[parseInt(bits.slice(i, i + 5).padEnd(5, "0"), 2)];
  return out;
}
const secret = ed25519.utils.randomSecretKey(), keys = { test: strkey(ed25519.getPublicKey(secret)) };
const body = '{"transaction":{"id":"12d6a8c1-9d7b-4dd1-9b4a-7b4169885fad","network":"SOL","kind":"withdrawal","status":"AVAILABLE"}}';
const NOW = 1_800_000_000_000, T = String(NOW / 1000 - 30);
const header = (t: string, host: string, raw: string) => `t=${t},s=${btoa(String.fromCharCode(...ed25519.sign(new TextEncoder().encode(`${t}.${host}.${raw}`), secret)))}`;

describe("MoneyGram cash", () => {
  it("takes the withdrawal fee out of the reviewed amount, never on top", () => {
    expect(moneygramCashout("100", false)).toEqual({ gross: 100_000_000n, fee: 1_750_000n, net: 98_250_000n });
    expect(moneygramCashout("25", false)).toEqual({ gross: 25_000_000n, fee: 625_000n, net: 24_375_000n });
  });
  it("starts cash pickups from $10 and up to the withdrawal limit", () => {
    expect(moneygramCashout("9.99", false)).toBeNull();
    expect(moneygramCashout("10", false)?.gross).toBe(10_000_000n);
    expect(moneygramCashout("5000.01", false)).toBeNull();
  });
  it("offers test mode to the operator only, and live mode to everyone", () => {
    expect(moneygramAllowed(true, false)).toBe(false);
    expect(moneygramAllowed(true, true)).toBe(true);
    expect(moneygramAllowed(false, false)).toBe(true);
    expect(withdrawOrder(false)).not.toContain("moneygram");
    expect(withdrawOrder(true).slice(0, 2)).toEqual(["bank", "moneygram"]);
  });
  it("frames only MoneyGram's own secure window and replaces the mode instead of adding a second one", () => {
    const url = moneygramWidgetUrl("https://playground.xramps.moneygram.com/widget.html?mode=off-ramp", "on-ramp");
    expect(url).toBe("https://playground.xramps.moneygram.com/widget.html?mode=on-ramp");
    expect(moneygramWidgetUrl("https://xramps.moneygram.com/widget.html?mode=off-ramp", "off-ramp")).toContain("mode=off-ramp");
    for (const bad of ["http://xramps.moneygram.com/widget.html", "https://xramps.moneygram.com.evil.app/widget.html", "https://evil.app/?x=xramps.moneygram.com", "https://moneygram.com@evil.app/widget.html", "javascript:alert(1)"]) expect(moneygramWidgetUrl(bad, "off-ramp")).toBeNull();
  });
  it("reads amounts exactly, without floating point", () => {
    expect(usdcUnits("98.25")).toBe(98_250_000n);
    expect(usdcUnits("0.1")).toBe(100_000n);
    expect(usdcUnits("38.0")).toBe(38_000_000n);
    expect(usdcUnits("1.0000001")).toBeNull();
    expect(usdcUnits("1e3")).toBeNull();
  });
  it("never lets an operation be paid once MoneyGram has the dollars or it ended", () => {
    for (const s of ["awaiting_funds", "pending_commit", "committed"]) expect(moneygramPayable(s)).toBe(true);
    for (const s of ["funds_received", "completed", "paid_out", "refunded", "failed", "quote_expired", "anything_new"]) expect(moneygramPayable(s)).toBe(false);
  });
  it("tells the person about cash only at the states that mean it", () => {
    expect(moneygramNotice("cash-out", "funds_received")).toBeNull();
    expect(moneygramNotice("cash-out", "completed")).toBe("cash_ready");
    expect(moneygramNotice("cash-out", "paid_out")).toBe("cash_collected");
    expect(moneygramNotice("cash-out", "refund_requested")).toBeNull();
    expect(moneygramNotice("cash-out", "refunded")).toBe("refunded");
    expect(moneygramNotice("cash-in", "funds_received")).toBe("cash_received");
    expect(moneygramNotice("cash-in", "completed")).toBe("dollars_arrived");
  });
});

describe("MoneyGram status notices", () => {
  it("decodes MoneyGram's published keys to 32-byte keys", () => {
    expect(strkeyPublicKey(MONEYGRAM_WEBHOOK_KEYS.sandbox)).toHaveLength(32);
    expect(strkeyPublicKey(MONEYGRAM_WEBHOOK_KEYS.production)).toHaveLength(32);
    expect(Array.from(strkeyPublicKey(keys.test))).toEqual(Array.from(ed25519.getPublicKey(secret)));
  });
  it("keeps the base64 padding when splitting the signature header", () => {
    expect(parseSignatureHeader("t=1787932754,s=abcd==")).toEqual({ t: "1787932754", s: "abcd==" });
    expect(parseSignatureHeader(null)).toBeNull();
    expect(parseSignatureHeader("s=abcd==")).toBeNull();
  });
  it("accepts a genuine notice for one of this app's addresses", () => {
    expect(verifyMoneygramWebhook(header(T, "bovedamarket.app", body), ["www.bovedamarket.app", "bovedamarket.app"], body, NOW, keys)).toBe("test");
  });
  it("rejects a changed body, another address, a missing signature and MoneyGram's real keys", () => {
    const good = header(T, "bovedamarket.app", body);
    expect(verifyMoneygramWebhook(good, ["bovedamarket.app"], body.replace("AVAILABLE", "RECEIVED"), NOW, keys)).toBeNull();
    expect(verifyMoneygramWebhook(header(T, "evil.app", body), ["bovedamarket.app"], body, NOW, keys)).toBeNull();
    expect(verifyMoneygramWebhook(null, ["bovedamarket.app"], body, NOW, keys)).toBeNull();
    expect(verifyMoneygramWebhook(good, ["bovedamarket.app"], body, NOW)).toBeNull();
  });
  it("accepts redeliveries for an hour and rejects older or future notices", () => {
    const at = (seconds: number) => String(NOW / 1000 + seconds);
    expect(verifyMoneygramWebhook(header(at(-3600), "bovedamarket.app", body), ["bovedamarket.app"], body, NOW, keys)).toBe("test");
    expect(verifyMoneygramWebhook(header(at(-4000), "bovedamarket.app", body), ["bovedamarket.app"], body, NOW, keys)).toBeNull();
    expect(verifyMoneygramWebhook(header(at(600), "bovedamarket.app", body), ["bovedamarket.app"], body, NOW, keys)).toBeNull();
  });
});
