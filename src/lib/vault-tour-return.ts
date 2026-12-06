/** One-time visual return from the APR article; never a deposit or authorization. */
export const VAULT_TOUR_RETURN_KEY = "boveda:vault-tour-return:v1";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export function saveVaultTourReturn(path: string, store: Store = sessionStorage, now = Date.now()) {
  if (path !== "/app") return;
  try { store.setItem(VAULT_TOUR_RETURN_KEY, JSON.stringify({ path, vault: "btc", step: 0, at: now })); } catch { /* optional display state */ }
}
export function takeVaultTourReturn(path: string, store: Store = sessionStorage, now = Date.now()): boolean {
  try {
    const raw = store.getItem(VAULT_TOUR_RETURN_KEY);
    if (!raw) return false;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("path" in value) || value.path !== "/app" ||
      !("vault" in value) || value.vault !== "btc" || !("step" in value) || value.step !== 0 ||
      !("at" in value) || typeof value.at !== "number" || !Number.isFinite(value.at) ||
      value.at > now || now - value.at >= 30 * 60_000) {
      store.removeItem(VAULT_TOUR_RETURN_KEY); return false;
    }
    if (path !== value.path) return false;
    store.removeItem(VAULT_TOUR_RETURN_KEY);
    return true;
  } catch { try { store.removeItem(VAULT_TOUR_RETURN_KEY); } catch { /* storage blocked */ } return false; }
}