export const COINBASE_RETURN_KEY = "boveda:coinbase-return";
const COINBASE_RETURN_MAX_MS = 30 * 60_000;

/** Leave and return in one browsing context; never create a second Bóveda tab. */
export function navigateToCoinbase(url: string) {
  try { sessionStorage.setItem(COINBASE_RETURN_KEY, String(Date.now())); } catch { /* storage unavailable */ }
  // Back from Coinbase can restore this page frozen as it was left (button still waiting, card half open).
  // Replace the restored page, never reload the Vaults card we left behind.
  window.addEventListener("pageshow", (e) => { if (e.persisted) window.location.replace("/wallet"); }, { once: true });
  window.location.assign(url);
}

/** True once on the first page load back from Coinbase (referrer or recent same-tab handoff). */
function hasCoinbaseReturn(referrer: string, now: number): boolean {
  let marked = false;
  try {
    const raw = sessionStorage.getItem(COINBASE_RETURN_KEY);
    if (raw) {
      const at = Number(raw);
      if (Number.isFinite(at) && now - at >= 0 && now - at <= COINBASE_RETURN_MAX_MS) marked = true;
    }
  } catch { /* storage unavailable */ }
  if (marked) return true;
  if (!referrer) return false;
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    return host === "coinbase.com" || host.endsWith(".coinbase.com");
  } catch {
    return false;
  }
}

/** Before mounting any cards, normalize a full-page return to Billetera. Keep the marker for its Back guard. */
export function redirectCoinbaseReturn(location: Pick<Location, "pathname" | "replace"> = window.location, referrer = document.referrer, now = Date.now()): boolean {
  if (location.pathname === "/wallet" || !hasCoinbaseReturn(referrer, now)) return false;
  location.replace("/wallet");
  return true;
}

export function consumeCoinbaseReturn(referrer = typeof document === "undefined" ? "" : document.referrer, now = Date.now()): boolean {
  const returned = hasCoinbaseReturn(referrer, now);
  try { sessionStorage.removeItem(COINBASE_RETURN_KEY); } catch { /* storage unavailable */ }
  return returned;
}