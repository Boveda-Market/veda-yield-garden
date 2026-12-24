import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PageLoadError } from "@/components/page-load-error";
import { createPageRetryGuard } from "@/lib/page-retry";

beforeEach(() => { vi.useFakeTimers(); sessionStorage.clear(); vi.setSystemTime(new Date("2026-12-24T16:30:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("bounded page recovery", () => {
  it("retries once without a tap, including StrictMode's effect replay", () => {
    const retry = vi.fn();
    render(<StrictMode><PageLoadError error={new Error("temporary render failure")} retry={retry} /></StrictMode>);
    expect(screen.getByRole("status")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Intentar de nuevo" })).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(600); });
    expect(retry).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(60_000); });
    expect(retry).toHaveBeenCalledTimes(1);
  });
  it("does not loop when the same page fails again; manual retry remains available", () => {
    vi.advanceTimersByTime(120_000);
    const retry = vi.fn();
    const first = render(<PageLoadError error={new Error("first")} retry={retry} />);
    act(() => { vi.advanceTimersByTime(600); });
    first.unmount();
    render(<PageLoadError error={new Error("second")} retry={retry} />);
    act(() => { vi.advanceTimersByTime(600); });
    expect(retry).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Intentar de nuevo" }));
    expect(retry).toHaveBeenCalledTimes(2);
  });
  it("does not add another retry to the existing stale-module reload", () => {
    const retry = vi.fn();
    render(<PageLoadError error={new Error("Failed to fetch dynamically imported module")} retry={retry} />);
    act(() => { vi.advanceTimersByTime(600); });
    expect(retry).not.toHaveBeenCalled();
  });
  it("cancels a pending retry when the error screen unmounts", () => {
    const retry = vi.fn();
    const view = render(<PageLoadError error={new Error("temporary")} retry={retry} />);
    view.unmount();
    act(() => { vi.advanceTimersByTime(600); });
    expect(retry).not.toHaveBeenCalled();
  });
  it("keeps the retry limit across boundary instances and permits a later attempt", () => {
    const first = createPageRetryGuard();
    expect(first("/wallet", 100_000, sessionStorage)).toBe(true);
    expect(createPageRetryGuard()("/wallet", 101_000, sessionStorage)).toBe(false);
    expect(first("/wallet", 160_000, sessionStorage)).toBe(true);
  });
  it("still prevents a loop when browser storage is blocked", () => {
    const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    const guard = createPageRetryGuard();
    expect(guard("/wallet", 100_000, blocked)).toBe(true);
    expect(guard("/wallet", 101_000, blocked)).toBe(false);
  });
  it("keeps separate page limits when navigating away and returning", () => {
    const guard = createPageRetryGuard();
    expect(guard("/wallet", 100_000, sessionStorage)).toBe(true);
    expect(guard("/portfolio", 101_000, sessionStorage)).toBe(true);
    expect(guard("/wallet", 102_000, sessionStorage)).toBe(false);
    expect(createPageRetryGuard()("/wallet", 102_000, sessionStorage)).toBe(false);
  });
});