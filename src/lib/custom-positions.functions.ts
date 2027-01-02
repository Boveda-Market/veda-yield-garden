import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { replacementSchema } from "./custom-replacement";
import { customCompoundKey, customPauseKey, isCustomAutopilotWallet, type CustomFeeMode, type CustomPosition } from "@/lib/custom-positions";

const address = z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
const walletInput = z.object({ wallet: address }).strict();
const protectionInput = z.object({ wallet: address, position: address, enabled: z.boolean(), initialAmount: z.string().max(24).optional() }).strict();
const takeProfitInput = z.object({ wallet: address, position: address, stepPct: z.number().int().min(5).max(1000).optional() }).strict();
const pauseInput = z.object({ wallet: address, position: address, paused: z.boolean() }).strict();
const feeModeInput = z.object({ wallet: address, position: address, feeMode: z.enum(["harvest", "compound"]) }).strict();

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

  const keys = list.flatMap((p) => [customPauseKey(p.position), customCompoundKey(p.position)]);
  const { data, error } = keys.length ? await ctx.db.from("system_service_status").select("service").in("service", keys) : { data: [], error: null };
  if (error) throw new Error("No se pudo leer el estado de tus posiciones.");
  const flags = new Set<string>(((data ?? []) as { service: string }[]).map((r) => r.service));
  let proReady = false;
  if (list.some(p => p.program === "dlmm-pro") && ctx.walletId) {
    const { readProPermission } = await import("./autopilot.server");
    const { autopilotGlobalOn } = await import("./autopilot-policy.server");
    const { data: enrollment, error: enrollmentError } = await ctx.db.from("autopilot_enrollments").select("enabled").eq("wallet", wallet).maybeSingle();
    proReady = !enrollmentError && enrollment?.enabled === true && await autopilotGlobalOn() && await readProPermission(ctx.walletId, wallet, ctx.secret);
  }
  const protectionRead = await ctx.db.from("autopilot_positions").select("position,protection,replacement").eq("wallet", wallet).eq("vault_id", "custom").limit(100);
  if (protectionRead.error) throw new Error("No se pudo leer la protección.");
  const protections = new Map<string, import("./custom-protection").CustomProtection>((protectionRead.data ?? []).filter((r: { protection: unknown }) => r.protection).map((r: { position: string; protection: import("./custom-protection").CustomProtection }) => [r.position, r.protection]));
  const journals = new Map<string, import("./custom-replacement").CustomReplacement>();
  for (const row of protectionRead.data ?? []) {
    if (!row.replacement) continue;
    const parsed = replacementSchema.safeParse(row.replacement);
    if (!parsed.success) throw new Error("No se pudo leer el reemplazo de la posición.");
    journals.set(row.position, parsed.data);
  }
  if (journals.size) {
    const migrationFlags = await ctx.db.from("system_service_status").select("service").in("service", [...journals.keys()].flatMap(position => [customPauseKey(position), customCompoundKey(position)]));
    if (migrationFlags.error) throw new Error("No se pudo leer la pausa del reemplazo.");
    for (const row of migrationFlags.data ?? []) flags.add(row.service);
  }
  const replacingTargets = new Set([...journals.values()].filter(j => j.phase !== "completed").flatMap(j => j.target ? [j.target] : []));
  for (const [position, j] of journals) {
    if (j.phase !== "completed" && !list.some(p => p.position === position)) list.push({ position, pool: j.pool, program: "dlmm", pair: j.pair, quote: j.quote, outOfRange: false, paused: flags.has(customPauseKey(position)), feeMode: j.feeMode, blocked: "locked" });
  }
  const current = list.filter(p => journals.get(p.position)?.phase !== "completed" && !replacingTargets.has(p.position)).map((p) => ({ ...p, protection: protections.get(p.position) ?? null, paused: flags.has(customPauseKey(p.position)), feeMode: (flags.has(customCompoundKey(p.position)) ? "compound" : "harvest") as CustomFeeMode, ...(p.program === "dlmm-pro" && !p.blocked && !proReady ? { blocked: "permission" as const } : {}) }));
  // A fully exited Pro slot no longer appears in discovery, but its private receipt must remain visible.
  const closed: CustomPosition[] = [];
  for (const [position, protection] of protections) {
    if (protection.status === "closed" && protection.pool && protection.program && !current.some(p => p.position === position)) closed.push({ position, pool: protection.pool, program: protection.program, pair: protection.pair ?? "Posición propia", quote: protection.quote, outOfRange: false, paused: true, protection });
  }
  return [...current, ...closed];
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
    const protection = list.find(p => p.position === data.position)?.protection;
    if (!data.paused && protection && protection.status !== "watching") throw new Error("La salida de protección no permite reabrir la posición.");
    const key = customPauseKey(data.position);
    const result = data.paused
      ? await ctx.db.from("system_service_status").upsert({ service: key, first_down_at: null, operator_alerted: true, public_alerted: false, updated_at: new Date().toISOString() }, { onConflict: "service" })
      : await ctx.db.from("system_service_status").delete().eq("service", key);
    if (result.error) throw new Error("No se pudo guardar el cambio. Inténtalo de nuevo.");
    return list.map((p) => (p.position === data.position ? { ...p, paused: data.paused } : p));
  });

