import type { QueryClient, QueryKey } from "@tanstack/react-query";
import type { RealWalletResult } from "@/lib/solana-data";

const WALLET_READS = new Set(["my-wallet", "real-solana", "my-wallet-tokens", "meteora-history", "wallet-activity", "predict-positions", "predict-refunds", "strategy-pairs", "start-guide", "coin-arrival", "activation-quote"]);
export const BALANCE_COVER_MS = 60_000;
const RETRY_WINDOW_MS = 300_000;
export type BalancePosition = { address: string; vaultId: string };
export function isBalanceRead(key: QueryKey, wallet: string): boolean {
  return typeof key[0] === "string" && WALLET_READS.has(key[0]) && key[1] === wallet;
}
function walletData(value: unknown) {
  const result = value as RealWalletResult | undefined;
  return result?.success && result.data.positionsComplete ? result.data : null;
}
function positionAmounts(p: { tokenAmount: string | null; usdcAmount: string | null }) {
  return `${p.tokenAmount}:${p.usdcAmount}`;
}
function financialStamp(value: unknown): string | null {
  const data = walletData(value);
  return data ? JSON.stringify([data.usdc, data.sol, data.positions.map((p) => [p.address, positionAmounts(p)]).sort()]) : null;
}

/** One client-owned, bounded read-only coordinator. No signing, sending, cache clearing or page reload. */
export class BalanceRefresh {
  private wallet: string | null = null;
  private generation = 0;
  private pending = false;
  private delayed = false;
  private running = false;
  private cycleId = 0;
  private coveredAt = 0;
  private operationAt = 0;
  private baseline: RealWalletResult | undefined;
  private expected: BalancePosition | undefined;
  private views = new Map<string, boolean>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private listeners = new Set<() => void>();
  constructor(private client: QueryClient) {}
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  snapshot = () => this.pending;
  delayedSnapshot = () => this.delayed;
  private emit() { this.listeners.forEach((listener) => listener()); }
  private setPending(value: boolean) { if (value !== this.pending) { this.pending = value; this.emit(); } }
  private setDelayed(value: boolean) { if (value !== this.delayed) { this.delayed = value; this.emit(); } }
  setWallet(wallet: string | null) {
    if (wallet === this.wallet) return;
    ++this.generation; ++this.cycleId;
    this.timers.forEach(clearTimeout); this.timers.clear();
    this.wallet = wallet; this.running = false; this.baseline = undefined; this.expected = undefined;
    this.operationAt = 0; this.views.clear(); this.setPending(false); this.setDelayed(false);
  }
  setViewPending(wallet: string, view: string, pending: boolean | null) {
    if (wallet !== this.wallet) return;
    if (pending === null) this.views.delete(view); else this.views.set(view, pending);
  }
  /** Called by the existing central transaction hook before invalidation; retain the old complete read as evidence. */
  transaction(wallet: string) {
    if (wallet !== this.wallet) return;
    this.baseline = this.client.getQueryData<RealWalletResult>(["real-solana", wallet]);
    this.operationAt = Date.now(); this.expected = undefined;
    this.refresh(wallet);
  }
  expectPosition(wallet: string, position: BalancePosition) {
    if (wallet === this.wallet) this.expected = position;
  }
  private later(callback: () => void, ms: number) {
    const timer = setTimeout(() => { this.timers.delete(timer); callback(); }, ms);
    this.timers.add(timer);
  }
  private ready(wallet: string): boolean {
    if ([...this.views.values()].some(Boolean)) return false;
    const active = this.client.getQueryCache().findAll({ predicate: (q) => isBalanceRead(q.queryKey, wallet) && q.isActive() });
    // An empty list during navigation is not evidence that the destination finished loading.
    if (!active.some((q) => q.queryKey[0] === "real-solana" || q.queryKey[0] === "my-wallet")) return false;
    if (!active.every((q) => {
      const result = q.state.data as { success?: boolean } | undefined;
      return q.state.status === "success" && q.state.fetchStatus === "idle" && !q.state.isInvalidated && q.state.dataUpdatedAt >= this.coveredAt && result?.success !== false;
    })) return false;
    const real = active.find((q) => q.queryKey[0] === "real-solana");
    const data = walletData(real?.state.data);
    const checkedAt = data ? Date.parse(data.checkedAt) : NaN;
    if (real && (!data || !Number.isFinite(checkedAt) || checkedAt < Math.max(this.operationAt, this.coveredAt))) return false;
    if (this.expected) {
      if (!data) return false;
      const next = data.positions.find((p) => p.address === this.expected?.address && p.vaultId === this.expected?.vaultId);
      if (!next) return false;
      const before = walletData(this.baseline)?.positions.find((p) => p.address === next.address);
      if (before && positionAmounts(before) === positionAmounts(next)) return false;
    } else if (real && this.operationAt && financialStamp(this.baseline) != null && financialStamp(real.state.data) === financialStamp(this.baseline)) {
      // A quick successful response can still contain the pre-operation balances.
      return false;
    }
    return true;
  }
  refresh(wallet: string, cover = false) {
    if (wallet !== this.wallet) return;
    const generation = this.generation;
    const current = () => generation === this.generation && wallet === this.wallet;
    if (cover && !this.pending) {
      this.coveredAt = Date.now(); this.setDelayed(false); this.setPending(true);
      const coveredAt = this.coveredAt;
      // Independent deadline, including a request that never responds. Duplicate receipt dismissals do not extend it.
      this.later(() => {
        if (current() && this.pending && coveredAt === this.coveredAt) { this.setPending(false); this.setDelayed(true); }
      }, BALANCE_COVER_MS);
    }
    const read = async () => {
      if (!current()) return;
      await this.client.invalidateQueries({ predicate: (q) => isBalanceRead(q.queryKey, wallet), refetchType: "active" }, { cancelRefetch: false }).catch(() => {});
      const coveredAt = this.coveredAt;
      // Let React commit the new position, prices and summary readiness before exposing the destination.
      this.later(() => {
        if (current() && coveredAt === this.coveredAt && (this.pending || this.delayed) && Date.now() - coveredAt >= 1500 && this.ready(wallet)) {
          this.setPending(false); this.setDelayed(false); this.expected = undefined; this.baseline = undefined; this.operationAt = 0;
          this.running = false; ++this.cycleId;
        }
      }, 100);
    };
    if (this.running) { void read(); return; }
    this.running = true;
    const cycleId = ++this.cycleId;
    const started = Date.now();
    const tick = () => {
      if (!current() || cycleId !== this.cycleId) return;
      // Silent receipt prefetch stays short; a visible or delayed synchronization keeps checking up to five minutes.
      if (!this.pending && !this.delayed && Date.now() - started > 10_000) { this.running = false; return; }
      void read(); // Do not let one stalled request prevent later checks or the cover deadline.
      if (Date.now() - started < RETRY_WINDOW_MS) this.later(tick, Date.now() - started < BALANCE_COVER_MS ? 2500 : 10_000);
      else this.running = false;
    };
    void read(); this.later(tick, 1500);
  }
}

/** Central rule: every signed operation starts only fresh reads, never repeats a payment. */
export function refreshAfterTransaction(client: QueryClient, wallet: string | null | undefined) {
  if (wallet) balanceRefresh(client).transaction(wallet);
}
const coordinators = new WeakMap<QueryClient, BalanceRefresh>();
export function balanceRefresh(client: QueryClient): BalanceRefresh {
  let coordinator = coordinators.get(client);
  if (!coordinator) { coordinator = new BalanceRefresh(client); coordinators.set(client, coordinator); }
  return coordinator;
}
