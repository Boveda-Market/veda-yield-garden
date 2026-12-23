import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { prepareGasRefill } from "@/lib/gas-refill.functions";

/** Live network quote of the operations reserve still missing (current price + treasury margin, no activation fee), shared by vault deposits and Doble o Nada; null when the account is already active. */
/** `play`: Doble o Nada entries only quote activation when the reserve is too low to play. */
/** `vault`: the vault being opened; `first` tells whether it would be the account's first vault ever. */
export function useActivationQuote(wallet: string | null | undefined, enabled = true, play = false, vault?: string) {
  const quoteFn = useServerFn(prepareGasRefill);
  return useQuery({ queryKey: ["activation-quote", wallet, play ? "play" : "vault", vault ?? ""], enabled: !!wallet && enabled, staleTime: 15_000, refetchInterval: 20_000, queryFn: async () => {
    const r = await quoteFn({ data: { wallet: wallet!, activation: true, quoteOnly: true, ...(play ? { play: true } : {}), ...(vault ? { vault } : {}) } });
    return r.success ? { charge: BigInt(r.chargeMicro), first: r.first === true } : null;
  } });
}
