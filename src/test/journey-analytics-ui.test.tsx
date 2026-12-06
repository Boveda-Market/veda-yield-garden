import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ account: vi.fn(), summary: vi.fn(), session: { authenticated: true, userId: "did:privy:new-account", walletAddress: null, getAccessToken: async () => "verified-token" } }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/journey-analytics.functions", () => ({ recordJourneyObservation: mocks.account, getJourneyAnalytics: mocks.summary }));
vi.mock("@/lib/session-host", () => ({ useHostedSession: () => mocks.session }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => mocks.session }));
import { JourneyAttributionHost } from "@/components/journey-attribution-host";
import { JourneyAnalyticsAdmin } from "@/components/journey-analytics-admin";
import { JOURNEY_ATTRIBUTION_KEY } from "@/lib/journey-attribution";
import { saveChoices } from "@/lib/consent";

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); saveChoices({ analytics: "granted" }); mocks.account.mockResolvedValue({ ok: true }); mocks.summary.mockResolvedValue({ success: true, rows: [{ cohort: "sofia", accounts: 4, completed: 3, deposit_cards: 2, verified_deposits: 1 }] }); });
afterEach(cleanup);
describe("account attribution readback", () => {
  it("records a guided account after verified access and consumes only the analytics draft", async () => {
    sessionStorage.setItem(JOURNEY_ATTRIBUTION_KEY, JSON.stringify({ source: "wallet", at: Date.now(), completed: true, eligible: true }));
    render(<JourneyAttributionHost />);
    await waitFor(() => expect(mocks.account).toHaveBeenCalledWith({ data: { token: "verified-token", moment: "account", source: "wallet", guided: true, completed: true } }));
    await waitFor(() => expect(sessionStorage.getItem(JOURNEY_ATTRIBUTION_KEY)).toBeNull());
  });
  it("does not write private attribution after refusal", async () => {
    saveChoices({ analytics: "denied" }); render(<JourneyAttributionHost />);
    await waitFor(() => expect(mocks.account).not.toHaveBeenCalled());
  });
  it("reads the operator comparison and refreshes it", async () => {
    render(<JourneyAnalyticsAdmin />);
    await screen.findByText("25.0%");
    expect(mocks.summary).toHaveBeenCalledWith({ data: { token: "verified-token" } });
    fireEvent.click(screen.getByRole("button", { name: "Actualizar medición de Sofía" }));
    await waitFor(() => expect(mocks.summary).toHaveBeenCalledTimes(2));
  });
});