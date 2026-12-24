import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";
import { SWAP_TOKENS } from "@/lib/wallet-actions";

// Narrow public-chain reads for building wallet transactions in the browser.
// The public RPC rejects browser origins, so these go through the private provider.
// No signing, sending or arbitrary RPC forwarding happens here.

const contextInput = z.object({ wallet: solanaAddressSchema, lookupTables: z.array(solanaAddressSchema).max(8) }).strict();
const ALT_TTL = 10 * 60_000;
const altCache = new Map<string, { at: number; addresses: string[] | null }>();
export type ChainContext = { blockhash: string; tables: { key: string; addresses: string[] }[] };

export const getTxContext = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => contextInput.parse(input))
  .handler(async ({ data, context }): Promise<{ success: true; data: ChainContext } | { success: false; error: string }> => {
    // Context is only prepared for a transaction paid by the caller's own wallet.
    try { const { assertReadableWallet } = await import("@/lib/trade-guard.server"); await assertReadableWallet(context.privyUserId, data.wallet); } catch { return { success: false, error: "Solo puedes preparar operaciones de tus propias billeteras." }; }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) return { success: false, error: "La conexión todavía no está configurada." };
    try {
      const { PublicKey } = await import("@solana/web3.js");
      const { heliusConnection } = await import("@/lib/helius.server");
      const connection = heliusConnection(key);
      const [{ blockhash }, tables] = await Promise.all([
        connection.getLatestBlockhash("confirmed"),
        Promise.all([...new Set(data.lookupTables)].map(async (a) => {
          const hit = altCache.get(a);
          if (hit && Date.now() - hit.at < ALT_TTL) return { key: a, addresses: hit.addresses };
          const r = await connection.getAddressLookupTable(new PublicKey(a));
          const addresses = r.value ? r.value.state.addresses.map((x) => x.toBase58()) : null;
          if (altCache.size > 2000) altCache.clear();
          altCache.set(a, { at: Date.now(), addresses });
          return { key: a, addresses };
        })),
      ]);
      return { success: true, data: { blockhash, tables: tables.flatMap((r) => r.addresses ? [{ key: r.key, addresses: r.addresses }] : []) } };
    } catch {
      return { success: false, error: "No se pudo preparar la operación. Inténtalo de nuevo; no se ha movido dinero." };
    }
  });

const SWAP_MINTS = SWAP_TOKENS.map((t) => t.mint);
const balanceInput = z.object({ wallet: solanaAddressSchema, mint: z.string().refine((m) => SWAP_MINTS.includes(m)) }).strict();

export const getWalletTokenBalances = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => z.object({ wallet: solanaAddressSchema }).strict().parse(input))
  .handler(async ({ data, context }): Promise<{ success: true; amounts: Record<string, string> } | { success: false; error: string }> => {
    try { const { assertReadableWallet } = await import("@/lib/trade-guard.server"); await assertReadableWallet(context.privyUserId, data.wallet); } catch { return { success: false, error: "No se pudo verificar tu billetera. Inténtalo de nuevo." }; }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) return { success: false, error: "La conexión todavía no está configurada." };
    try {
      const { readWalletTokenBalances } = await import("@/lib/wallet-token-balances.server");
      return { success: true, amounts: await readWalletTokenBalances(key, data.wallet, SWAP_MINTS) };
    } catch { return { success: false, error: "No se pudo leer el saldo." }; }
  });

export const getTokenBalance = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => balanceInput.parse(input))
  .handler(async ({ data, context }): Promise<{ success: true; amount: string } | { success: false; error: string }> => {
    try { const { assertReadableWallet } = await import("@/lib/trade-guard.server"); await assertReadableWallet(context.privyUserId, data.wallet); } catch (e) { return { success: false, error: e instanceof Error && e.message.startsWith("Solo puedes") ? e.message : "No se pudo verificar tu billetera. Inténtalo de nuevo." }; }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) return { success: false, error: "La conexión todavía no está configurada." };
    try {
      const { PublicKey } = await import("@solana/web3.js");
      const { heliusConnection } = await import("@/lib/helius.server");
      const conn = heliusConnection(key);
      const res = await conn.getParsedTokenAccountsByOwner(new PublicKey(data.wallet), { mint: new PublicKey(data.mint) }, "confirmed");
      // SOL lives natively on the wallet account, not in a token account; include it so SOL balances are real.
      let total = data.mint === "So11111111111111111111111111111111111111112" ? BigInt(await conn.getBalance(new PublicKey(data.wallet), "confirmed")) : 0n;
      for (const v of res.value) {
        const info = (v.account.data as { parsed?: { info?: { mint?: string; owner?: string; tokenAmount?: { amount?: string } } } }).parsed?.info;
        if (info?.mint === data.mint && info.owner === data.wallet && /^\d+$/.test(info.tokenAmount?.amount ?? "")) total += BigInt(info.tokenAmount!.amount!);
      }
      return { success: true, amount: total.toString() };
    } catch {
      return { success: false, error: "No se pudo leer el saldo." };
    }
  });
