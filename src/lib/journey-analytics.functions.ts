import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { payoutAdminRequest } from "./affiliate";
import { PILOT_VAULTS } from "./pilot-deposit";
import { solanaAddressSchema, CHAIN_POOLS } from "./solana-data";

export const journeyObservationInput = z.object({
  token: z.string().min(20).max(12000),
  moment: z.enum(["account", "guide", "card", "deposit"]),
  source: z.enum(["wallet", "portfolio", "catalog", "other"]),
  guided: z.boolean(), completed: z.boolean(),
  wallet: solanaAddressSchema.optional(),
  signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,88}$/).optional(),
  vaultId: z.enum(PILOT_VAULTS).optional(),
}).strict();

/** Account attribution is private, best-effort and never authorizes money. */
export const recordJourneyObservation = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => journeyObservationInput.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean; guided?: boolean }> => {
    try {
      const { verifiedPrivyId } = await import("./account-profile.server");
      const id = await verifiedPrivyId(data.token);
      const { OPERATOR_PRIVY_IDS } = await import("./operators");
      if (OPERATOR_PRIVY_IDS.includes(id)) return { ok: true };
      const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
      const existing = await db.from("journey_attributions").select("guide_used_at, deposit_verified_at").eq("privy_user_id", id).maybeSingle();
      if (existing.error) return { ok: false };
      if (data.moment === "guide" && existing.data?.deposit_verified_at) return { ok: true };
      const guided = !!existing.data?.guide_used_at || data.guided;
      if (data.moment === "deposit") {
        if (!data.wallet || !data.signature || !data.vaultId) return { ok: false };
        const { assertReadableWallet } = await import("./trade-guard.server");
        await assertReadableWallet(id, data.wallet);
        const key = process.env["HELIUS_API_KEY"];
        if (!key) return { ok: false };
        const { heliusConnection, MAX_TX_VERSION } = await import("./solana-read.server");
        const tx = await heliusConnection(key).getParsedTransaction(data.signature, { commitment: "confirmed", maxSupportedTransactionVersion: MAX_TX_VERSION });
        if (!tx?.meta || tx.meta.err || !tx.blockTime || Math.abs(Date.now() / 1000 - tx.blockTime) > 1800) return { ok: false };
        const pool = CHAIN_POOLS.find((p) => p.id === data.vaultId);
        const { decodeMeteoraRecords } = await import("./meteora-history.server");
        if (!pool || !decodeMeteoraRecords(tx, data.wallet, data.signature).some((r) => r.kind === "deposit" && r.pool === pool.pool && (BigInt(r.usdcRaw) > 0n || BigInt(r.tokenRaw) > 0n))) return { ok: false };
      }
      const { error } = await db.rpc("record_journey_observation", { p_user: id, p_moment: data.moment, p_source: data.source, p_guided: data.guided, p_completed: data.completed });
      return { ok: !error, guided };
    } catch { return { ok: false }; }
  });

export const getJourneyAnalytics = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => payoutAdminRequest.parse(d))
  .handler(async ({ data }) => {
    try {
      const { payoutAdmin } = await import("./affiliate.functions");
      const { db } = await payoutAdmin(data.token);
      const { data: rows, error } = await db.rpc("journey_analytics_summary");
      if (error) throw error;
      return { success: true as const, rows: rows ?? [] };
    } catch { return { success: false as const, error: "No se pudo cargar la medición de Sofía." }; }
  });