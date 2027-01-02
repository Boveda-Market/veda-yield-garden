import { needsCustomReplacement, newReplacement, replacementRetryPhase, replacementSchema } from "./custom-replacement";
import { creditProtection } from "./custom-protection";
import { observeProtection, protectionDisplay, stepTakeProfit, TAKE_PROFIT_SMALL_WAIT_MS } from "./custom-protection";
import { customProtectionValue, protectionReceipt } from "./custom-protection.server";
import { AUTOPILOT_RETRY_MS } from "./autopilot";
import bs58 from "bs58";
import { Buffer } from "buffer";
import { reconcilePilotReceipt, type PositionPilot } from "@/lib/autopilot-receipt.server";
import type { Connection } from "@solana/web3.js";
import { exactAutopilotPermission } from "@/lib/advanced-wallet";
import { strategyCompanion } from "@/lib/strategy-autopilot";
import { livePairs, type StrategyPair } from "@/lib/strategy-pairs";
import type { MonitorRow } from "@/lib/status-monitor";
import { AUTOPILOT_POLICY_ID, AUTOPILOT_PROGRAMS, AUTOPILOT_SIGNER_ID, PRIVY_APP_ID, privyWalletRpc } from "@/lib/privy-signer";
import { CUSTOM_PRO_PROGRAMS, proPermission } from "@/lib/custom-pro";
import { CUSTOM_FEE_HARVEST_RESULT, CUSTOM_FEE_HARVEST_WAIT_MS, CUSTOM_SURPLUS_MIN_USD, CUSTOM_VAULT_ID, CUSTOM_WAIT_MS, customCompoundKey, customFeeHarvestKey, customPauseKey, isCustomAutopilotWallet, type CustomFeeMode } from "@/lib/custom-positions";
import { AUTOPILOT_MEMO, AUTOPILOT_FEE_ATA, AUTOPILOT_MAX_IMPACT_PCT, AUTOPILOT_MAX_PER_RUN, autopilotAttemptKey, autopilotPositionDecision, autopilotDoneText, autopilotReceiptTag, vaultFromResult, gainsDestinationFromResult, rebalanceDirectionFromResult, rebalanceGainsFromResult, rebalanceHarvestFromResult, onlyAllowedPrograms, withFailure, type AutopilotRow, type RebalanceNotice } from "@/lib/autopilot";

type Db = { from: (t: string) => any };
type Enrollment = AutopilotRow & { last_result?: string | null; wallet: string; privy_user_id: string; wallet_id: string };

const basic = (secret: string) => ({ Authorization: `Basic ${btoa(`${PRIVY_APP_ID}:${secret}`)}`, "privy-app-id": PRIVY_APP_ID });

