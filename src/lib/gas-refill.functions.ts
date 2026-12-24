import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { usedPools, activationKindFor, type ActivationKind, gasRefillInput, playNeedsActivation, refillCharge, refillLamports, vaultRefillLamports, treasuryCanRefill } from "@/lib/gas-refill";
import { STRATEGY_LIVE_ENABLED, strategyActivationFees, strategyReserveTarget } from "@/lib/strategies";

const UNAVAILABLE = "La recarga automática no está disponible en este momento. Ya avisamos al equipo; inténtalo de nuevo más tarde. No se movió dinero.";
let lastTreasuryAlert = 0;

/** Older vault activity than the cached history: page back through the finalized history (decoded pages are cached) until the vault shows up. Memoized 10 min per wallet so 20 s quote refreshes do not repeat the scan. */
const scanMemo = new Map<string, { at: number; pools: string[]; done: boolean }>();
async function deepUsedPools(key: string, wallet: string, pool: string, maxPages = 8): Promise<string[]> {
  const hit = scanMemo.get(wallet);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.pools;
  const { readMeteoraHistory } = await import("@/lib/meteora-history.server");
  const pools = new Set<string>();
  let before: string | undefined, done = false;
  for (let i = 0; i < maxPages; i++) {
    const page = await readMeteoraHistory(key, wallet, before);
    for (const p of usedPools(page.records)) pools.add(p);
    if (pools.has(pool) || !page.next) { done = true; break; }
    before = page.next;
  }
  const out = [...pools];
  if (scanMemo.size > 500) scanMemo.clear();
  scanMemo.set(wallet, { at: Date.now(), pools: out, done });
  return out;
}

/** `ready`: nothing to refill, the wallet already holds the reserve (not a failed quote). */
type Fail = { success: false; error: string; ready?: true };

