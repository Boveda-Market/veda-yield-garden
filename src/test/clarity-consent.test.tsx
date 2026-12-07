import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ path: "/wallet", choice: null as string | null, regionalDefault: false, changed: () => {} }));
vi.mock("@tanstack/react-router", () => ({ useRouterState: () => mocks.path }));
vi.mock("@/lib/consent", () => ({ canTrack: async () => mocks.choice === null ? mocks.regionalDefault : mocks.choice === "granted", onConsentChange: (fn: () => void) => { mocks.changed = fn; return () => {}; } }));
vi.mock("@/lib/session-host", () => ({ useHostedSession: () => null }));
import { ClarityAnalytics } from "@/components/clarity-analytics";
beforeEach(() => { mocks.choice = null; mocks.regionalDefault = false; mocks.path = "/wallet"; delete window.clarity; document.querySelectorAll("script[data-boveda-clarity]").forEach((s) => s.remove()); });
afterEach(cleanup);
describe("Clarity consent lifecycle", () => {
  it("does not load before explicit consent in a consent-required region", async () => { render(<ClarityAnalytics />); await Promise.resolve(); expect(document.querySelector("script[data-boveda-clarity]")).toBeNull(); });
  it("loads by regional default without an explicit choice", async () => {
    mocks.regionalDefault = true; render(<ClarityAnalytics />);
    await waitFor(() => expect(document.querySelector("script[data-boveda-clarity]")).not.toBeNull());
    const script = document.querySelector("script[data-boveda-clarity]");
    script?.dispatchEvent(new Event("load"));
    await waitFor(() => expect(window.clarity?.q?.at(-1)).toEqual(["start"]));
  });
  it("loads the owner's project exactly once after acceptance and stops on rejection", async () => {
    render(<ClarityAnalytics />); mocks.choice = "granted"; mocks.changed();
    await waitFor(() => expect(document.querySelector("script[data-boveda-clarity]")?.getAttribute("src")).toBe("https://www.clarity.ms/tag/zp2d9y7niz"));
    mocks.changed(); expect(document.querySelectorAll("script[data-boveda-clarity]")).toHaveLength(1);
    const calls = vi.fn(); window.clarity = calls; mocks.choice = "denied"; mocks.changed(); await waitFor(() => expect(calls).toHaveBeenCalledWith("stop"));
    expect(calls).toHaveBeenCalledWith("consentv2", { analytics_Storage: "denied", ad_Storage: "denied" });
  });
  it("does not load on the operator panel even after consent", async () => { mocks.choice = "granted"; mocks.path = "/admin"; render(<ClarityAnalytics />); await Promise.resolve(); expect(document.querySelector("script[data-boveda-clarity]")).toBeNull(); });
});