/** The caller's own Privy embedded Solana wallet with this address (its Privy wallet id), or null. */
export async function embeddedWalletId(privyUserId: string, address: string, secret: string): Promise<string | null> {
  const res = await fetch(`https://api.privy.io/v1/users/${encodeURIComponent(privyUserId)}`, { headers: basic(secret), signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error("No se pudo verificar tu billetera. Inténtalo de nuevo.");
  const body = (await res.json()) as { linked_accounts?: Array<{ type?: string; address?: string; id?: string | null; chain_type?: string; connector_type?: string; wallet_client_type?: string }> };
  const w = (body.linked_accounts ?? []).find((a) => a.type === "wallet" && a.address === address && a.chain_type === "solana" && a.connector_type === "embedded" && (a.wallet_client_type === "privy" || a.wallet_client_type === "privy-v2"));
  return w?.id ?? null;
}

/** True when the Autopilot signer (with its rebalance-only policy) is attached to this Privy wallet. */
export async function readAutopilotPermission(walletId: string, secret: string): Promise<{ granted: boolean; present: boolean }> {
  const res = await fetch(`https://api.privy.io/v1/wallets/${encodeURIComponent(walletId)}`, { headers: basic(secret), signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error("No se pudo verificar el permiso del piloto automático.");
  const body = (await res.json()) as { address?: string; additional_signers?: Array<{ signer_id?: string; override_policy_ids?: string[] }> };
  if (!Array.isArray(body.additional_signers)) throw new Error("No se pudo verificar el permiso del piloto automático.");
  return { granted: (exactAutopilotPermission(body.additional_signers, AUTOPILOT_SIGNER_ID, AUTOPILOT_POLICY_ID) || proPermission(body.address ?? "", body.additional_signers, AUTOPILOT_SIGNER_ID)), present: body.additional_signers.some(s => s.signer_id === AUTOPILOT_SIGNER_ID) };
}

/** Only this verified owner wallet may use the separately registered Pro policy. */
export async function readProPermission(walletId: string, wallet: string, secret: string): Promise<boolean> {
  if (!isCustomAutopilotWallet(wallet)) return false;
  const res = await fetch(`https://api.privy.io/v1/wallets/${encodeURIComponent(walletId)}`, { headers: basic(secret), signal: AbortSignal.timeout(8000) });
  if (!res.ok) return false;
  const body = (await res.json()) as { address?: string; additional_signers?: Array<{ signer_id?: string; override_policy_ids?: string[] }> };
  return body.address === wallet && Array.isArray(body.additional_signers) && proPermission(wallet, body.additional_signers, AUTOPILOT_SIGNER_ID);
}

export async function hasAutopilotSigner(walletId: string, secret: string): Promise<boolean> {
  try { return (await readAutopilotPermission(walletId, secret)).granted; }
  catch { return false; }
}

/** Per-position receipts and retries; the wallet lease only serializes signing work,
 * never waiting for another vault's confirmation. Permission remains wallet-wide. */
export async function runAutopilot(opts: { db: Db; connection: Connection; rows: Map<string, MonitorRow>; now: number; alert: (privyUserId: string, html: string, button: { text: string; url: string }) => Promise<unknown>; vaultName: (id: string) => string; wallet?: string; deadline?: number }) {
  const appSecret = process.env["PRIVY_APP_SECRET"], seed = process.env["PRIVY_AUTOPILOT_KEY_SEED"];
  if (!appSecret || !seed) return 0;
  const { db, connection, now } = opts;
  let enrollmentQuery = db.from("autopilot_enrollments").select("*").eq("enabled", true);
  if (opts.wallet) enrollmentQuery = enrollmentQuery.eq("wallet", opts.wallet);
  const { data, error } = await enrollmentQuery.order("last_attempt_at", { ascending: true, nullsFirst: true }).limit(opts.wallet ? 1 : 100);
  if (error) return 0;
  const list = (data ?? []) as Enrollment[];
  const { PublicKey, VersionedTransaction } = await import("@solana/web3.js");
  const { readDlmmPositions, simulateDlmmRebalance, dlmmConfig } = await import("@/lib/dlmm.server");
  const { rangeKey } = await import("@/lib/dlmm");
  const iso = new Date(now).toISOString();
  const saveWallet = (wallet: string, patch: Record<string, unknown>) => db.from("autopilot_enrollments").update({ ...patch, updated_at: iso }).eq("wallet", wallet);
  let done = 0, attempts = 0;
  for (const e of list) {
    if (Date.now() >= (opts.deadline ?? Infinity)) break;
    const token = crypto.randomUUID();
    const claimTime = Date.now();
    const leaseEnd = new Date(claimTime + 120_000).toISOString();
    const claim = await db.from("autopilot_enrollments").update({ run_token: token, run_lock_until: leaseEnd }).eq("wallet", e.wallet).eq("enabled", true).or(`run_lock_until.is.null,run_lock_until.lt.${new Date(claimTime).toISOString()}`).select("wallet");
    if (claim.error || !claim.data?.length) continue;
    try {
      const read = await db.from("autopilot_positions").select("*").eq("wallet", e.wallet).limit(100);
      if (read.error) continue;
      const states = new Map<string, PositionPilot>(((read.data ?? []) as PositionPilot[]).map(r => [r.position, r]));
      const save = async (row: PositionPilot, patch: Partial<PositionPilot>) => {
        const result = await db.from("autopilot_positions").upsert({ ...row, ...patch, updated_at: new Date().toISOString() }, { onConflict: "position" });
        if (result.error) throw new Error("No se pudo guardar el seguimiento del piloto.");
        Object.assign(row, patch); states.set(row.position, row);
      };
      const fail = async (row: PositionPilot, message: string) => {
        const exiting = row.protection?.enabled && (row.protection.status === "exiting" || row.protection.status === "blocked");
        const notify = exiting && !row.protection?.alerted;
        // A fee harvest that did not land never advances its Take Profit step.
        const step = stepTakeProfit(row.protection);
        const kept = row.protection && step?.pendingLevel != null ? { ...row.protection, takeProfit: { ...step, pendingLevel: null } } : row.protection;
        await save(row, { state: "failed", ...(row.replacement ? { replacement: { ...row.replacement, phase: replacementRetryPhase(row.replacement.phase) } } : {}), provisional_surplus_raw: null, last_result: withFailure(row.last_result, message), ...(exiting && kept ? { protection: { ...kept, status: "blocked" as const, alerted: true } } : kept && kept !== row.protection ? { protection: kept } : {}) });
        if (notify) await opts.alert(e.privy_user_id, "🛡️ <b>Salida de protección pendiente</b>\nNo se pudo completar una salida segura. El recentrado queda detenido; se seguirá intentando la salida dentro del límite de 5%. Revisa tu posición.", { text: "Ver Billetera", url: "https://bovedamarket.app/wallet" }).catch(() => undefined);
      };
      const clearClocks = async (position: string) => {
        for (const key of [rangeKey(position), autopilotAttemptKey(position)]) {
          const result = await db.from("system_service_status").delete().eq("service", key);
          if (!result.error) opts.rows.delete(key);
        }
      };
      // Self-opened positions (owner test bench): pair label and pool by position address; filled after the on-chain read.
      const customNames = new Map<string, string>(), customPools = new Map<string, string>(), customPrograms = new Map<string, string>(), customFeeModes = new Map<string, CustomFeeMode>(), wideCustom = new Set<string>();
      const nameOf = (row: PositionPilot) => row.vault_id === CUSTOM_VAULT_ID ? `posición ${customNames.get(row.position) ?? "propia"}` : opts.vaultName(row.vault_id);
      const confirmed = async (row: PositionPilot, valueUsd?: string) => {
        if (row.replacement && (row.replacement.phase === "opening" || row.replacement.phase === "closing" && row.last_result?.startsWith("Rango: cierre enviado"))) {
          const journal = await (await import("./custom-replacement.server")).replacementReceipt(connection, row);
          if (journal.phase === "ready") {
            const protection = row.protection && BigInt(journal.harvestedRaw) > 0n ? creditProtection(row.protection, row.last_signature!, journal.harvestedRaw, BigInt(journal.harvestedRaw)) : row.protection;
            await save(row, { state: "confirmed", replacement: journal, ...(protection ? { protection } : {}), pending_exit_raw: null, pending_harvest_raw: null, last_result: "Rango: cierre confirmado; nueva posición pendiente." });
            await clearClocks(row.position);
            done++; return;
          }
          if (journal.phase !== "completed" || !journal.target) throw new Error("Reemplazo pendiente");
          // Repeated confirmation is idempotent; never overwrite an unrelated position or a newer receipt.
          const existing = states.get(journal.target);
          if (existing && existing.last_signature !== row.last_signature) throw new Error("La dirección nueva ya tiene otro seguimiento");
          const target: PositionPilot = existing ?? { ...row, position: journal.target, replacement: null, pending_exit_raw: null, pending_harvest_raw: null, surplus_raw: null, provisional_surplus_raw: null, pending_sweep_raw: null, state: "confirmed", last_rebalance_at: iso, last_result: `Rango de 69 bins abierto · anterior ${row.position}` };
          if (journal.feeMode === "compound") {
            const mode = await db.from("system_service_status").upsert({ service: customCompoundKey(journal.target), first_down_at: null, operator_alerted: true, public_alerted: false, updated_at: iso }, { onConflict: "service" });
            if (mode.error) throw new Error("Modo de comisiones pendiente");
          }
          const pause = await db.from("system_service_status").select("service").eq("service", customPauseKey(row.position));
          if (pause.error) throw new Error("Pausa no verificable");
          if (pause.data?.length) {
            const kept = await db.from("system_service_status").upsert({ service: customPauseKey(journal.target), first_down_at: null, operator_alerted: true, public_alerted: false, updated_at: iso }, { onConflict: "service" });
            if (kept.error) throw new Error("Pausa pendiente");
          }
          await save(target, {});
          await save(row, { state: "confirmed", replacement: journal, last_result: `Reemplazada por ${journal.target} · 69 bins` });
          await clearClocks(row.position);
          done++; return;
        }
        // The receipt's harvest is credited once only after chain metadata proves its quote-token delta.
        const protectedReceipt = row.protection ? await protectionReceipt(connection, row) : null;
        if (row.pending_exit_raw != null) {
          if (!protectedReceipt?.exitAmount) throw new Error("Salida pendiente de verificación");
          const amount = protectionDisplay(protectedReceipt.exitAmount, protectedReceipt.protection.quote);
          const took = protectedReceipt.protection.exitReason === "take-profit";
          await save(row, { state: "confirmed", protection: protectedReceipt.protection, pending_exit_raw: null, pending_harvest_raw: null, last_result: `${took ? "Take Profit" : "Protección"}: salida confirmada · ${amount} ${protectedReceipt.protection.quote}` });
          await clearClocks(row.position);
          await opts.alert(e.privy_user_id, took ? `🎯 <b>Take Profit ejecutado</b>\nEl precio llegó a tu meta y tu posición propia salió a ${amount} ${protectedReceipt.protection.quote}. No se volverá a abrir automáticamente.` : `🛡️ <b>Salida de protección confirmada</b>\nTu posición propia salió a ${amount} ${protectedReceipt.protection.quote}. No se volverá a abrir automáticamente.`, { text: "Ver Billetera", url: "https://bovedamarket.app/wallet" }).catch(() => undefined);
          done++; return;
        }
        // A surplus swap has its own receipt: the leftover token became money, the ranges stayed untouched.
        if (row.pending_sweep_raw != null) {
          const harvest = rebalanceHarvestFromResult(row.last_result);
          await save(row, { state: "confirmed", pending_sweep_raw: null, surplus_raw: null, last_result: `Sobrante cambiado${harvest ? ` · ${harvest}` : ""}` });
          await clearClocks(row.position);
          done++; return;
        }
        const step = stepTakeProfit(row.protection);
        if (step?.pendingLevel != null && row.protection) {
          // Take Profit step: fees harvested, liquidity untouched. The step advances only with this confirmed receipt.
          const next = protectedReceipt?.protection ?? row.protection;
          const credited = BigInt(next.earnedRaw) - BigInt(row.protection.earnedRaw);
          const amount = `${protectionDisplay((credited < 0n ? 0n : credited).toString(), next.quote)} ${next.quote}`;
          const pnl = step.pendingLevel * step.stepPct;
          await save(row, { state: "confirmed", protection: { ...next, takeProfit: { ...step, level: step.pendingLevel, pendingLevel: null, hitAt: null } }, pending_harvest_raw: null, last_result: `Take Profit +${pnl}%: cosecha confirmada · ${amount}` });
          await clearClocks(row.position);
          await opts.alert(e.privy_user_id, `🎯 <b>Take Profit +${pnl}%: comisiones cosechadas</b>\nTu ${nameOf(row)} cosechó ${amount} a tu billetera. La liquidez sigue abierta; la próxima cosecha será en +${pnl + step.stepPct}%.`, { text: "Ver Billetera", url: "https://bovedamarket.app/wallet" }).catch(() => undefined);
          done++; return;
        }
        // Routine fee harvest: fees went to the wallet, liquidity and Take Profit steps stay as they were. History only, no alert.
        if (row.vault_id === CUSTOM_VAULT_ID && row.last_result?.startsWith(CUSTOM_FEE_HARVEST_RESULT)) {
          const harvest = rebalanceHarvestFromResult(row.last_result);
          await save(row, { state: "confirmed", ...(protectedReceipt ? { protection: protectedReceipt.protection } : {}), pending_harvest_raw: null, last_result: `${CUSTOM_FEE_HARVEST_RESULT} confirmada${harvest ? ` · ${harvest}` : ""}` });
          await clearClocks(row.position);
          done++; return;
        }
        // Persist before notification: subsequent runs cannot announce the same receipt twice.
        const parsed = rebalanceGainsFromResult(row.last_result);
        const legacy = row.last_gains_usd != null && Number.isFinite(Number(row.last_gains_usd)) ? Number(row.last_gains_usd) : null;
        const notice: RebalanceNotice = {
          destination: row.gains_destination,
          direction: rebalanceDirectionFromResult(row.last_result),
          gainsAddedUsd: parsed.gainsAddedUsd ?? (row.gains_destination === "vault" ? legacy : legacy !== null ? 0 : null),
          gainsKeptUsd: parsed.gainsKeptUsd ?? (row.gains_destination === "wallet" ? legacy : legacy !== null ? 0 : null),
          harvest: rebalanceHarvestFromResult(row.last_result),
        };
        const result = "Rebalanceada" + autopilotReceiptTag({ vaultId: row.vault_id, ...notice });
        const units = (v: string | null | undefined) => (v && /^\d+$/.test(v) ? BigInt(v) : 0n);
        const waiting = units(row.surplus_raw) + units(row.provisional_surplus_raw);
        await save(row, { state: "confirmed", last_rebalance_at: iso, last_result: result, ...(protectedReceipt ? { protection: protectedReceipt.protection } : {}), pending_harvest_raw: null, surplus_raw: waiting > 0n ? waiting.toString() : null, provisional_surplus_raw: null });
        await saveWallet(e.wallet, { last_rebalance_at: iso, last_signature: row.last_signature, last_result: result, last_gains_usd: row.last_gains_usd });
        await clearClocks(row.position);
        await opts.alert(e.privy_user_id, autopilotDoneText(nameOf(row), valueUsd, notice), { text: "👀 Ver Mi Billetera", url: "https://bovedamarket.app/wallet" }).catch(() => undefined);
        done++;
      };
      const positions = await readDlmmPositions(connection, new PublicKey(e.wallet)).catch(() => null);
      if (positions && isCustomAutopilotWallet(e.wallet)) {
        // A failed discovery or pause read maintains nothing extra on this pass; catalog vaults continue normally.
        const { readCustomPositions } = await import("@/lib/custom-positions.server");
        const custom: import("./custom-positions").CustomPosition[] = await readCustomPositions(connection, new PublicKey(e.wallet), { labels: true }).catch(() => []);
        // Closed sources stay actionable until their open receipt is confirmed, even absent from discovery.
        for (const row of states.values()) {
          if (!row.replacement) continue;
          const parsed = replacementSchema.safeParse(row.replacement);
          if (!parsed.success) continue;
          const j = parsed.data;
          if ((j.phase === "ready" || j.phase === "opening") && !custom.some(c => c.position === row.position)) custom.push({ position: row.position, pool: j.pool, pair: j.pair, program: "dlmm", quote: j.quote, outOfRange: false, paused: false });
        }
        const customKeys = custom.flatMap(c => [customPauseKey(c.position), customCompoundKey(c.position)]);
        const pauseRead = customKeys.length ? await db.from("system_service_status").select("service").in("service", customKeys) : { data: [], error: null };
        const flags = new Set<string>(((pauseRead.data ?? []) as { service: string }[]).map(r => r.service));
        for (const c of custom) {
          if (states.get(c.position)?.replacement?.phase === "completed" || [...states.values()].some(r => r.replacement?.target === c.position && r.replacement.phase !== "completed")) continue;
          if (c.lowerBinId != null && c.upperBinId != null && needsCustomReplacement(c.program, c.lowerBinId, c.upperBinId)) wideCustom.add(c.position);
          customNames.set(c.position, c.pair);
          if (pauseRead.error || c.blocked || flags.has(customPauseKey(c.position))) continue;
          if (c.program === "dlmm-pro" && !(await readProPermission(e.wallet_id, e.wallet, appSecret))) continue;
          customPools.set(c.position, c.pool);
          customPrograms.set(c.position, c.program);
          customFeeModes.set(c.position, flags.has(customCompoundKey(c.position)) ? "compound" : "harvest");
          positions.push({ address: c.position, vaultId: CUSTOM_VAULT_ID, symbol: c.pair, tokenAmount: null, usdcAmount: null, feeTokenAmount: null, feeUsdcAmount: null, locked: false, outOfRange: c.outOfRange });
        }
      }
      // During rollout, the still-published old cron can write a NEW wallet-level
      // pending receipt after the backfill. Import it before any new signature.
      const legacy = e as Enrollment & { last_signature?: string | null; last_gains_usd?: number | string | null };
      if (legacy.last_signature && /Sin confirmación|confirmando/.test(e.last_result ?? "") && ![...states.values()].some(r => r.last_signature === legacy.last_signature)) {
        const vaultId = vaultFromResult(e.last_result);
        const matches = positions?.filter(p => p.vaultId === vaultId) ?? [];
        const match = matches.length === 1 ? matches[0] : undefined;
        const oldRows = [...states.values()].filter(r => r.vault_id === vaultId);
        const previous = oldRows.length === 1 ? oldRows[0] : undefined;
        const position = match?.address ?? previous?.position;
        // Ambiguous legacy ownership must be resolved before signing, not guessed.
        if (!position || !vaultId) continue;
        const pending: PositionPilot = { position, wallet: e.wallet, vault_id: vaultId, state: "pending", last_attempt_at: e.last_attempt_at, last_rebalance_at: previous?.last_rebalance_at ?? null, last_signature: legacy.last_signature, last_result: e.last_result ?? null, last_gains_usd: legacy.last_gains_usd ?? null, gains_destination: gainsDestinationFromResult(e.last_result), last_valid_block_height: null, blockhash: null, submitted_at: e.last_attempt_at };
        await save(pending, {});
      }
      for (const row of states.values()) {
        if (Date.now() >= (opts.deadline ?? Infinity)) break;
        if (row.state !== "pending") continue;
        const outcome = await reconcilePilotReceipt(connection, row);
        if (outcome === "confirmed") {
          try { await confirmed(row); }
          catch { continue; } // Missing receipt metadata only holds this position, never its siblings.
        }
        else if (outcome === "expired" || outcome === "failed") await fail(row, outcome === "expired" ? "Operación vencida; se reintentará." : "Operación rechazada; se reintentará.");
      }
      if (!positions) continue;
      const pairRead = positions.some(p => p.vaultId === "btc") && positions.some(p => p.vaultId === "trump")
        ? await db.from("strategy_pairs").select("btc_position,trump_position").eq("wallet", e.wallet).eq("privy_user_id", e.privy_user_id).limit(20)
        : { data: [], error: null };
      const pairs: StrategyPair[] = pairRead.error ? [] : (pairRead.data ?? []).map((r: { btc_position: string; trump_position: string }) => ({ btc: r.btc_position, trump: r.trump_position }));
      const paired = new Set(livePairs(pairs, positions).flatMap(pair => [pair.btc.address, pair.trump.address]));
      const stillEnabled = async () => !!(await db.from("autopilot_enrollments").select("wallet").eq("wallet", e.wallet).eq("run_token", token).eq("enabled", true).gt("run_lock_until", new Date().toISOString()).maybeSingle()).data;
      const { strategyCreditController } = await import("@/lib/strategy-autopilot.server");
      const credits = paired.size ? await strategyCreditController({ db, connection, wallet: e.wallet, walletId: e.wallet_id, appSecret, seed, deadline: opts.deadline ?? Infinity, stillEnabled }).catch(() => null) : null;
      // Finish delayed earned-credit deposits only after necessary out-of-range work takes priority.
      if (credits && !positions.some(p => p.outOfRange)) {
        const permission = await readAutopilotPermission(e.wallet_id, appSecret).catch(() => null);
        if (permission?.granted) for (const p of positions) {
          if (Date.now() >= (opts.deadline ?? Infinity)) break;
          if (paired.has(p.address) && states.get(p.address)?.state !== "pending") await credits.recoverInRange(p).catch(() => undefined);
        }
      }
      // Oldest attempt first: no vault is starved by a repeatedly failing sibling.
      positions.sort((a, b) => Date.parse(states.get(a.address)?.last_attempt_at ?? "1970-01-01") - Date.parse(states.get(b.address)?.last_attempt_at ?? "1970-01-01"));
      for (const p of positions) {
        if (Date.now() >= (opts.deadline ?? Infinity)) break;
        if (attempts >= AUTOPILOT_MAX_PER_RUN) break;
        const row = states.get(p.address) ?? { position: p.address, wallet: e.wallet, vault_id: p.vaultId, state: "idle" as const, last_attempt_at: null, last_rebalance_at: null, last_signature: null, last_result: null, last_gains_usd: null, gains_destination: "vault" as const, last_valid_block_height: null, blockhash: null, submitted_at: null };
        // Pending only blocks ITS position, including when reads are unavailable.
        if (row.state === "pending" || p.locked || row.replacement?.phase === "completed") continue;
        if (row.replacement && !replacementSchema.safeParse(row.replacement).success) continue;
        const replacementOpen = row.replacement?.phase === "ready";
        const replacementClose = !replacementOpen && wideCustom.has(p.address) && p.outOfRange;
        // A failed close can be followed by an ordinary harvest if the source returns in range.
        // Only live discovery permits clearing this unsent/failed intent; pending receipts never get here.
        if (row.replacement?.phase === "closing" && !replacementClose && customPools.has(p.address)) await save(row, { replacement: null });
        let protectionExit = false, stepHarvest: number | null = null;
        if (!replacementOpen && p.vaultId === CUSTOM_VAULT_ID && row.protection?.enabled) {
          if (row.protection.status === "closed") continue;
          if (row.protection.status === "watching") {
            const pool = customPools.get(p.address);
            if (!pool) continue;
            try {
              const value = await customProtectionValue(connection, e.wallet, { position: p.address, pool, program: customPrograms.get(p.address) === "dlmm-pro" ? "dlmm-pro" : "dlmm" });
              if (value.quote !== row.protection.quote) continue;
              const observed = observeProtection(row.protection, value.raw, Date.now(), value.price);
              await save(row, { protection: observed.state });
              protectionExit = observed.exit;
              // Freeze recentring while the floor awaits its second consecutive check.
              if (!protectionExit && observed.state.breachAt != null) continue;
              // Out of range the recentre goes first: it already collects the fees.
              if (!protectionExit && !p.outOfRange && (stepTakeProfit(observed.state)?.retryAt ?? 0) <= Date.now()) stepHarvest = observed.harvestLevel;
            } catch { continue; } // An unavailable price cannot permit a rebalance or an unverified stop.
          } else protectionExit = true;
        }
        // A floor-triggered exit outranks an unsubmitted replacement; it must never be reopened.
        if (protectionExit && row.replacement?.phase === "closing") await save(row, { replacement: null });
        // A surplus left outside the ranges by a confirmed recentre gets its own swap, once the position is calm.
        let sweepAmount: bigint | null = null;
        const pendingSurplus = row.pending_sweep_raw ?? row.surplus_raw;
        if (!protectionExit && stepHarvest === null && !p.outOfRange && p.vaultId === CUSTOM_VAULT_ID && customPrograms.get(p.address) === "dlmm-pro" && pendingSurplus && /^\d+$/.test(pendingSurplus)) {
          const raw = BigInt(pendingSurplus);
          if (raw > 0n) sweepAmount = raw;
        }
        // Routine fee harvest between recentres, only in «Swap fees» mode and at most one try per wait.
        const harvestWaitKey = customFeeHarvestKey(p.address);
        const lastHarvestTry = Date.parse(opts.rows.get(harvestWaitKey)?.first_down_at ?? "");
        const feeHarvest = !replacementOpen && !protectionExit && stepHarvest === null && sweepAmount === null && !p.outOfRange && p.vaultId === CUSTOM_VAULT_ID && customFeeModes.get(p.address) === "harvest" && !(now - lastHarvestTry < CUSTOM_FEE_HARVEST_WAIT_MS);
        const harvestOnly = stepHarvest !== null || feeHarvest;
        const forced = replacementOpen || protectionExit || harvestOnly || sweepAmount !== null;
        if (forced && row.last_attempt_at && now - Date.parse(row.last_attempt_at) < AUTOPILOT_RETRY_MS) continue;
        if (!forced && !p.outOfRange) { await clearClocks(p.address); continue; }
        const k = rangeKey(p.address);
        let since = opts.rows.get(k)?.first_down_at ?? null;
        if (!since && !forced) {
          since = iso;
          const clock = { service: k, first_down_at: since, operator_alerted: false, public_alerted: false };
          const saved = await db.from("system_service_status").upsert({ ...clock, updated_at: iso }, { onConflict: "service" });
          if (!saved.error) opts.rows.set(k, clock);
          continue;
        }
        if (feeHarvest) {
          const clock = { service: harvestWaitKey, first_down_at: iso, operator_alerted: false, public_alerted: false };
          const kept = await db.from("system_service_status").upsert({ ...clock, updated_at: iso }, { onConflict: "service" });
          if (kept.error) continue;
          opts.rows.set(harvestWaitKey, clock);
        }
        const attemptKey = autopilotAttemptKey(p.address);
        if (!forced && autopilotPositionDecision(e.enabled, since, row.last_attempt_at ?? opts.rows.get(attemptKey)?.first_down_at, now, p.vaultId === CUSTOM_VAULT_ID ? CUSTOM_WAIT_MS : undefined) !== "due") continue;
        const attempt = { service: attemptKey, first_down_at: iso, operator_alerted: false, public_alerted: false };
        const saved = await db.from("system_service_status").upsert({ ...attempt, updated_at: iso }, { onConflict: "service" });
        if (saved.error) continue;
        opts.rows.set(attemptKey, attempt);
        const previousAttempt = row.last_attempt_at;
        await save(row, { last_attempt_at: iso });
        await saveWallet(e.wallet, { last_attempt_at: iso });
        attempts++;
        // A failed permission read is not a revocation; retry this position without disabling the wallet.
        let permission;
        try { permission = await readAutopilotPermission(e.wallet_id, appSecret); }
        catch { await fail(row, "No se pudo verificar el permiso; se reintentará."); continue; }
        if (!permission.granted) {
          await saveWallet(e.wallet, { enabled: false, last_result: "Permiso retirado: el piloto se apagó." });
          break;
        }
        try {
          const renewed = await db.from("autopilot_enrollments").update({ run_lock_until: new Date(Date.now() + 120_000).toISOString() }).eq("wallet", e.wallet).eq("run_token", token).eq("enabled", true).gt("run_lock_until", new Date().toISOString()).select("wallet");
          if (renewed.error || !renewed.data?.length) break;
          const { autopilotSweep } = await import("@/lib/autopilot-sweep.server");
          const vaultMint = dlmmConfig(p.vaultId)?.mint ?? "";
          // Do not sweep shared wallet leftovers while a sibling has an in-flight transaction.
          const hasPending = [...states.values()].some(s => s.state === "pending");
          const companion = strategyCompanion(pairs, positions, p.address, new Set([...states.values()].filter(s => s.state === "pending").map(s => s.position)), since ?? iso, new Map([...states.values()].map(s => [s.position, s.last_rebalance_at])));
          const customPool = p.vaultId === CUSTOM_VAULT_ID ? customPools.get(p.address) : undefined;
          if (p.vaultId === CUSTOM_VAULT_ID && !customPool) continue;
          const cross = credits && !customPool ? await credits.forRebalance(p, companion).catch(() => null) : null;
          // Pair earnings use exact durable deltas, never the general sweep's entire wallet balance.
          const swept = vaultMint && !customPool && !hasPending && !paired.has(p.address) && !credits?.reserved() ? await autopilotSweep(connection, { wallet: e.wallet, walletId: e.wallet_id, vaultMint, appSecret, seed, stillEnabled }).catch(() => 0n) : 0n;
          const baseOptions = { prepare: true, maxImpactPct: AUTOPILOT_MAX_IMPACT_PCT, memo: AUTOPILOT_MEMO, absorbWalletToken: true, absorbUsdc: swept, adaptiveSlippage: true, adaptivePriority: true };
          let useCross = !!cross;
          // Self-opened positions re-centre only what the position itself holds: no wallet balance joins and no fee is charged.
          const isPro = customPrograms.get(p.address) === "dlmm-pro";
          if (isPro && !(await readProPermission(e.wallet_id, e.wallet, appSecret))) { await fail(row, "Falta verificar el permiso Pro; no se firmó."); continue; }
          const feeMode = customPool ? (customFeeModes.get(p.address) ?? "harvest") : "harvest";
          const ownerOptions = { prepare: true, maxImpactPct: protectionExit ? 5 : AUTOPILOT_MAX_IMPACT_PCT, memo: AUTOPILOT_MEMO, adaptivePriority: true, mode: protectionExit ? "exit" as const : harvestOnly ? "harvest" as const : sweepAmount !== null ? "sweep" as const : "rebalance" as const, feeMode, ...(sweepAmount !== null ? { sweepAmount } : {}) };
          let quote = replacementOpen ? null : customPool && isPro
            ? await (await import("@/lib/custom-pro-rebalance.server")).simulateProRebalance(connection, { wallet: e.wallet, position: p.address, pool: customPool }, ownerOptions).catch(() => null)
            : customPool
            ? await (await import("@/lib/custom-positions.server")).simulateCustomRebalance(connection, { wallet: e.wallet, position: p.address, pool: customPool }, { ...ownerOptions, adaptiveSlippage: true, mode: protectionExit ? "exit" as const : replacementClose ? "replace-close" as const : harvestOnly ? "harvest" as const : "rebalance" as const }).catch(() => null)
            : await simulateDlmmRebalance(connection, { wallet: e.wallet, position: p.address, vaultId: p.vaultId as never }, cross ? { ...baseOptions, absorbUsdc: cross.credit, absorbUsdcFloor: cross.floor } : baseOptions).catch(() => null);
          let replacementTarget: string | undefined, replacementLower: number | undefined;
          if (replacementOpen && row.replacement?.budgetRaw && customPool) {
            const opening = await (await import("./custom-positions.server")).simulateCustomReplacementOpen(connection, { wallet: e.wallet, source: p.address, pool: customPool, budgetRaw: row.replacement.budgetRaw }, { prepare: true, adaptivePriority: true }).catch(() => null);
            quote = opening;
            replacementTarget = opening?.replacementTarget; replacementLower = opening?.replacementLower;
          }
          // Optional earnings must not stop a safe normal rebalance; leave their durable credit for recovery.
          if (cross && (!quote?.success || !quote.prepared) && Date.now() < (opts.deadline ?? Infinity)) {
            useCross = false;
            quote = await simulateDlmmRebalance(connection, { wallet: e.wallet, position: p.address, vaultId: p.vaultId as never }, baseOptions).catch(() => null);
          }
          if (!quote) { await fail(row, "No se pudo preparar el rebalanceo; se reintentará."); continue; }
          // Fees under the minimum are not a failure: the step stays open and is tried again after the retry wait.
          if (stepHarvest !== null && quote.belowMinimum) {
            // Waiting for fees must not delay a later recentre: give back the retry clock and pause only this step.
            const waiting = stepTakeProfit(row.protection);
            await clearClocks(p.address);
            await save(row, { last_attempt_at: previousAttempt, ...(row.protection && waiting ? { protection: { ...row.protection, takeProfit: { ...waiting, retryAt: Date.now() + TAKE_PROFIT_SMALL_WAIT_MS } } } : {}) });
            continue;
          }
          // Fees still under the minimum: no failure and no delayed recentre; the wait key spaces the next look.
          if (feeHarvest && quote.belowMinimum) {
            await clearClocks(p.address);
            await save(row, { last_attempt_at: previousAttempt });
            continue;
          }
          // A surplus already swapped by hand or below the minimum is forgotten, never counted as a failure.
          if (sweepAmount !== null && quote.belowMinimum) {
            await clearClocks(p.address);
            await save(row, { surplus_raw: null, pending_sweep_raw: null, last_attempt_at: previousAttempt });
            continue;
          }
          if (harvestOnly && quote.success && !quote.harvestRaw) { await fail(row, "Cosecha sin monto verificado; no se firmó."); continue; }
          if (!quote.success || !quote.prepared || quote.prepared.wallet !== e.wallet || (protectionExit && !quote.exitRaw)) {
            await fail(row, quote.message);
            continue;
          }
          if (replacementOpen && (!replacementTarget || replacementLower == null || quote.prepared.position !== replacementTarget)) { await fail(row, "Nueva dirección no verificable; no se firmó."); continue; }
          if (replacementClose && !protectionExit && (!quote.exitRaw || quote.harvestRaw == null || !quote.quoteSymbol)) { await fail(row, "Cierre sin capital verificable; no se firmó."); continue; }
          // Leave time to persist and broadcast; an unfinished quote never authorizes signing.
          if (Date.now() >= (opts.deadline ?? Infinity)) break;
          const tx = VersionedTransaction.deserialize(Buffer.from(quote.prepared.transaction, "base64"));
          const keys = tx.message.staticAccountKeys.map(k => k.toBase58());
          const programs = [...new Set(tx.message.compiledInstructions.map(ix => keys[ix.programIdIndex] ?? ""))];
          const tokenIxs = tx.message.compiledInstructions.filter(ix => keys[ix.programIdIndex] === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
          const feeOnly = tokenIxs.length <= 1 && tokenIxs.every(ix => ix.data[0] === 12 && keys[ix.accountKeyIndexes[2] ?? -1] === AUTOPILOT_FEE_ATA);
          if (keys[0] !== e.wallet || tx.message.addressTableLookups.length || !feeOnly || (customPool && tokenIxs.length > 0) || !onlyAllowedPrograms(programs, isPro ? CUSTOM_PRO_PROGRAMS : AUTOPILOT_PROGRAMS)) { await fail(row, "Operación fuera de lo permitido; no se firmó."); continue; }
          const height = quote.prepared.lastValidBlockHeight;
          if (!Number.isSafeInteger(height) || height <= 0 || await connection.getBlockHeight("finalized") > height) { await fail(row, "Cotización vencida; se reintentará."); continue; }
          if ((isPro || customPool) && Date.now() >= quote.prepared.expiresAt) { await fail(row, "Cotización Pro vencida; se reintentará."); continue; }
          if (customPool) {
            const flagsNow = await db.from("system_service_status").select("service").in("service", [customPauseKey(p.address), customCompoundKey(p.address)]);
            const flagSet = new Set<string>(((flagsNow.data ?? []) as { service: string }[]).map(r => r.service));
            if (flagsNow.error || flagSet.has(customPauseKey(p.address))) { await fail(row, "Posición pausada o estado no verificable; no se firmó."); continue; }
            if ((!forced || feeHarvest) && (flagSet.has(customCompoundKey(p.address)) ? "compound" : "harvest") !== feeMode) { await fail(row, "El modo de comisiones cambió; se reintentará con el modo nuevo."); continue; }
          }
          if (isPro && !(await readProPermission(e.wallet_id, e.wallet, appSecret))) { await fail(row, "El permiso Pro no está activo; no se firmó."); continue; }
          if (replacementClose && !protectionExit) {
            // Persist the migration identity before signing; a closed source cannot vanish after interruption.
            await save(row, { replacement: newReplacement(customPool!, customNames.get(p.address) ?? "Posición propia", quote.quoteSymbol!, feeMode, quote.harvestRaw!) });
          }
          const out = await privyWalletRpc(e.wallet_id, { method: "signTransaction", chain_type: "solana", params: { transaction: quote.prepared.transaction, encoding: "base64" } }, { appSecret, seed });
          const signed = out.data?.signed_transaction;
          if (!signed) { await fail(row, "No se pudo firmar; se reintentará."); continue; }
          const signedTx = VersionedTransaction.deserialize(Buffer.from(signed, "base64"));
          const signatureBytes = signedTx.signatures[0];
          if (!signatureBytes || !signatureBytes.some(byte => byte !== 0) || !Buffer.from(signedTx.message.serialize()).equals(Buffer.from(tx.message.serialize()))) { await fail(row, "Firma no válida; no se envió."); continue; }
          // Recheck the lease after potentially slow signing. An old worker must never broadcast.
          const owns = await db.from("autopilot_enrollments").select("wallet").eq("wallet", e.wallet).eq("run_token", token).eq("enabled", true).gt("run_lock_until", new Date().toISOString()).maybeSingle();
          if (owns.error || !owns.data) break;
          const signature = bs58.encode(signatureBytes);
          if (useCross && cross) await cross.bind(signature, tx.message.recentBlockhash, height);
          // Net earnings always join the re-centred position; "wallet" survives only in receipts written before this rule.
          // Self-opened positions are the exception: their fees are harvested to the wallet (SOL or USDC).
          const harvested = customPool && !protectionExit ? quote.harvested : undefined;
          const destination = harvested ? "wallet" as const : "vault" as const;
          const notice: RebalanceNotice = harvested ? {
            destination,
            direction: quote.direction ?? null,
            gainsAddedUsd: harvested.usd != null ? 0 : null,
            gainsKeptUsd: harvested.usd ?? null,
            harvest: `${harvested.amount} ${harvested.symbol}`,
          } : {
            destination,
            direction: quote.direction ?? null,
            gainsAddedUsd: quote.gainsAddedUsd ?? null,
            gainsKeptUsd: quote.gainsAddedUsd != null ? 0 : null,
          };
          const gainsUsd = harvested ? harvested.usd : quote.gainsAddedUsd;
          await save(row, { state: "pending", ...(replacementOpen && row.replacement && replacementTarget && replacementLower != null ? { replacement: { ...row.replacement, phase: "opening" as const, target: replacementTarget, lower: replacementLower } } : {}), last_signature: signature, blockhash: tx.message.recentBlockhash, last_valid_block_height: height, submitted_at: new Date().toISOString(), last_gains_usd: gainsUsd != null ? Number(gainsUsd) : null, gains_destination: destination, pending_harvest_raw: customPool && row.protection?.enabled && !protectionExit && sweepAmount === null && (feeMode === "harvest" || stepHarvest !== null) ? quote.harvestRaw ?? null : null, pending_exit_raw: protectionExit ? quote.exitRaw ?? null : null,
          ...(sweepAmount !== null ? { surplus_raw: null, pending_sweep_raw: sweepAmount.toString(), provisional_surplus_raw: null } : customPool && isPro ? { provisional_surplus_raw: quote.surplusRaw && quote.surplusUsd && Number(quote.surplusUsd) >= CUSTOM_SURPLUS_MIN_USD ? quote.surplusRaw : null, pending_sweep_raw: null } : {}), ...(stepHarvest !== null && row.protection && stepTakeProfit(row.protection) ? { protection: { ...row.protection, takeProfit: { ...stepTakeProfit(row.protection)!, pendingLevel: stepHarvest } } } : {}), last_result: (replacementOpen ? "Rango: apertura enviada; confirmando…" : replacementClose && !protectionExit ? "Rango: cierre enviado; confirmando…" : protectionExit ? "Protección: salida enviada; confirmando…" : stepHarvest !== null ? "Take Profit: cosecha enviada; confirmando…" : feeHarvest ? `${CUSTOM_FEE_HARVEST_RESULT}: enviada; confirmando…` : "Enviada; confirmando…") + autopilotReceiptTag({ vaultId: p.vaultId, ...notice }) });
          // Signature and validity are durable BEFORE sending; ambiguous sends stay pending.
          const bytes = Buffer.from(signed, "base64");
          await connection.sendRawTransaction(bytes, { skipPreflight: false, maxRetries: 3 }).catch(() => undefined);
          for (let i = 0; i < 4; i++) {
            // Pending receipts are already durable and reconciled on the next pass.
            if (Date.now() >= (opts.deadline ?? Infinity)) break;
            const outcome = await reconcilePilotReceipt(connection, row);
            if (outcome === "confirmed") { await confirmed(row, quote.valueUsd); break; }
            if (outcome === "failed" || outcome === "expired") { await fail(row, "Operación no completada; se reintentará."); break; }
            if (outcome === "unknown") break;
            if (i < 3) {
              await new Promise(r => setTimeout(r, 1500));
              // Same bytes = same signature, never another operation while this one is live.
              if (await connection.getBlockHeight("finalized") <= height) await connection.sendRawTransaction(bytes, { skipPreflight: false, maxRetries: 0 }).catch(() => undefined);
            }
          }
        } catch {
          // Once persisted as pending, an interruption cannot turn it into a fresh operation.
          if (states.get(row.position)?.state !== "pending") await fail(row, "No se pudo completar la preparación; se reintentará.");
        }
      }
    } catch { /* durability/provider failures stop only this wallet's current work */ }
    finally { await db.from("autopilot_enrollments").update({ run_token: null, run_lock_until: null }).eq("wallet", e.wallet).eq("run_token", token); }
  }
  return done;
}
