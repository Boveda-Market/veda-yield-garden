import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { customPauseKey, isCustomAutopilotWallet, type CustomPosition } from "@/lib/custom-positions";

const address = z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
const walletInput = z.object({ wallet: address }).strict();
const pauseInput = z.object({ wallet: address, position: address, paused: z.boolean() }).strict();

/** Allowlisted wallet + the caller's own protected wallet at Privy; anyone else gets the same refusal. */
async function ownCustomWallet(privyUserId: string, wallet: string) {
  const secret = process.env["PRIVY_APP_SECRET"], key = process.env["HELIUS_API_KEY"];
  if (!isCustomAutopilotWallet(wallet) || !secret || !key) throw new Error("No disponible para esta billetera.");
  const { embeddedWalletId } = await import("@/lib/autopilot.server");
  const walletId = await embeddedWalletId(privyUserId, wallet, secret);
  if (!walletId) throw new Error("No disponible para esta billetera.");
  const { heliusConnection } = await import("@/lib/solana-read.server");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return { walletId, secret, connection: heliusConnection(key), db: supabaseAdmin as unknown as { from: (t: string) => any } };
}

async function listWithPauses(ctx: Awaited<ReturnType<typeof ownCustomWallet>>, wallet: string): Promise<CustomPosition[]> {
  const { PublicKey } = await import("@solana/web3.js");
  const { readCustomPositions } = await import("@/lib/custom-positions.server");
  const list = await readCustomPositions(ctx.connection, new PublicKey(wallet), { labels: true });
  if (!list.length) return list;
  const { data, error } = await ctx.db.from("system_service_status").select("service").in("service", list.map((p) => customPauseKey(p.position)));
  if (error) throw new Error("No se pudo leer el estado de tus posiciones.");
  const paused = new Set<string>(((data ?? []) as { service: string }[]).map((r) => r.service));
  let proReady = false;
  if (list.some(p => p.program === "dlmm-pro") && ctx.walletId) {
    const { readProPermission } = await import("./autopilot.server");
    const { autopilotGlobalOn } = await import("./autopilot-policy.server");
    const { data: enrollment, error: enrollmentError } = await ctx.db.from("autopilot_enrollments").select("enabled").eq("wallet", wallet).maybeSingle();
    proReady = !enrollmentError && enrollment?.enabled === true && await autopilotGlobalOn() && await readProPermission(ctx.walletId, wallet, ctx.secret);
  }
  return list.map((p) => ({ ...p, paused: paused.has(customPauseKey(p.position)), ...(p.program === "dlmm-pro" && !p.blocked && !proReady ? { blocked: "permission" as const } : {}) }));
}

/** Positions the owner's test wallet opened by itself on Meteora, with their Autopilot state. */
export const customPositions = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => walletInput.parse(input))
  .handler(async ({ data, context }): Promise<CustomPosition[]> => {
    const ctx = await ownCustomWallet(context.privyUserId, data.wallet);
    try { return await listWithPauses(ctx, data.wallet); }
    catch { throw new Error("No se pudieron leer tus posiciones. Inténtalo de nuevo."); }
  });

/** Pause or resume Autopilot for one self-opened position; it never moves funds. */
export const setCustomPositionPause = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => pauseInput.parse(input))
  .handler(async ({ data, context }): Promise<CustomPosition[]> => {
    const ctx = await ownCustomWallet(context.privyUserId, data.wallet);
    const list = await listWithPauses(ctx, data.wallet).catch(() => null);
    // Only a position found on-chain under this wallet can be switched.
    if (!list?.some((p) => p.position === data.position)) throw new Error("No se encontró esa posición en tu billetera.");
    const key = customPauseKey(data.position);
    const result = data.paused
      ? await ctx.db.from("system_service_status").upsert({ service: key, first_down_at: null, operator_alerted: true, public_alerted: false, updated_at: new Date().toISOString() }, { onConflict: "service" })
      : await ctx.db.from("system_service_status").delete().eq("service", key);
    if (result.error) throw new Error("No se pudo guardar el cambio. Inténtalo de nuevo.");
    return list.map((p) => (p.position === data.position ? { ...p, paused: data.paused } : p));
  });

/** Read-only preflight for a Pro authorization upgrade; no signer is changed by the server. */
export const prepareCustomProPermission = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => walletInput.parse(input))
  .handler(async ({ data, context }) => {
    const ctx = await ownCustomWallet(context.privyUserId, data.wallet);
    const { proGrantPlan } = await import("./custom-pro.server");
    return proGrantPlan(ctx.walletId, data.wallet, ctx.secret);
  });
