import { beforeEach, describe, expect, it } from "vitest";
import { RESERVE_TOUR_RETURN_KEY, saveReserveTourReturn, takeReserveTourReturn } from "@/lib/reserve-tour-return";

beforeEach(() => sessionStorage.clear());
describe("first-reserve risk article return", () => {
  it("restores step two once on the originating wallet screen", () => {
    saveReserveTourReturn("/wallet", 1, sessionStorage, 1000);
    expect(takeReserveTourReturn("/wallet", sessionStorage, 1001)).toBe(1);
    expect(takeReserveTourReturn("/wallet", sessionStorage, 1002)).toBeNull();
  });
  it("preserves the portfolio origin instead of restoring a different screen", () => {
    saveReserveTourReturn("/portfolio", 1, sessionStorage, 1000);
    expect(takeReserveTourReturn("/wallet", sessionStorage, 1001)).toBeNull();
    expect(takeReserveTourReturn("/portfolio", sessionStorage, 1002)).toBe(1);
  });
  it("discards an expired return", () => {
    saveReserveTourReturn("/wallet", 1, sessionStorage, 1000);
    expect(takeReserveTourReturn("/wallet", sessionStorage, 1000 + 30 * 60_000)).toBeNull();
    expect(sessionStorage.getItem(RESERVE_TOUR_RETURN_KEY)).toBeNull();
  });
  it("rejects invalid steps and malformed data", () => {
    saveReserveTourReturn("/wallet", 99);
    expect(takeReserveTourReturn("/wallet")).toBeNull();
    sessionStorage.setItem(RESERVE_TOUR_RETURN_KEY, "invalid");
    expect(takeReserveTourReturn("/wallet")).toBeNull();
  });
});