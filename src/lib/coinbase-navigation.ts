export const COINBASE_RETURN_KEY = "boveda:coinbase-return";
const COINBASE_RETURN_MAX_MS = 30 * 60_000;

/** Leave and return in one browsing context; never create a second Bóveda tab. */
export function navigateToCoinbase(url: string) {
  try { sessionStorage.setItem(COINBASE_RETURN_KEY, String(Date.now())); } catch { /* storage unavailable */ }
  // Back from Coinbase can restore this page frozen as it was left (button still waiting, card half open).
  // Reload once so the return always goes through the normal recovery on Billetera.
  window.addEventListener("pageshow", (e) => { if (e.persisted) window.location.reload(); }, { once: true });
  window.location.assign(url);
}

/** True once on the first page load back from Coinbase (referrer or recent same-tab handoff). */
export function consumeCoinbaseReturn(referrer = typeof document === "undefined" ? "" : document.referrer, now = Date.now()): boolean {
  let marked = false;
  try {
    const raw = sessionStorage.getItem(COINBASE_RETURN_KEY);
    if (raw) {
      sessionStorage.removeItem(COINBASE_RETURN_KEY);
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