const RETRY_WINDOW_MS = 60_000;
const RETRY_KEY = "boveda:page-load-retry";
type RetryStorage = Pick<Storage, "getItem" | "setItem">;

/** A remounted error boundary must not start another retry loop, even without storage. */
export function createPageRetryGuard() {
  const attempts = new Map<string, number>();
  return (path: string, now: number, storage?: RetryStorage): boolean => {
    for (const [page, at] of attempts) if (now - at >= RETRY_WINDOW_MS) attempts.delete(page);
    const key = `${RETRY_KEY}:${path}`;
    try {
      const raw = storage?.getItem(key);
      const saved = raw ? Number(raw) : NaN;
      if (Number.isFinite(saved) && now - saved < RETRY_WINDOW_MS) {
        attempts.set(path, saved);
      }
    } catch { /* The in-memory guard still prevents repeated retries. */ }
    const last = attempts.get(path);
    if (last !== undefined && now - last < RETRY_WINDOW_MS) return false;
    attempts.set(path, now);
    try { storage?.setItem(key, String(now)); } catch { /* No storage required. */ }
    return true;
  };
}

export const claimPageRetry = createPageRetryGuard();