import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { prepareGasRefill } from "@/lib/gas-refill.functions";

/** Quote reads only: automatic retries are safe because nothing is signed or charged. */
export const QUOTE_RETRIES = 3;
export const quoteRetryDelay = (attempt: number) => Math.min(1_000 * 2 ** attempt, 8_000);

/** Live network quote of the operations reserve still missing (current price + treasury margin, no activation fee), shared by vault deposits and Doble o Nada; for Doble o Nada, null when the account is already active. */
/** `play`: Doble o Nada entries only quote activation when the reserve is too low to play. */
/** `vault`: the vault being opened; `first` tells whether it would be the account's first vault ever. */
export function useActivationQuote(wallet: string | null | undefined, enabled = true, play = false, vault?: string) {
  const quoteFn = useServerFn(prepareGasRefill);
  return useQuery({ queryKey: ["activation-quote", wallet, play ? "play" : "vault", vault ?? ""], enabled: !!wallet && enabled, staleTime: 15_000, refetchInterval: 20_000, retry: play ? false : QUOTE_RETRIES, retryDelay: quoteRetryDelay, queryFn: async () => {
    const r = await quoteFn({ data: { wallet: wallet!, activation: true, quoteOnly: true, ...(play ? { play: true } : {}), ...(vault ? { vault } : {}) } });
    if (r.success) return { charge: BigInt(r.chargeMicro), first: r.first === true };
    if (play) return null;
    // Reserve already in the wallet: a ready quote of zero, never a failed one (it used to lock «Autorizar depósito»).
    if (r.ready) return { charge: 0n, first: false };
    // A real failure is retried on its own before any manual «Reintentar» is offered.
    throw new Error(r.error);
  } });
}
