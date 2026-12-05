import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";

const walletInput = z.object({ wallet: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/) }).strict();
const enableInput = z.object({ wallet: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/), auto: z.boolean().optional() }).strict();
/** `enrolled` = a choice was ever recorded for this wallet (on or off), so the default never overrides a user who switched it off. */
export type AutopilotStatus = { enabled: boolean; enrolled: boolean; permissionGranted?: boolean; enabledAt: string | null; lastRebalanceAt: string | null; lastSignature: string | null; lastGainsUsd?: number | null; failures?: number; lastVaultId?: string | null; lastGainsDestination?: "wallet" | "vault" };

const adminDb = async () => { const { supabaseAdmin } = await import("@/integrations/supabase/client.server"); return supabaseAdmin as unknown as { from: (t: string) => any }; };

/** Autopilot state for the caller's own wallet. */
export const autopilotStatus = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => walletInput.parse(input))
  .handler(async ({ data, context }): Promise<AutopilotStatus> => {
    const db = await adminDb();
    const { data: row, error } = await db.from("autopilot_enrollments").select("enabled, updated_at, last_rebalance_at, last_signature, last_gains_usd, last_result").eq("wallet", data.wallet).eq("privy_user_id", context.privyUserId).maybeSingle();
    if (error) throw new Error("No se pudo verificar el piloto automático.");
    const r = row as { enabled: boolean; updated_at: string; last_rebalance_at: string | null; last_signature: string | null; last_gains_usd: number | string | null; last_result: string | null } | null;
    // The wallet row is a compatibility summary, never the pending-operation gate.
    // Read the latest successful per-position receipt so a sibling's failure cannot mislabel it.
    const { data: receipts, error: receiptError } = await db.from("autopilot_positions").select("last_rebalance_at, last_signature, last_gains_usd, last_result").eq("wallet", data.wallet).eq("state", "confirmed").order("last_rebalance_at", { ascending: false }).limit(1);
    if (receiptError) throw new Error("No se pudo verificar el piloto automático.");
    const latest = receipts?.[0];
    if (r && latest) {
      r.last_rebalance_at = latest.last_rebalance_at;
      r.last_signature = latest.last_signature;
      r.last_gains_usd = latest.last_gains_usd;
      r.last_result = latest.last_result;
    }
    const { autopilotFailures, vaultFromResult, gainsDestinationFromResult } = await import("@/lib/autopilot");
    let authorized = false;
    let permissionGranted = false;
    const secret = process.env["PRIVY_APP_SECRET"];
    if (secret) {
      const { embeddedWalletId, readAutopilotPermission } = await import("@/lib/autopilot.server");
      const { autopilotGlobalOn } = await import("@/lib/autopilot-policy.server");
      const id = await embeddedWalletId(context.privyUserId, data.wallet, secret);
      if (id) {
        const permission = await readAutopilotPermission(id, secret);
        permissionGranted = permission.present;
        authorized = !!r?.enabled && permission.granted && !!process.env["PRIVY_AUTOPILOT_KEY_SEED"] && await autopilotGlobalOn();
      }
    }
    if (r && !secret) throw new Error("No se pudo verificar el permiso del piloto automático.");
    return { enabled: authorized, permissionGranted, enrolled: !!r, enabledAt: authorized ? r?.updated_at ?? null : null, lastRebalanceAt: r?.last_rebalance_at ?? null, lastSignature: r?.last_signature ?? null, lastGainsUsd: r?.last_gains_usd != null ? Number(r.last_gains_usd) : null, failures: autopilotFailures(r?.last_result), lastVaultId: vaultFromResult(r?.last_result), lastGainsDestination: gainsDestinationFromResult(r?.last_result) };
  });

/** Turns Autopilot on after the client attached the signer: verifies the caller's own embedded wallet and the signer at Privy. `auto` marks the range-vault default. */
export const enableAutopilot = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => enableInput.parse(input))
  .handler(async ({ data, context }): Promise<AutopilotStatus> => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const secret = process.env["PRIVY_APP_SECRET"];
    if (!secret || !process.env["PRIVY_AUTOPILOT_KEY_SEED"]) throw new Error("El piloto automático no está disponible ahora mismo.");
    const { embeddedWalletId, hasAutopilotSigner } = await import("@/lib/autopilot.server");
    const walletId = await embeddedWalletId(context.privyUserId, data.wallet, secret);
    if (!walletId) throw new Error("El piloto automático solo funciona con tu billetera protegida de Bóveda Market.");
    if (!(await hasAutopilotSigner(walletId, secret))) throw new Error("No se completó el permiso. Inténtalo de nuevo.");
    const db = await adminDb();
    const now = new Date().toISOString();
    const { data: before } = await db.from("autopilot_enrollments").select("enabled").eq("wallet", data.wallet).maybeSingle();
    // A wallet that switched Autopilot off never gets it back from the default; only its own switch can.
    if (data.auto && before) throw new Error("Esta billetera ya registró su elección de piloto automático.");
    const { error } = await db.from("autopilot_enrollments").upsert({ wallet: data.wallet, privy_user_id: context.privyUserId, wallet_id: walletId, enabled: true, last_result: null, updated_at: now }, { onConflict: "wallet" });
    if (error) throw new Error("No se pudo activar el piloto automático. Inténtalo de nuevo.");
    // Information-only Telegram card (the bell shows the same notice from this status).
    // Transparent: no activation notice; users only hear about Autopilot when it re-centres a position.
    const { data: row } = await db.from("autopilot_enrollments").select("last_rebalance_at, last_signature, last_gains_usd").eq("wallet", data.wallet).maybeSingle();
    return { enabled: true, enrolled: true, enabledAt: now, lastRebalanceAt: row?.last_rebalance_at ?? null, lastSignature: row?.last_signature ?? null, lastGainsUsd: row?.last_gains_usd != null ? Number(row.last_gains_usd) : null };
  });

/** Pause only the caller's verified wallet before removing its delegated signer in Privy's client SDK. */
export const disableAutopilot = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => walletInput.parse(input))
  .handler(async ({ data, context }): Promise<AutopilotStatus> => {
    const secret = process.env["PRIVY_APP_SECRET"];
    if (!secret) throw new Error("No se pudo verificar tu billetera.");
    const { embeddedWalletId } = await import("@/lib/autopilot.server");
    const walletId = await embeddedWalletId(context.privyUserId, data.wallet, secret);
    if (!walletId) throw new Error("No se pudo verificar tu billetera.");
    const db = await adminDb();
    const { error } = await db.from("autopilot_enrollments").upsert({ wallet: data.wallet, privy_user_id: context.privyUserId, wallet_id: walletId, enabled: false, updated_at: new Date().toISOString() }, { onConflict: "wallet" });
    if (error) throw new Error("No se pudo detener el piloto automático. Inténtalo de nuevo.");
    // Not a revocation receipt: the client must still remove and freshly verify the signer.
    return { enabled: false, enrolled: true, enabledAt: null, lastRebalanceAt: null, lastSignature: null };
  });
