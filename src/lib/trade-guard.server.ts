import { FEE_WALLET } from "@/lib/fees";
import { tradeBlockReason, walletReadAllowed, type LinkedWallet } from "@/lib/trade-guard";
import { advancedSetup, advancedSetupPending } from "@/lib/advanced-wallet";

const APP_ID = "cmw6ftcf900ge0hl0jyw3rc75";
const TTL = 5 * 60_000;
const cache = new Map<string, { accounts: LinkedWallet[]; at: number }>();

async function linkedWallets(privyUserId: string, fresh = false): Promise<LinkedWallet[]> {
  return (await linkedAccounts(privyUserId, fresh)).filter((a) => a.type === "wallet");
}

async function linkedAccounts(privyUserId: string, fresh = false): Promise<LinkedWallet[]> {
  const hit = cache.get(privyUserId);
  if (!fresh && hit && Date.now() - hit.at < TTL) return hit.accounts;
  const secret = process.env["PRIVY_APP_SECRET"];
  if (!secret) throw new Error("Las operaciones están en pausa mientras se configura la verificación de billeteras.");
  const res = await fetch(`https://api.privy.io/v1/users/${encodeURIComponent(privyUserId)}`, {
    headers: { Authorization: `Basic ${btoa(`${APP_ID}:${secret}`)}`, "privy-app-id": APP_ID },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error("No se pudo verificar tu billetera. Inténtalo de nuevo.");
  const body = (await res.json()) as { linked_accounts?: LinkedWallet[] };
  const accounts = body.linked_accounts ?? [];
  cache.set(privyUserId, { accounts, at: Date.now() });
  return accounts;
}

export const ACTIVATION_REQUIRED = "Para depositar con tu propia billetera, primero activa tu cuenta: conecta su llave y vincula tu email desde Billetera.";

/** Deposit-only gate for accounts that came in with their own wallet: key connected and email linked. Exits and harvests never call it. */
export async function assertAdvancedActivated(privyUserId: string, wallet: string) {
  const read = async (fresh: boolean) => advancedSetup(wallet, (await linkedAccounts(privyUserId, fresh)).map((a) => ({
    type: a.type, address: a.address,
    embedded: a.chain_type === "solana" && (a.wallet_client_type === "privy" || a.wallet_client_type === "privy-v2" || a.connector_type === "embedded"),
    imported: a.imported === true,
  })));
  let setup = await read(false);
  // The person may have finished activating seconds ago: re-read once before refusing.
  if (advancedSetupPending(setup)) setup = await read(true);
  if (advancedSetupPending(setup)) throw new Error(ACTIVATION_REQUIRED);
}

/** Server-side trading gate: only the caller's own Privy embedded wallet may operate; the treasury never trades. */
export async function assertTradingWallet(privyUserId: string, wallet: string) {
  if (wallet === FEE_WALLET) throw new Error("Modo operador: la wallet de tesorería no puede operar en Bóveda Market.");
  let reason = tradeBlockReason(wallet, FEE_WALLET, await linkedWallets(privyUserId));
  // A wallet created moments ago may be missing from a cached list: re-read once before refusing.
  if (reason && reason !== "treasury") { try { reason = tradeBlockReason(wallet, FEE_WALLET, await linkedWallets(privyUserId, true)); } catch { /* keep */ } }
  if (reason === "treasury") throw new Error("Modo operador: la wallet de tesorería no puede operar en Bóveda Market.");
  if (reason === "external") { const { externalWalletsBlocked } = await import("@/lib/wallet-policy.server"); if (!(await externalWalletsBlocked())) return; }
  if (reason) throw new Error("Modo solo consulta: para operar, entra con Google, email o passkey y usa tu billetera protegida de Bóveda Market.");
}

export const READ_DENIED = "Solo puedes consultar tus propias billeteras.";
const readable = new Map<string, number>();

/** Server-side read gate: private-provider lookups only for wallets the caller owns (linked or proved), or for the operator. */
export async function assertReadableWallet(privyUserId: string, wallet: string) {
  const key = `${privyUserId}:${wallet}`;
  const at = readable.get(key);
  if (at && Date.now() - at < TTL) return;
  // Operator read-only access (fixed server-side allowlist): balances only, never signing.
  { const { OPERATOR_PRIVY_IDS } = await import("./operators"); if (OPERATOR_PRIVY_IDS.includes(privyUserId)) { readable.set(key, Date.now()); return; } }
  let linked: LinkedWallet[] = [];
  try { linked = await linkedWallets(privyUserId); } catch { /* fall back to proved wallets */ }
  // A wallet created moments ago may be missing from a cached list: re-read once before refusing.
  if (!walletReadAllowed(wallet, linked, [], FEE_WALLET)) { try { linked = await linkedWallets(privyUserId, true); } catch { /* keep */ } }
  let ok = walletReadAllowed(wallet, linked, [], FEE_WALLET);
  if (!ok) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("verified_wallets").select("wallet").eq("privy_user_id", privyUserId).in("wallet", [wallet, FEE_WALLET]);
    ok = walletReadAllowed(wallet, linked, (data ?? []).map((r) => r.wallet), FEE_WALLET);
  }
  if (!ok) throw new Error(READ_DENIED);
  readable.set(key, Date.now());
  if (readable.size > 5000) readable.delete(readable.keys().next().value!);
}

let operatorWallets: { set: Set<string>; at: number } | null = null;
/** True only for wallets linked to an operator account (never the treasury). Fail-closed; keeps the last verified list if a refresh fails. */
export async function isOperatorWallet(wallet: string) {
  if (wallet === FEE_WALLET) return false;
  if (!operatorWallets || Date.now() - operatorWallets.at > TTL) {
    try {
      const { OPERATOR_PRIVY_IDS } = await import("./operators");
      const lists = await Promise.all(OPERATOR_PRIVY_IDS.map((id) => linkedWallets(id)));
      operatorWallets = { set: new Set(lists.flat().flatMap((a) => (a.address ? [a.address] : []))), at: Date.now() };
    } catch { /* keep the last verified list */ }
  }
  return operatorWallets?.set.has(wallet) ?? false;
}

const giftedPilots = new Set<string>();
/**
 * Operator pilot vaults open for operator wallets and for a wallet that received that exact vault as a confirmed gift.
 * Fail-closed: an unreadable record means no access. A confirmed gift never un-claims, so only positive answers are remembered.
 */
export async function pilotVaultAccess(wallet: string, vaultId: string) {
  if (wallet === FEE_WALLET) return false;
  if (await isOperatorWallet(wallet)) return true;
  const key = `${vaultId}:${wallet}`;
  if (giftedPilots.has(key)) return true;
  try {
    const [{ supabaseAdmin }, { giftOpensVault }] = await Promise.all([import("@/integrations/supabase/client.server"), import("./gift-vaults")]);
    const { data, error } = await supabaseAdmin.from("vault_gifts").select("status").eq("claimed_wallet", wallet).eq("vault_id", vaultId).eq("status", "claimed").limit(1);
    if (error || !(data ?? []).some((row) => giftOpensVault(row.status))) return false;
  } catch { return false; }
  if (giftedPilots.size > 5000) giftedPilots.clear();
  giftedPilots.add(key);
  return true;
}

/** Pilot vaults this wallet may open (operator, or recipient of a confirmed gift), so its Bóvedas list can show them; empty for everyone else. */
export async function openPilotVaults(wallet: string): Promise<string[]> {
  const { OPERATOR_PILOT_POOLS } = await import("./solana-data");
  const allowed = await Promise.all(OPERATOR_PILOT_POOLS.map((pool) => pilotVaultAccess(wallet, pool.id)));
  return OPERATOR_PILOT_POOLS.filter((_, i) => allowed[i] === true).map((pool) => pool.id);
}
