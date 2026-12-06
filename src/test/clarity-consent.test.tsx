import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ path: "/wallet", choice: null as string | null, changed: () => {} }));
vi.mock("@tanstack/react-router", () => ({ useRouterState: () => mocks.path }));
vi.mock("@/lib/consent", () => ({ readChoice: () => mocks.choice, onConsentChange: (fn: () => void) => { mocks.changed = fn; return () => {}; } }));
vi.mock("@/lib/session-host", () => ({ useHostedSession: () => null }));
import { ClarityAnalytics } from "@/components/clarity-analytics";
beforeEach(() => { mocks.choice = null; mocks.path = "/wallet"; delete window.clarity; document.querySelectorAll("script[data-boveda-clarity]").forEach((s) => s.remove()); });
afterEach(cleanup);
describe("Clarity consent lifecycle", () => {
  it("does not load before explicit consent", () => { render(<ClarityAnalytics />); expect(document.querySelector("script[data-boveda-clarity]")).toBeNull(); });
  it("loads the owner's project exactly once after acceptance and stops on rejection", async () => {
    render(<ClarityAnalytics />); mocks.choice = "granted"; mocks.changed();
    await waitFor(() => expect(document.querySelector("script[data-boveda-clarity]")?.getAttribute("src")).toBe("https://www.clarity.ms/tag/zp2d9y7niz"));
    mocks.changed(); expect(document.querySelectorAll("script[data-boveda-clarity]")).toHaveLength(1);
    const calls = vi.fn(); window.clarity = calls; mocks.choice = "denied"; mocks.changed(); expect(calls).toHaveBeenCalledWith("stop");
    expect(calls).toHaveBeenCalledWith("consentv2", { analytics_Storage: "denied", ad_Storage: "denied" });
  });
  it("does not load on the operator panel even after consent", () => { mocks.choice = "granted"; mocks.path = "/admin"; render(<ClarityAnalytics />); expect(document.querySelector("script[data-boveda-clarity]")).toBeNull(); });
});