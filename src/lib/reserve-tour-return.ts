/** Display-only, one-time return from the risk article. Never an account or deposit intent. */
export const RESERVE_TOUR_RETURN_KEY = "boveda:reserve-tour-return:v1";
const MAX_AGE = 30 * 60_000;
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function saveReserveTourReturn(path: string, step: number, store: Store = sessionStorage, now = Date.now()) {
  if (!["/wallet", "/portfolio"].includes(path) || step !== 1) return;
  try { store.setItem(RESERVE_TOUR_RETURN_KEY, JSON.stringify({ path, step, at: now })); } catch { /* optional display state */ }
}

export function takeReserveTourReturn(path: string, store: Store = sessionStorage, now = Date.now()): number | null {
  try {
    const raw = store.getItem(RESERVE_TOUR_RETURN_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("path" in value) || !("step" in value) || !("at" in value) ||
      !["/wallet", "/portfolio"].includes(String(value.path)) || value.step !== 1 || typeof value.at !== "number" ||
      !Number.isFinite(value.at) || value.at > now || now - value.at >= MAX_AGE) {
      store.removeItem(RESERVE_TOUR_RETURN_KEY); return null;
    }
    if (value.path !== path) return null;
    store.removeItem(RESERVE_TOUR_RETURN_KEY);
    return value.step;
  } catch { try { store.removeItem(RESERVE_TOUR_RETURN_KEY); } catch { /* storage blocked */ } return null; }
}