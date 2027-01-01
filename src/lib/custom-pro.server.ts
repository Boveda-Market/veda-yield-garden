import { PublicKey, type Connection } from "@solana/web3.js";
import { AccountLayout, TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync, getExtensionTypes, getMint } from "@solana/spl-token";
import { address } from "@solana/kit";
import { loadDlmmProSdk } from "./dlmm-pro-sdk.server";
import { DLMM_PRO_PROGRAM, customQuote, customTokenSafe, isCustomAutopilotWallet, type CustomBlock, type CustomPosition, type CustomQuote } from "./custom-positions";
import { CUSTOM_PRO_MAX_RANGES, proInRange } from "./custom-pro";
import { USDC_MINT } from "./solana-data";
import { token2022ExtensionsSafe } from "./dlmm.server";

import type { Pool as ProPool } from "@meteora-ag/dlmm-pro-sdk";

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
const program = () => new PublicKey(DLMM_PRO_PROGRAM);

/** Bounded discovery by NFT holdings, never a scan of everybody's Pro positions. */
export async function readProPositions(connection: Connection, wallet: PublicKey, labels = false): Promise<CustomPosition[]> {
  if (!isCustomAutopilotWallet(wallet.toBase58())) return [];
  const sdk = await loadDlmmProSdk();
  const accounts = await connection.getTokenAccountsByOwner(wallet, { programId: TOKEN_2022_PROGRAM_ID });
  const nfts = accounts.value.filter(a => {
    const d = AccountLayout.decode(a.account.data);
    return d.owner.equals(wallet) && d.amount === 1n && d.state === 1 && a.pubkey.equals(getAssociatedTokenAddressSync(d.mint, wallet, false, TOKEN_2022_PROGRAM_ID));
  });
  if (nfts.length > 40) throw new Error("Demasiados activos para completar la lectura Pro de forma segura.");
  const out: CustomPosition[] = [];
  for (const nft of nfts) {
    const d = AccountLayout.decode(nft.account.data);
    const position = new PublicKey(await sdk.derivePosition(address(d.mint.toBase58())));
    const info = await connection.getAccountInfo(position);
    if (!info?.owner.equals(program())) continue;
    const pa = sdk.getPositionArrayDecoder().decode(info.data);
    if (pa.nftMint !== d.mint.toBase58()) continue;
    const nm = await getMint(connection, d.mint, "confirmed", TOKEN_2022_PROGRAM_ID);
    if (nm.decimals !== 0 || nm.supply !== 1n) continue;
    const pi = await connection.getAccountInfo(new PublicKey(pa.pool));
    if (!pi?.owner.equals(program())) continue;
    const pool = sdk.getPoolDecoder().decode(pi.data);
    const positions = sdk.decodePositionsFromData(info.data, sdk.isSupportExtension(pool.extensions, sdk.PoolExtension.LiquidityMining));
    if (!positions.some(p => p.unlockedLiquidity + p.permanentLockedLiquidity + p.vestingLiquidity > 0n)) continue;
    const check = await proPoolCheck(connection, pool, positions);
    if (!check.blocked && positions.length > CUSTOM_PRO_MAX_RANGES) check.blocked = "pro";
    let pair = `${short(pool.tokenXMint)} / ${check.quote ?? "?"}`;
    if (labels) {
      const { pairLabel } = await import("./custom-positions.server");
      pair = await pairLabel(pa.pool, pool.tokenXMint, check.quote);
    }
    out.push({ position: position.toBase58(), pool: pa.pool, program: "dlmm-pro", pair, quote: check.quote,
      outOfRange: !proInRange(pool.tickCurrentId, positions), paused: false,
      ...(check.blocked ? { blocked: check.blocked } : {}) });
  }
  return out;
}

type ProSlot = { permanentLockedLiquidity: bigint; vestingLiquidity: bigint };
export async function proPoolCheck(connection: Connection, pool: ProPool, positions: readonly ProSlot[]): Promise<{ quote: CustomQuote | null; blocked?: CustomBlock }> {
  const quote = customQuote(pool.tokenXMint, pool.tokenYMint, USDC_MINT);
  const blocked = (b: CustomBlock) => ({ quote, blocked: b });
  if (!quote) return blocked("quote");
  if (pool.poolStatus !== 0) return blocked("status");
  if ((pool.extensions & 1) !== 0) return blocked("rewards");
  if (positions.some(p => p.permanentLockedLiquidity > 0n || p.vestingLiquidity > 0n)) return blocked("locked");
  const [x, y] = await connection.getMultipleAccountsInfo([new PublicKey(pool.tokenXMint), new PublicKey(pool.tokenYMint)]);
  if (!x || !y || !y.owner.equals(TOKEN_PROGRAM_ID) || ![TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID].some(p => p.equals(x.owner))) return blocked("token");
  const mint = await getMint(connection, new PublicKey(pool.tokenXMint), "confirmed", x.owner);
  if (!customTokenSafe({ freezeAuthority: mint.freezeAuthority !== null, mintAuthority: mint.mintAuthority !== null, token2022: x.owner.equals(TOKEN_2022_PROGRAM_ID), extensionsSafe: token2022ExtensionsSafe(getExtensionTypes(mint.tlvData)) })) return blocked("token");
  return { quote };
}

/** A signer upgrade may remove only this one known Autopilot signer, never somebody else's delegation. */
export async function proGrantPlan(walletId: string, wallet: string, secret: string): Promise<{ replace: boolean; granted: boolean }> {
  if (!isCustomAutopilotWallet(wallet)) throw new Error("No disponible para esta billetera.");
  const { PRIVY_APP_ID, AUTOPILOT_SIGNER_ID } = await import("./privy-signer");
  const { proPermission } = await import("./custom-pro");
  const res = await fetch(`https://api.privy.io/v1/wallets/${encodeURIComponent(walletId)}`, { headers: { Authorization: `Basic ${btoa(`${PRIVY_APP_ID}:${secret}`)}`, "privy-app-id": PRIVY_APP_ID }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error("No se pudo verificar el permiso actual.");
  const body = (await res.json()) as { address?: string; additional_signers?: Array<{ signer_id?: string; override_policy_ids?: string[] }> };
  if (body.address !== wallet || !Array.isArray(body.additional_signers)) throw new Error("No se pudo verificar el permiso actual.");
  if (proPermission(wallet, body.additional_signers, AUTOPILOT_SIGNER_ID)) return { replace: false, granted: true };
  if (body.additional_signers.length === 0) return { replace: false, granted: false };
  if (body.additional_signers.length !== 1 || body.additional_signers[0]?.signer_id !== AUTOPILOT_SIGNER_ID) throw new Error("Esta billetera tiene otros permisos que no se pueden reemplazar aquí.");
  return { replace: true, granted: false };
}