/** Prepares a one-tap network-reserve refill paid in USDC; the treasury pays the network fee so it works even at zero SOL. */
export const prepareGasRefill = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => gasRefillInput.parse(d))
  .handler(async ({ data, context }): Promise<{ success: true; transaction: string | null; lamports: string; chargeMicro: string; extraVault?: boolean; feeMicro?: string; first?: boolean; lastValidBlockHeight?: number; refundable?: boolean } | Fail> => {
    if (data.strategy && !data.quoteOnly && !STRATEGY_LIVE_ENABLED) return { success: false, error: "La activación combinada aún no está disponible. Puedes depositar en cada bóveda por separado." };
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"];
    const secret = process.env["AFFILIATE_PAYOUT_SECRET_KEY"];
    if (!key || !secret) return { success: false, error: "La recarga de reserva no está disponible ahora. Inténtalo de nuevo en unos minutos." };
    try {
      const { PublicKey } = await import("@solana/web3.js");
      const { heliusConnection } = await import("@/lib/solana-read.server");
      const connection = heliusConnection(key);
      const owner = new PublicKey(data.wallet);
      // Independent verified reads share this request only; a failed position read still blocks the quote.
      const [balance, verifiedPositions] = await Promise.all([
        connection.getBalance(owner, "confirmed"),
        data.activation && data.vault && !data.play && !data.strategy
          ? import("@/lib/dlmm.server").then(({ readDlmmPositions }) => readDlmmPositions(connection, owner))
          : Promise.resolve(undefined),
      ]);
      const sol = BigInt(balance);
      if (data.play && !playNeedsActivation(sol)) return { success: false, error: "Tu reserva para operaciones ya está bien.", ready: true };
      let lamports = refillLamports(sol, data.activation ? "vault" : (data.target ?? "standard"));
      // Verify the exact destination on-chain for both quote and signed refill; never trust a client position flag.
      let openVaultIds: string[] | undefined;
      if (data.activation && data.vault && !data.play && !data.strategy) {
        openVaultIds = (verifiedPositions ?? [])
          .filter((p) => !p.locked).map((p) => p.vaultId);
        lamports = vaultRefillLamports(sol, openVaultIds.includes(data.vault));
      }
      // Combined strategies need one quote for both openings, not two account activations.
      let strategyFee: bigint | null = null;
      if (data.strategy) {
        const { readRealWallet } = await import("@/lib/solana-read.server");
        const facts = await readRealWallet(key, data.wallet);
        if (!facts.positionsComplete) return { success: false, error: "No se pudieron verificar tus bóvedas. Inténtalo de nuevo." };
        const { VAULTS, findVault } = await import("@/lib/vaults");
        const btc = VAULTS.find((v) => v.id === "btc"), trump = VAULTS.find((v) => v.id === "trump");
        if (!btc || !trump) throw new Error("strategy pools");
        // Read full bounded history and fail closed rather than charge from incomplete facts.
        const { readMeteoraHistory } = await import("@/lib/meteora-history.server");
        const past = new Set(facts.positions.flatMap((p) => VAULTS.filter((v) => v.id === p.vaultId).map((v) => v.pool)));
        let before: string | undefined, complete = past.has(btc.pool) && past.has(trump.pool);
        for (let i = 0; i < 40 && !complete; i++) {
          const page = await readMeteoraHistory(key, data.wallet, before);
          if (page.missing > 0) return { success: false, error: "No se pudo completar la verificación del historial. Inténtalo de nuevo." };
          for (const pool of usedPools(page.records)) past.add(pool);
          if (!page.next || (past.has(btc.pool) && past.has(trump.pool))) { complete = true; break; }
          before = page.next;
        }
        if (!complete) return { success: false, error: "No se pudo completar la verificación del historial. Inténtalo de nuevo." };
        strategyFee = strategyActivationFees(facts.positions.length > 0, [...past], [btc.pool, trump.pool]);
        const target = strategyReserveTarget(facts.positions.map((p) => p.vaultId));
        lamports = target > sol ? target - sol : 0n;
      }
      if (lamports <= 0n && strategyFee === 0n) return { success: true, transaction: null, lamports: "0", chargeMicro: "0", feeMicro: "0" };
      if (lamports <= 0n && strategyFee === null) return { success: false, error: "Tu reserva para operaciones ya está bien.", ready: true };
      const { FEE_WALLET } = await import("@/lib/fees");
      const { TREASURY_SOL_LOW } = await import("@/lib/treasury-reserve");
      const SOL = "So11111111111111111111111111111111111111112", USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
      const [treasuryBalance, market, emptyHistory] = await Promise.all([
        connection.getBalance(new PublicKey(FEE_WALLET), "confirmed"),
        (async () => {
          if (lamports <= 0n) return 0n;
          const q = await fetch(`https://lite-api.jup.ag/swap/v1/quote?inputMint=${SOL}&outputMint=${USDC}&amount=${lamports}&slippageBps=50`, { signal: AbortSignal.timeout(20_000) });
          if (!q.ok) throw new Error("quote");
          const out = ((await q.json()) as { outAmount?: string }).outAmount;
          if (!out || !/^\d+$/.test(out)) throw new Error("quote amount");
          return BigInt(out);
        })(),
        // Only a successful on-chain empty history permits skipping the costly historical scan.
        // Zero balance or a client-supplied account age is not proof of a new wallet.
        data.quoteOnly && data.activation && !data.strategy && openVaultIds?.length === 0
          ? connection.getSignaturesForAddress(owner, { limit: 1 }, "finalized").then((rows) => rows.length === 0).catch(() => false)
          : Promise.resolve(false),
      ]);
      const treasury = BigInt(treasuryBalance);
      if (!treasuryCanRefill(treasury, lamports, TREASURY_SOL_LOW)) {
        if (Date.now() - lastTreasuryAlert > 30 * 60_000) {
          lastTreasuryAlert = Date.now();
          try { const tg = await import("@/lib/telegram.server"); await tg.treasuryAlert(`⚠️ <b>Recarga de reserva bloqueada</b>\nUn usuario necesita ${(Number(lamports) / 1e9).toFixed(4)} SOL y la tesorería solo tiene ${(Number(treasury) / 1e9).toFixed(4)} SOL. Recarga la tesorería.`); } catch { /* best-effort */ }
        }
        return { success: false, error: UNAVAILABLE };
      }
      // Every reserve delivery pays the same price (market value + treasury margin); there is no activation fee.
      // The kind only tells the client whether this is the account's first vault, to choose its card and copy.
      let kind: ActivationKind = "new";
      if (data.activation && !data.strategy && !emptyHistory) {
        let past: string[] = [];
        if (!openVaultIds) {
          try { const { readDlmmPositions } = await import("@/lib/dlmm.server"); openVaultIds = (await readDlmmPositions(heliusConnection(key), new PublicKey(data.wallet))).map((p) => p.vaultId); } catch { openVaultIds = []; }
        }
        const open = openVaultIds.length > 0;
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: rows } = await supabaseAdmin.from("vault_tx_cache").select("records").eq("wallet", data.wallet).limit(2000);
          past = usedPools((rows ?? []).flatMap((r) => Array.isArray(r.records) ? (r.records as { kind?: string; pool?: string }[]) : []));
        } catch { past = []; }
        const { VAULTS, findVault } = await import("@/lib/vaults");
        // A vault open right now is already opened: adding money to it never pays activation.
        const verifiedOpenIds = openVaultIds;
        past = [...new Set([...past, ...VAULTS.filter((v) => verifiedOpenIds.includes(v.id)).map((v) => v.pool)])];
        const pool = data.vault ? findVault(data.vault)?.pool : undefined;
        kind = activationKindFor(open, past, pool, !!data.migrate);
        if (kind !== "reopen" && pool) {
          try { past = [...new Set([...past, ...(await deepUsedPools(key, data.wallet, pool))])]; kind = activationKindFor(open, past, pool, !!data.migrate); } catch { /* keep the cached decision */ }
        }
      }
      const extraVault = false;
      const charge = lamports > 0n ? refillCharge(market) : 0n;
      const feeMicro = "0";
      const first = !!data.activation && !data.strategy && kind === "new";
      const refundable = false;
      if (data.quoteOnly) return { success: true, transaction: null, lamports: lamports.toString(), chargeMicro: charge.toString(), extraVault, feeMicro, first, refundable };
      const { buildGasRefill } = await import("@/lib/affiliate.server");
      let lastValidBlockHeight = 0;
      const transaction = await buildGasRefill(key, secret, FEE_WALLET, data.wallet, lamports, charge, (height) => { lastValidBlockHeight = height; });
      return { success: true, transaction, lamports: lamports.toString(), chargeMicro: charge.toString(), extraVault, feeMicro, first, lastValidBlockHeight, refundable };
    } catch (e) {
      console.error("gas refill failed", e instanceof Error ? e.message : "unknown");
      return { success: false, error: "No se pudo preparar la recarga. Revisa que tengas suficientes dólares disponibles e inténtalo de nuevo." };
    }
  });
