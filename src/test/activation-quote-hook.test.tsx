import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const quote = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/gas-refill.functions", () => ({ prepareGasRefill: quote }));
import { useActivationQuote } from "@/hooks/use-activation-quote";

const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
beforeEach(() => { quote.mockReset(); });

describe("operations reserve quote", () => {
  it("treats a wallet that already holds the reserve as a ready $0 quote, not a failure", async () => {
    quote.mockResolvedValue({ success: false, error: "Tu reserva para operaciones ya está bien.", ready: true });
    const { result } = renderHook(() => useActivationQuote("wallet", true, false, "btc"), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual({ charge: 0n, first: false }));
    expect(result.current.isError).toBe(false);
    expect(quote).toHaveBeenCalledTimes(1);
  });
  it("retries a failed quote on its own and recovers without a manual tap", async () => {
    quote.mockResolvedValueOnce({ success: false, error: "No se pudo preparar la recarga." }).mockResolvedValue({ success: true, chargeMicro: "3814174", first: true });
    const { result } = renderHook(() => useActivationQuote("wallet", true, false, "btc"), { wrapper });
    await waitFor(() => expect(result.current.failureCount).toBe(1));
    expect(result.current.isPending).toBe(true);
    await waitFor(() => expect(result.current.data).toEqual({ charge: 3_814_174n, first: true }), { timeout: 4_000 });
    expect(quote).toHaveBeenCalledTimes(2);
  });
  it("keeps Doble o Nada unchanged: no activation quote when the reserve is enough", async () => {
    quote.mockResolvedValue({ success: false, error: "Tu reserva para operaciones ya está bien.", ready: true });
    const { result } = renderHook(() => useActivationQuote("wallet", true, true), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeNull();
  });
});
