// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MonitorContext } from "@/lib/monitor-job-runtime.server";
const mocks = vi.hoisted(() => ({
  incoming: vi.fn<(id: string) => Promise<void>>(),
  pilot: vi.fn(),
  health: vi.fn(),
  enabled: vi.fn(),
}));
vi.mock("@/lib/system-status.functions", () => ({ probeServices: mocks.health }));
vi.mock("@/lib/telegram.server", () => ({ userAlert: vi.fn() }));
vi.mock("@/lib/incoming-deposit.server", () => ({ followIncoming: mocks.incoming }));
vi.mock("@/lib/autopilot.server", () => ({ runAutopilot: mocks.pilot }));
vi.mock("@/lib/autopilot-policy.server", () => ({ autopilotGlobalOn: mocks.enabled }));
vi.mock("@/lib/solana-read.server", () => ({ heliusConnection: () => ({}) }));
import { runMonitorWork } from "@/lib/monitor-work.server";

function context(cursor: string | null = null) {
  const tables: string[] = [];
  const checkpoint = vi.fn(async (_value: string | null) => undefined);
  const failures = vi.fn();
  const db = {
    from: (table: string) => {
      tables.push(table);
      let after = "",
        key = "id",
        count = 99;
      const items =
        table === "incoming_deposits"
          ? ["a", "b", "c", "d"].map((id) => ({ id }))
          : table === "autopilot_enrollments"
            ? ["wallet-a", "wallet-b"].map((wallet) => ({ wallet }))
            : [];
      const query = {
        select: (_fields: string) => query,
        eq: (_key: string, _value: unknown) => query,
        not: (_key: string, _operation: string, _value: unknown) => query,
        gte: (_key: string, _value: string) => query,
        or: (_value: string) => query,
        gt: (column: string, value: string) => {
          key = column;
          after = value;
          return query;
        },
        order: (column: string) => {
          key = column;
          return query;
        },
        limit: (value: number) => {
          count = value;
          return query;
        },
        then: (resolve: (value: { data: object[]; error: null }) => unknown) =>
          Promise.resolve(
            resolve({
              data: items
                .filter((item) => String((item as Record<string, unknown>)[key]) > after)
                .slice(0, count),
              error: null,
            }),
          ),
      };
      return query;
    },
  };
  const ctx: MonitorContext = {
    db,
    cursor,
    deadline: Date.now() + 20_000,
    checkpoint,
    recordFailure: failures,
  };
  return { ctx, checkpoint, tables, failures };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.incoming.mockResolvedValue(undefined);
  mocks.enabled.mockResolvedValue(true);
  mocks.health.mockResolvedValue([]);
  vi.stubEnv("HELIUS_API_KEY", "test-only");
});

describe("independent monitor invocations", () => {
  it("handles at most three incoming rows, then resumes past the saved cursor", async () => {
    const first = context();
    await runMonitorWork("incoming", first.ctx);
    expect(mocks.incoming.mock.calls.map((call) => call[0])).toEqual(["a", "b", "c"]);
    expect(first.checkpoint.mock.calls.map((call) => call[0])).toEqual(["a", "b", "c"]);
    mocks.incoming.mockClear();
    const next = context("c");
    await runMonitorWork("incoming", next.ctx);
    expect(mocks.incoming).toHaveBeenCalledExactlyOnceWith("d");
  });
  it("returns to the start of the queue after reaching its end", async () => {
    const h = context("d");
    await runMonitorWork("incoming", h.ctx);
    expect(h.checkpoint).toHaveBeenCalledExactlyOnceWith(null);
    expect(mocks.incoming).not.toHaveBeenCalled();
  });
  it("a provider failure is recorded and cannot starve later users", async () => {
    const h = context();
    mocks.incoming.mockImplementation(async (id) => {
      if (id === "a") throw new Error("provider offline");
    });
    await runMonitorWork("incoming", h.ctx);
    expect(h.failures).toHaveBeenCalledOnce();
    expect(mocks.incoming.mock.calls.map((call) => call[0])).toEqual(["a", "b", "c"]);
    expect(h.checkpoint).toHaveBeenLastCalledWith("c");
  });
  it("runs the selected pilot wallet without waiting for alerts or incoming money", async () => {
    const h = context();
    await runMonitorWork("autopilot", h.ctx);
    expect(mocks.pilot).toHaveBeenCalledOnce();
    expect(mocks.pilot.mock.calls[0]?.[0]).toMatchObject({
      wallet: "wallet-a",
      deadline: h.ctx.deadline,
    });
    expect(mocks.incoming).not.toHaveBeenCalled();
    expect(h.tables).toEqual(["system_service_status", "autopilot_enrollments"]);
    expect(h.checkpoint).toHaveBeenCalledExactlyOnceWith("wallet-a");
  });
  it("the global safety pause prevents pilot work", async () => {
    mocks.enabled.mockResolvedValue(false);
    const h = context();
    await runMonitorWork("autopilot", h.ctx);
    expect(mocks.pilot).not.toHaveBeenCalled();
    expect(h.checkpoint).not.toHaveBeenCalled();
  });
});
