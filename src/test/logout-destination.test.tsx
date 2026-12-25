import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, cleanup } from "@testing-library/react";
import { IdleLogout, IDLE_LIMIT_MS, IDLE_WARN_MS } from "@/components/idle-logout";
import { LanguageProvider } from "@/lib/i18n";

describe("sign-out destination", () => {
  const replace = vi.fn();
  const location = window.location;
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    replace.mockClear();
    Object.defineProperty(window, "location", { configurable: true, value: { replace } });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    Object.defineProperty(window, "location", { configurable: true, value: location });
  });

  it.each([ ["es", "/acceso", "Cerrar sesión"], ["en", "/en/sign-in", "Sign out"] ] as const)(
    "manual sign-out in %s returns to access", async (lang, path, label) => {
      const logout = vi.fn(async () => {});
      render(<LanguageProvider forced={lang}><IdleLogout active onLogout={logout} /></LanguageProvider>);
      act(() => { vi.advanceTimersByTime(IDLE_LIMIT_MS - IDLE_WARN_MS); });
      await act(async () => { fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${label}$`) })); });
      expect(logout).toHaveBeenCalledTimes(1);
      expect(replace).toHaveBeenCalledWith(path);
    },
  );

  it.each([ ["es", "/acceso"], ["en", "/en/sign-in"] ] as const)(
    "inactivity in %s returns to access", async (lang, path) => {
      const logout = vi.fn(async () => {});
      render(<LanguageProvider forced={lang}><IdleLogout active onLogout={logout} /></LanguageProvider>);
      await act(async () => { vi.advanceTimersByTime(IDLE_LIMIT_MS); });
      expect(logout).toHaveBeenCalledTimes(1);
      expect(replace).toHaveBeenCalledWith(path);
    },
  );
});