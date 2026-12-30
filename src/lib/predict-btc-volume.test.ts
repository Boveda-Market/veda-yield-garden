import { describe, expect, it } from "vitest";
import { btcVolume, type BtcHourCandle } from "./predict-btc-volume";

const HOUR = 3600;
// A whole hour boundary, so every generated candle below is a completed hour.
const now = 1_800_000_000;
const hours = (count: number, volume: number, offset = 0): BtcHourCandle[] =>
  Array.from({ length: count }, (_, i) => ({ t: now - (offset + count - i) * HOUR, volume }));
// The recent window is the last 24 completed hours; the previous one is the 24 hours before it.
const both = (previous: number, recent: number) => [...hours(24, recent), ...hours(24, previous, 24)];

describe("volumen de 24 horas de Bitcoin para analisis", () => {
  it("compara las ultimas 24 horas con las 24 anteriores", () => {
    const v = btcVolume(both(5, 10), now * 1000);
    expect(v).not.toBeNull();
    expect(v?.volume24hBtc).toBe(240);
    expect(v?.volumePrev24hBtc).toBe(120);
    expect(v?.volume24hChangePct).toBeCloseTo(100, 6);
    expect(v?.windowEndAt).toBe(now);
    expect(v?.classifier).toBe("btc-volume-v1");
  });

  it("ignores duplicated, unordered and in-progress hours", () => {
    const rows = [...both(5, 10), { t: now, volume: 99 }, ...both(5, 10).reverse()];
    const v = btcVolume(rows, now * 1000);
    expect(v?.volume24hBtc).toBe(240);
    expect(v?.volumePrev24hBtc).toBe(120);
  });

  it("returns nothing when a hour is missing inside the 48-hour window", () => {
    const rows = both(5, 10).filter((r) => r.t !== now - 12 * HOUR);
    expect(btcVolume(rows, now * 1000)).toBeNull();
  });

  it("returns nothing with fewer than 48 completed hours", () => {
    expect(btcVolume(hours(47, 10), now * 1000)).toBeNull();
  });

  it("returns nothing when the previous 24 hours add up to zero", () => {
    expect(btcVolume(both(0, 10), now * 1000)).toBeNull();
  });

  it("returns nothing when the feed is stale", () => {
    const stale = both(5, 10).map((r) => ({ ...r, t: r.t - 3 * HOUR }));
    expect(btcVolume(stale, now * 1000)).toBeNull();
  });

  it("keeps the reference when malformed rows arrive next to good ones", () => {
    const rows = [...both(5, 10), { t: now - 49 * HOUR + 30, volume: 1 }, { t: now - 50 * HOUR, volume: Number.NaN }];
    const v = btcVolume(rows, now * 1000);
    expect(v?.volume24hBtc).toBe(240);
  });
});
