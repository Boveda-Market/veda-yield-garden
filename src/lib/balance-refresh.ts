import type { QueryClient, QueryKey } from "@tanstack/react-query";

const WALLET_READS = new Set(["my-wallet", "real-solana", "my-wallet-tokens", "meteora-history", "wallet-activity", "predict-positions", "predict-refunds", "strategy-pairs", "start-guide", "coin-arrival", "activation-quote"]);
export function isBalanceRead(key: QueryKey, wallet: string): boolean {
  return typeof key[0] === "string" && WALLET_READS.has(key[0]) && key[1] === wallet;
}

/** Read-only, client-owned coordinator. Never signs, sends, clears balances or reloads the page. */
export class BalanceRefresh {
  private wallet: string | null = null;
  private generation = 0;
  private pending = false;
  private coverId = 0;
  private running = false;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private listeners = new Set<() => void>();
  constructor(private client: QueryClient) {}
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  snapshot = () => this.pending;
  private setPending(value: boolean) { if (value === this.pending) return; this.pending = value; this.listeners.forEach((listener) => listener()); }
  setWallet(wallet: string | null) {
    if (wallet === this.wallet) return;
    ++this.generation;
    ++this.coverId;
    this.timers.forEach(clearTimeout); this.timers.clear();
    this.wallet = wallet; this.running = false; this.setPending(false);
  }
  private later(callback: () => void, ms: number) {
    const timer = setTimeout(() => { this.timers.delete(timer); callback(); }, ms);
    this.timers.add(timer);
  }
  refresh(wallet: string, cover = false) {
    if (wallet !== this.wallet) return;
    if (cover && !this.pending) {
      this.setPending(true);
      const generation = this.generation;
      const coverId = ++this.coverId;
      this.later(() => { if (generation === this.generation && coverId === this.coverId) this.setPending(false); }, 6000);
    }
    const generation = this.generation;
    const current = () => generation === this.generation && wallet === this.wallet;
    const read = async () => {
      if (!current()) return;
      // Inactive screens become stale and read on navigation; only mounted readers run now.
      // Preserve an in-flight read rather than cancelling its request. Later passes see propagation.
      await this.client.invalidateQueries({ predicate: (q) => isBalanceRead(q.queryKey, wallet), refetchType: "active" }, { cancelRefetch: false }).catch(() => {});
    };
    const release = () => {
      if (!current()) return;
      const active = this.client.getQueryCache().findAll({ predicate: (q) => isBalanceRead(q.queryKey, wallet) && q.isActive() });
      const ready = active.every((q) => {
        const data = q.state.data as { success?: boolean; data?: { positionsComplete?: boolean } } | undefined;
        return q.state.status === "success" && q.state.fetchStatus === "idle" && data?.success !== false && (q.queryKey[0] !== "real-solana" || data?.data?.positionsComplete === true);
      });
      if (ready) this.setPending(false);
    };
    // Closing a receipt after its initial read must still receive a new, bounded cover pass.
    if (this.running) { if (cover) this.later(() => { void read().then(release); }, 1500); return; }
    this.running = true;
    void read();
    this.later(() => { void read().then(release); }, 1500);
    this.later(() => { void read(); }, 5000);
    this.later(() => { if (current()) this.running = false; void read(); }, 10000);
  }
}

/** Central rule: every signed operation passes here, so no screen can leave old balances behind. Reads only. */
export function refreshAfterTransaction(client: QueryClient, wallet: string | null | undefined) {
  if (wallet) balanceRefresh(client).refresh(wallet);
}

const coordinators = new WeakMap<QueryClient, BalanceRefresh>();
export function balanceRefresh(client: QueryClient): BalanceRefresh {
  let coordinator = coordinators.get(client);
  if (!coordinator) { coordinator = new BalanceRefresh(client); coordinators.set(client, coordinator); }
  return coordinator;
}