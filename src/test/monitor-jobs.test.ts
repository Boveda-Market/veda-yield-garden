// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { MONITOR_BUDGET_MS, MONITOR_LEASE_MS, MONITOR_START_DELAY_MS, processMonitorBatch } from "@/lib/monitor-jobs";
import { executeMonitorJob, respondWithMonitorJob } from "@/lib/monitor-job-runtime.server";

afterEach(() => vi.restoreAllMocks());

function store() {
  const state: Record<string, unknown> = {
    job: "autopilot",
    cursor_value: null,
    lease_token: null,
    lease_until: null,
  };
  const db = {
    from: (_table: string) => {
      let patch: Record<string, unknown> = {};
      const filters: Array<(state: Record<string, unknown>) => boolean> = [];
      const run = async () => {
        if (!filters.every((test) => test(state))) return { data: null, error: null };
        Object.assign(state, patch);
        return { data: { ...state }, error: null };
      };
      const query = {
        update: (value: Record<string, unknown>) => {
          patch = value;
          return query;
        },
        eq: (key: string, value: unknown) => {
          filters.push((row) => row[key] === value);
          return query;
        },
        gt: (key: string, value: string) => {
          filters.push((row) => typeof row[key] === "string" && String(row[key]) > value);
          return query;
        },
        or: (value: string) => {
          const date = value.split(".lt.")[1] ?? "";
          filters.push((row) => row["lease_until"] == null || String(row["lease_until"]) < date);
          return query;
        },
        select: (_fields: string) => query,
        maybeSingle: run,
        then: (
          resolve: (value: { data: Array<Record<string, unknown>>; error: null }) => unknown,
        ) =>
          run().then((result) => resolve({ data: result.data ? [result.data] : [], error: null })),
      };
      return query;
    },
  };
  return { db, state };
}

describe("bounded, durable monitor work", () => {
  it("spaces each group without reducing its 20-second admission budget", async () => {
    vi.useFakeTimers();
    try {
      for (const group of [["range", "autopilot", "incoming", "treasury"], ["health", "predict", "cashapp", "pyusd", "migrate"]] as const) {
        expect(new Set(group.map((job) => MONITOR_START_DELAY_MS[job])).size).toBe(group.length);
      }
      expect(Math.max(...Object.values(MONITOR_START_DELAY_MS)) + MONITOR_BUDGET_MS).toBeLessThan(30_000);
      const work = vi.fn(async () => undefined);
      const pending: Promise<unknown>[] = [];
      const request = Object.assign(new Request("https://example.test/"), { waitUntil: (promise: Promise<unknown>) => pending.push(promise) });
      expect(respondWithMonitorJob(request, "migrate", work).status).toBe(202);
      await vi.advanceTimersByTimeAsync(7_999);
      expect(work).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      await Promise.all(pending);
      expect(work).toHaveBeenCalledOnce();
    } finally { vi.useRealTimers(); }
  });
  it("acknowledges immediately while registered work continues after caller cancellation", async () => {
    let finish: (() => void) | undefined;
    const block = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const done = vi.fn();
    const pending: Promise<unknown>[] = [];
    const controller = new AbortController();
    const request = Object.assign(
      new Request("https://example.test/", { signal: controller.signal }),
      {
        waitUntil: (promise: Promise<unknown>) => {
          pending.push(promise);
        },
      },
    );
    const response = respondWithMonitorJob(request, "autopilot", async () => {
      await block;
      done();
    });
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ accepted: true, job: "autopilot" });
    expect(pending).toHaveLength(1);
    expect(done).not.toHaveBeenCalled();
    controller.abort();
    finish?.();
    await Promise.all(pending);
    expect(done).toHaveBeenCalledOnce();
  });
  it("refuses to launch unregistered work when runtime continuation is missing", () => {
    const work = vi.fn();
    expect(respondWithMonitorJob(new Request("https://example.test/"), "health", work).status).toBe(
      503,
    );
    expect(work).not.toHaveBeenCalled();
  });
  it("does not launch units after the 20-second work budget", async () => {
    let time = 0;
    const checkpoint = vi.fn();
    const run = vi.fn(async () => {
      time += MONITOR_BUDGET_MS;
    });
    expect(
      await processMonitorBatch(["a", "b"], {
        deadline: MONITOR_BUDGET_MS,
        now: () => time,
        key: (item) => item,
        run,
        checkpoint,
      }),
    ).toBe(1);
    expect(run.mock.calls).toHaveLength(1);
    expect(checkpoint).toHaveBeenCalledExactlyOnceWith("a");
  });
  it("never checkpoints an interrupted unit", async () => {
    const checkpoint = vi.fn();
    await expect(
      processMonitorBatch(["a", "b"], {
        deadline: Infinity,
        now: Date.now,
        key: (item) => item,
        run: async (item) => {
          if (item === "b") throw new Error("interrupted");
        },
        checkpoint,
      }),
    ).rejects.toThrow("interrupted");
    expect(checkpoint).toHaveBeenCalledExactlyOnceWith("a");
  });
  it("keeps a completed unit's cursor across a failed pass and resumes from it", async () => {
    const { db, state } = store();
    await expect(
      executeMonitorJob(db, "autopilot", async (ctx) => {
        await ctx.checkpoint("wallet-a");
        throw new Error("interrupted");
      }),
    ).rejects.toThrow("interrupted");
    expect(state["cursor_value"]).toBe("wallet-a");
    expect(state["last_outcome"]).toBe("failed");
    await executeMonitorJob(db, "autopilot", async (ctx) => {
      expect(ctx.cursor).toBe("wallet-a");
      await ctx.checkpoint("wallet-b");
    });
    expect(state["cursor_value"]).toBe("wallet-b");
    expect(state["last_outcome"]).toBe("complete");
    expect(state["lease_token"]).toBeNull();
  });
  it("allows only one overlapping run to own the job", async () => {
    const { db } = store();
    let release: (() => void) | undefined;
    const block = new Promise<void>((resolve) => {
      release = resolve;
    });
    let entered: (() => void) | undefined;
    const started = new Promise<void>((resolve) => {
      entered = resolve;
    });
    const first = executeMonitorJob(db, "autopilot", async () => {
      entered?.();
      await block;
    });
    await started;
    const second = vi.fn();
    await executeMonitorJob(db, "autopilot", second);
    expect(second).not.toHaveBeenCalled();
    release?.();
    await first;
  });
  it("recovers a lease left by a terminated worker after its 120-second expiry", async () => {
    const { db, state } = store();
    state["lease_token"] = "old-worker";
    state["lease_until"] = new Date(Date.now() - MONITOR_LEASE_MS).toISOString();
    const work = vi.fn(async () => undefined);
    await executeMonitorJob(db, "autopilot", work);
    expect(work).toHaveBeenCalledOnce();
    expect(state["lease_token"]).toBeNull();
  });
  it("cannot advance a cursor or release a lease taken over by another run", async () => {
    const { db, state } = store();
    await expect(
      executeMonitorJob(db, "autopilot", async (ctx) => {
        state["lease_token"] = "new-worker";
        await ctx.checkpoint("wallet-b");
      }),
    ).rejects.toThrow("Monitor lease lost");
    expect(state["lease_token"]).toBe("new-worker");
    expect(state["cursor_value"]).toBeNull();
  });
});
