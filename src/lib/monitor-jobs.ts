export const MONITOR_JOBS = [
  "health",
  "migrate",
  "predict",
  "cashapp",
  "pyusd",
  "incoming",
  "treasury",
  "autopilot",
  "range",
  "owner",
] as const;
export type MonitorJob = (typeof MONITOR_JOBS)[number];
export const MONITOR_BUDGET_MS = 20_000;
export const MONITOR_BATCH_SIZE = 3;
export const MONITOR_LEASE_MS = 120_000;

/** Each group keeps its two-minute cadence; managed schedules run on opposite minute parity. */
export const MONITOR_START_DELAY_MS: Record<MonitorJob, number> = {
  range: 0, autopilot: 2_000, incoming: 4_000, treasury: 6_000,
  owner: 3_000, health: 0, predict: 2_000, cashapp: 4_000, pyusd: 6_000, migrate: 8_000,
};

// Checkpoints advance only after a unit finishes. An interrupted unit is revisited.
export async function processMonitorBatch<T>(
  items: readonly T[],
  options: {
    deadline: number;
    now: () => number;
    key: (item: T) => string;
    run: (item: T) => Promise<unknown>;
    checkpoint: (cursor: string) => Promise<unknown>;
  },
) {
  let processed = 0;
  for (const item of items) {
    if (options.now() >= options.deadline) break;
    await options.run(item);
    await options.checkpoint(options.key(item));
    processed++;
  }
  return processed;
}
