import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { withdrawalInput } from "@/lib/withdrawal";

const rebalanceInput = withdrawalInput.extend({ prepare: z.boolean().optional() }).strict();

/** One-signature 50/50 rebalance of an out-of-range range-vault position (simulated, owner-verified). */
export const prepareRealRebalance = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => rebalanceInput.parse(input))
  .handler(async ({ data, context }) => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) throw new Error("La conexión de la red no está configurada.");
    const { heliusConnection } = await import("@/lib/solana-read.server");
    const { simulateDlmmRebalance } = await import("@/lib/dlmm.server");
    const { prepare, ...input } = data;
    return simulateDlmmRebalance(heliusConnection(key), input, { prepare: prepare === true });
  });

/** Out-of-range start times the background job recorded for these positions (public chain positions only). */
const solAddr = z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
export const rangeAlertTimes = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => z.object({ wallet: solAddr, positions: z.array(solAddr).max(20) }).strict().parse(input))
  .handler(async ({ data, context }): Promise<Record<string, string>> => {
    if (!data.positions.length) return {};
    // Only the signed-in owner of this wallet may read its positions' alert times.
    try { const { assertReadableWallet } = await import("@/lib/trade-guard.server"); await assertReadableWallet(context.privyUserId, data.wallet); } catch { return {}; }
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { rangeKey } = await import("@/lib/dlmm");
      const db = supabaseAdmin as unknown as { from: (t: string) => any };
      // Alert times are returned only for positions the chain says this wallet owns.
      const key = process.env["HELIUS_API_KEY"];
      if (!key) return {};
      const { heliusConnection } = await import("@/lib/solana-read.server");
      const { positionsOwnedBy } = await import("@/lib/range-owner.server");
      const { PublicKey } = await import("@solana/web3.js");
      const requested = [...new Set(data.positions)];
      const owned = positionsOwnedBy(data.wallet, requested, await heliusConnection(key).getMultipleAccountsInfo(requested.map((p) => new PublicKey(p))));
      if (!owned.length) return {};
      const { data: rows } = await db.from("system_service_status").select("service, first_down_at").in("service", owned.map(rangeKey));
      return Object.fromEntries(((rows ?? []) as { service: string; first_down_at: string | null }[]).filter((r) => r.first_down_at).map((r) => [r.service.slice(6), r.first_down_at!]));
    } catch { return {}; }
  });
