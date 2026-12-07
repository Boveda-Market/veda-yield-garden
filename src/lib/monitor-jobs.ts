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
] as const;
export type MonitorJob = (typeof MONITOR_JOBS)[number];
export const MONITOR_BUDGET_MS = 20_000;
export const MONITOR_BATCH_SIZE = 3;
export const MONITOR_LEASE_MS = 120_000;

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
