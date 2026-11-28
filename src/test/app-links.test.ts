import { describe, expect, it } from "vitest";
import { receiveAppLink, sendAppLink, USDC_MINT } from "@/lib/app-links";

describe("direct app links", () => {
  it("opens PayPal right on PYUSD for sending and receiving", () => {
    expect(sendAppLink("paypal", "X")?.href).toBe("https://www.paypal.com/myaccount/crypto/PYUSD");
    expect(receiveAppLink("paypal")?.href).toBe("https://www.paypal.com/myaccount/crypto/PYUSD");
  });
  it("Venmo uses its app scheme only on phones", () => {
    expect(sendAppLink("venmo", "X")).toMatchObject({ href: "venmo://", mobileOnly: true });
  });
  it("external wallets get the address and USDC prefilled", () => {
    expect(sendAppLink("billetera", "Abc")?.href).toBe(`solana:Abc?spl-token=${USDC_MINT}`);
    expect(receiveAppLink("billetera")).toBeNull();
  });
  it("services without a published route get no button", () => {
    for (const s of ["kraken", "bitso", "binance"] as const) expect(sendAppLink(s, "X")).toBeNull();
  });
});
