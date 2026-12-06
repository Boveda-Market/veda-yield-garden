import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearJourneyDraft, guideArea, journeySource, JOURNEY_ATTRIBUTION_KEY, JOURNEY_ATTRIBUTION_TTL, parseJourneyDraft, readJourneyDraft, rememberGuidance } from "@/lib/journey-attribution";
import { clarityAllowedPath } from "@/lib/clarity";
import { saveChoices } from "@/lib/consent";
import { filterUsers, type AdminUser } from "@/lib/admin-users";

beforeEach(() => { sessionStorage.clear(); localStorage.clear(); vi.restoreAllMocks(); });
describe("private guidance attribution", () => {
  it("keeps browser drafts for at most 30 minutes", () => {
    const raw = JSON.stringify({ source: "wallet", at: 100, eligible: true, completed: true });
    expect(parseJourneyDraft(raw, 100 + JOURNEY_ATTRIBUTION_TTL - 1)?.source).toBe("wallet");
    expect(parseJourneyDraft(raw, 100 + JOURNEY_ATTRIBUTION_TTL)).toBeNull();
  });
  it("does not accept future or malformed drafts", () => {
    expect(parseJourneyDraft(JSON.stringify({ source: "wallet", at: 101, eligible: true, completed: true }), 100)).toBeNull();
    expect(parseJourneyDraft('{"source":"unknown"}', 100)).toBeNull();
  });
  it("preserves the original source when the person completes a guide", async () => {
    saveChoices({ analytics: "granted" });
    await rememberGuidance("wallet"); await rememberGuidance("catalog", true, true);
    expect(readJourneyDraft()).toMatchObject({ source: "wallet", completed: true, eligible: true });
  });
  it("does not retain guidance after analytics is refused", async () => {
    saveChoices({ analytics: "denied" }); await rememberGuidance("wallet", true, true);
    expect(sessionStorage.getItem(JOURNEY_ATTRIBUTION_KEY)).toBeNull();
  });
  it("clears attribution when the account changes", async () => {
    saveChoices({ analytics: "granted" }); await rememberGuidance("wallet"); clearJourneyDraft();
    expect(readJourneyDraft()).toBeNull();
  });
  it("uses bounded source and area labels, never addresses or arbitrary text", () => {
    expect(journeySource("/wallet")).toBe("wallet"); expect(journeySource("/portfolio")).toBe("portfolio");
    expect(journeySource("/unknown")).toBe("other"); expect(guideArea("coin-receive")).toBe("funding");
  });
});
describe("Clarity privacy boundaries", () => {
  it.each(["/admin", "/cuenta", "/seguridad", "/acceso", "/en/sign-in", "/actividad"])("does not record %s", (path) => expect(clarityAllowedPath(path)).toBe(false));
  it("allows the public guided wallet journey", () => expect(clarityAllowedPath("/wallet")).toBe(true));
});
describe("operator guidance filters", () => {
  it("keeps unknown accounts separate from accounts without observed guidance", () => {
    const base: AdminUser = { id: "a", createdAt: null, email: null, name: null, wallet: null, lastSeen: null, screen: null, recharged: false, telegram: false, autopilot: false, affiliate: null };
    const people: AdminUser[] = [{ ...base, id: "guided", guidance: "sofia" }, { ...base, id: "observed", guidance: "unobserved" }, { ...base, id: "unknown", guidance: "unknown" }];
    expect(filterUsers(people, "sofia", "", 0).map((p) => p.id)).toEqual(["guided"]);
    expect(filterUsers(people, "unobserved", "", 0).map((p) => p.id)).toEqual(["observed"]);
  });
});