/** Switch one self-opened position between swapping fees to the pair's money side («harvest») and autocompounding them («compound»). */
export const setCustomFeeMode = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => feeModeInput.parse(input))
  .handler(async ({ data, context }): Promise<CustomPosition[]> => {
    const ctx = await ownCustomWallet(context.privyUserId, data.wallet);
    const list = await listWithPauses(ctx, data.wallet).catch(() => null);
    const target = list?.find((p) => p.position === data.position);
    if (!target) throw new Error("No se encontró esa posición en tu billetera.");
    if (target.protection && target.protection.status !== "watching") throw new Error("La protección ya cerró o está saliendo de esta posición.");
    const journal = await ctx.db.from("autopilot_positions").select("replacement").eq("wallet", data.wallet).eq("position", data.position).maybeSingle();
    if (journal.error || journal.data?.replacement && journal.data.replacement.phase !== "completed") throw new Error("Espera a que termine el reemplazo para cambiar el modo de comisiones.");
    const key = customCompoundKey(data.position);
    const result = data.feeMode === "compound"
      ? await ctx.db.from("system_service_status").upsert({ service: key, first_down_at: null, operator_alerted: true, public_alerted: false, updated_at: new Date().toISOString() }, { onConflict: "service" })
      : await ctx.db.from("system_service_status").delete().eq("service", key);
    if (result.error) throw new Error("No se pudo cambiar el modo de comisiones. Inténtalo de nuevo.");
    return list!.map((p) => (p.position === data.position ? { ...p, feeMode: data.feeMode } : p));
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

/** Owner's explicit protection choice; shares the signing lease so configuration cannot race a transaction. */
export const setCustomProtection = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => protectionInput.parse(input))
  .handler(async ({ data, context }) => {
    const ctx = await ownCustomWallet(context.privyUserId, data.wallet);
    const token = crypto.randomUUID(), now = new Date().toISOString();
    const claim = await ctx.db.from("autopilot_enrollments").update({ run_token: token, run_lock_until: new Date(Date.now() + 120_000).toISOString() }).eq("wallet", data.wallet).or(`run_lock_until.is.null,run_lock_until.lt.${now}`).select("enabled");
    if (claim.error || !claim.data?.length) throw new Error("El piloto está revisando tu cuenta. Inténtalo de nuevo en un momento.");
    try {
      const list = await listWithPauses(ctx, data.wallet);
      const p = list.find(p => p.position === data.position);
      if (!p || p.blocked || !p.quote) throw new Error("Esta posición no puede activar la protección.");
      const read = await ctx.db.from("autopilot_positions").select("*").eq("position", data.position).eq("wallet", data.wallet).maybeSingle();
      if (read.error || read.data?.state === "pending") throw new Error("Hay una operación pendiente; espera su comprobante.");
      const previous = read.data?.protection as import("./custom-protection").CustomProtection | null;
      if (previous && previous.status !== "watching") throw new Error("La protección ya inició una salida; no se puede reabrir automáticamente.");
      const { customProtectionValue } = await import("./custom-protection.server");
      const { newProtection, protectionAmount } = await import("./custom-protection");
      let protection;
      if (data.enabled) {
        if (!claim.data[0]?.enabled || p.paused) throw new Error("Activa primero el piloto automático de esta posición.");
        if (previous?.enabled) return list;
        const value = await customProtectionValue(ctx.connection, data.wallet, p);
        const initial = data.initialAmount ? protectionAmount(data.initialAmount, value.quote) : BigInt(value.raw);
        if (!initial) throw new Error("El capital inicial debe ser mayor que cero y estar en la moneda del par.");
        protection = { ...newProtection(initial.toString(), value.quote), pool: p.pool, program: p.program, pair: p.pair };
      } else {
        protection = previous ? { ...previous, enabled: false, breachAt: null, checkedAt: null } : null;
      }
      const row = read.data ?? { position: data.position, wallet: data.wallet, vault_id: "custom", state: "idle", gains_destination: "wallet" };
      // The lease is checked again after a potentially slow valuation.
      const owns = await ctx.db.from("autopilot_enrollments").select("wallet").eq("wallet", data.wallet).eq("run_token", token).gt("run_lock_until", new Date().toISOString()).maybeSingle();
      if (owns.error || !owns.data) throw new Error("La revisión tardó demasiado. Inténtalo de nuevo.");
      const saved = await ctx.db.from("autopilot_positions").upsert({ ...row, protection, updated_at: new Date().toISOString() }, { onConflict: "position" });
      if (saved.error) throw new Error("No se pudo guardar la protección.");
      return list.map(p => p.position === data.position ? { ...p, protection } : p);
    } finally {
      await ctx.db.from("autopilot_enrollments").update({ run_token: null, run_lock_until: null }).eq("wallet", data.wallet).eq("run_token", token);
    }
  });


/** Owner's PnL step for one protected position (absent removes it): each new step harvests fees only. It never moves funds by itself. */
export const setCustomTakeProfit = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => takeProfitInput.parse(input))
  .handler(async ({ data, context }): Promise<CustomPosition[]> => {
    const ctx = await ownCustomWallet(context.privyUserId, data.wallet);
    const token = crypto.randomUUID(), now = new Date().toISOString();
    // Same signing lease as the watch: a goal cannot be written over an observation in flight.
    const claim = await ctx.db.from("autopilot_enrollments").update({ run_token: token, run_lock_until: new Date(Date.now() + 120_000).toISOString() }).eq("wallet", data.wallet).or(`run_lock_until.is.null,run_lock_until.lt.${now}`).select("enabled");
    if (claim.error || !claim.data?.length) throw new Error("El piloto está revisando tu cuenta. Inténtalo de nuevo en un momento.");
    try {
      const list = await listWithPauses(ctx, data.wallet);
      const p = list.find(p => p.position === data.position);
      if (!p || p.blocked || !p.quote) throw new Error("Esta posición no puede usar Take Profit.");
      const read = await ctx.db.from("autopilot_positions").select("*").eq("position", data.position).eq("wallet", data.wallet).maybeSingle();
      if (read.error || read.data?.state === "pending") throw new Error("Hay una operación pendiente; espera su comprobante.");
      const previous = read.data?.protection as import("./custom-protection").CustomProtection | null | undefined;
      if (previous && previous.status !== "watching") throw new Error("Esta posición ya inició una salida; espera su comprobante.");
      if (!previous && data.stepPct === undefined) return list;
      let protection: import("./custom-protection").CustomProtection | null = previous ? { ...previous, takeProfit: null } : null;
      if (data.stepPct !== undefined) {
        const { customProtectionValue } = await import("./custom-protection.server");
        const { newProtection, takeProfitLevel } = await import("./custom-protection");
        if (!claim.data[0]?.enabled || p.paused) throw new Error("Activa primero el piloto automático de esta posición.");
        const value = await customProtectionValue(ctx.connection, data.wallet, p);
        if (previous && value.quote !== previous.quote) throw new Error("No se pudo valorar la posición. Inténtalo de nuevo.");
        const base = previous ?? newProtection(value.raw, value.quote);
        // Steps already passed when the goal is set are not harvested retroactively: the ladder starts at the next one.
        const level = takeProfitLevel(BigInt(base.initialRaw), BigInt(value.raw) + BigInt(base.earnedRaw), data.stepPct);
        protection = { ...base, enabled: true, pool: p.pool, program: p.program, pair: p.pair, takeProfit: { stepPct: data.stepPct, level, hitAt: null, pendingLevel: null } };
      }
      const owns = await ctx.db.from("autopilot_enrollments").select("wallet").eq("wallet", data.wallet).eq("run_token", token).gt("run_lock_until", new Date().toISOString()).maybeSingle();
      if (owns.error || !owns.data) throw new Error("La revisión tardó demasiado. Inténtalo de nuevo.");
      const row = read.data ?? { position: data.position, wallet: data.wallet, vault_id: "custom", state: "idle", gains_destination: "wallet" };
      const saved = await ctx.db.from("autopilot_positions").upsert({ ...row, protection, updated_at: new Date().toISOString() }, { onConflict: "position" }).select("position");
      if (saved.error || !saved.data?.length) throw new Error("No se pudo guardar el Take Profit.");
      return list.map(p => p.position === data.position ? { ...p, protection } : p);
    } finally {
      await ctx.db.from("autopilot_enrollments").update({ run_token: null, run_lock_until: null }).eq("wallet", data.wallet).eq("run_token", token);
    }
  });
