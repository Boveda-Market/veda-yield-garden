import { Connection } from "@solana/web3.js";

const READ_METHODS = new Set(["getAccountInfo", "getMultipleAccounts", "getBalance", "getTokenAccountsByOwner", "getProgramAccounts", "getLatestBlockhash", "getBlockHeight", "isBlockhashValid", "getSignatureStatuses", "getTransaction", "getSignaturesForAddress", "getTokenAccountBalance", "getTokenSupply", "getMinimumBalanceForRentExemption", "getSlot", "getGenesisHash", "getFeeForMessage", "getRecentPrioritizationFees", "simulateTransaction"]);
const TRANSIENT_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const UNAVAILABLE = "La consulta de Solana no está disponible";
/** Marker for a provider request-limit failure: callers slow their polling instead of repeating reads that are refused anyway. */
export const RPC_BUSY = `${UNAVAILABLE} (límite de solicitudes)`;
/** web3.js wraps transport errors in new messages, so the marker is matched as text. */
export const isRpcBusy = (error: unknown) => String(error instanceof Error ? error.message : error).includes(RPC_BUSY);

/** Only allowlisted reads can retry. Never replay a broadcast, unknown method or mixed batch. */
function rpcRead(body: unknown): { retryable: boolean; method: string } {
  try {
    const parsed: unknown = typeof body === "string" ? JSON.parse(body) : null;
    const rows: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
    const methods = rows.map((row) => row && typeof row === "object" && "method" in row && typeof row.method === "string" ? row.method : "unknown");
    return { retryable: methods.length > 0 && methods.every((method) => READ_METHODS.has(method)), method: methods.length === 1 && READ_METHODS.has(methods[0] ?? "") ? methods[0]! : "other" };
  } catch { return { retryable: false, method: "other" }; }
}

/** Bounded transport recovery, with diagnostic categories only: no URLs, bodies or private error messages. */
export function heliusConnection(apiKey: string) {
  return new Connection(`https://mainnet.helius-rpc.com/?api-key=${encodeURIComponent(apiKey)}`, {
    commitment: "confirmed",
    disableRetryOnRateLimit: true,
    fetch: async (input, init) => {
      const { retryable, method } = rpcRead(init?.body);
      const started = Date.now();
      for (let attempt = 0; ; attempt++) {
        let response: Response | undefined;
        let category = "connection";
        try {
          response = await fetch(input, { ...init, signal: AbortSignal.timeout(Math.max(1, Math.min(8_000, 20_000 - (Date.now() - started)))) });
          if (response.ok) return response;
          category = response.status === 429 ? "rate_limit" : `http_${response.status}`;
        } catch (error) {
          category = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError") ? "timeout" : "connection";
        }
        const retry = retryable && attempt < 2 && Date.now() - started < 18_000 && (!response || TRANSIENT_STATUS.has(response.status));
        console.warn("[rpc-read]", { method, category, attempt: attempt + 1, retry });
        // Release the response before another fetch; never retain a stream across attempts.
        await response?.body?.cancel().catch(() => {});
        if (!retry) throw new Error(category === "rate_limit" ? RPC_BUSY : UNAVAILABLE);
        const after = response?.headers.get("retry-after");
        const seconds = after == null ? 0 : Number(after);
        const dateDelay = after == null || Number.isFinite(seconds) ? 0 : Date.parse(after) - Date.now();
        const requested = Number.isFinite(seconds) ? seconds * 1_000 : Number.isFinite(dateDelay) ? dateDelay : 0;
        await new Promise((resolve) => setTimeout(resolve, Math.min(2_000, Math.max(400 * (attempt + 1), requested))));
      }
    },
  });
}
