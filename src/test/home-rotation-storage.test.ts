// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { engageHomeVariant, engageStoredHomeVariant, HERO_KEY, HOME_ROTATION_MS, selectHomeRotation } from "@/lib/hero-variants";

describe("homepage rotation browser storage", () => {
  beforeEach(() => localStorage.clear());

  it("persists one version across a reload inside the 30-minute window", () => {
    const first = selectHomeRotation(10_000, 0.25);
    const reloaded = selectHomeRotation(10_000 + HOME_ROTATION_MS - 1, 0.75);
    expect(reloaded).toEqual(first);
    expect(parseStored()).toEqual(first);
  });

  it("pins the main action without counting account access as a second engagement", () => {
    selectHomeRotation(10_000, 0);
    const engaged = engageHomeVariant("reserva-accesible", "rotation");
    expect(engaged.engaged).toBe(true);
    expect(engageStoredHomeVariant()).toEqual({ state: engaged, changed: false });
  });

  it("emits account engagement once when account access is the first interaction", () => {
    selectHomeRotation(10_000, 0);
    const first = engageStoredHomeVariant();
    expect(first?.changed).toBe(true);
    expect(first?.state.engaged).toBe(true);
    expect(engageStoredHomeVariant()).toEqual({ state: first?.state, changed: false });
  });

  it("does not invent an engagement on an unrelated account-entry path", () => {
    expect(engageStoredHomeVariant()).toBeNull();
    expect(localStorage.getItem(HERO_KEY)).toBeNull();
  });
});

function parseStored(): unknown {
  const raw = localStorage.getItem(HERO_KEY);
  return raw === null ? null : JSON.parse(raw);
}
