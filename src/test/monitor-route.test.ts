// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  run: vi.fn(async () => undefined),
  execute: vi.fn(async (_db: unknown, _job: string, work: (ctx: object) => Promise<unknown>) =>
    work({}),
  ),
}));
vi.mock("@/integrations/supabase/cron-auth", () => ({
  authenticateCronRequest: async (request: Request) =>
    request.headers.get("authorization") === "Bearer test-only"
      ? null
      : new Response("Unauthorized", { status: 401 }),
}));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
vi.mock("@/lib/monitor-work.server", () => ({ runMonitorWork: mocks.run }));
vi.mock("@/lib/monitor-job-runtime.server", async (original) => ({
  ...(await original<typeof import("@/lib/monitor-job-runtime.server")>()),
  executeMonitorJob: mocks.execute,
}));
import { Route } from "@/routes/api/public/jobs/run-monitor";

const server = Route.options.server as unknown as {
  handlers: { POST: (input: { request: Request }) => Promise<Response> };
};
describe("managed monitor endpoint", () => {
  it("rejects unauthenticated callers before scheduling any private work", async () => {
    expect(
      (
        await server.handlers.POST({
          request: new Request("https://example.test/", {
            method: "POST",
            body: '{"job":"autopilot"}',
          }),
        })
      ).status,
    ).toBe(401);
    expect(mocks.execute).not.toHaveBeenCalled();
  });
  it.each([
    '{"job":"unknown"}',
    '{"job":"autopilot","wallet":"override"}',
    "not json",
    "x".repeat(257),
  ])("rejects invalid or overridden work contracts", async (body) => {
    const request = new Request("https://example.test/", {
      method: "POST",
      headers: { authorization: "Bearer test-only" },
      body,
    });
    expect((await server.handlers.POST({ request })).status).toBe(400);
  });
  it("acknowledges a validated job and completes the registered work", async () => {
    const pending: Promise<unknown>[] = [];
    const request = Object.assign(
      new Request("https://example.test/", {
        method: "POST",
        headers: { authorization: "Bearer test-only" },
        body: '{"job":"autopilot"}',
      }),
      {
        waitUntil: (promise: Promise<unknown>) => {
          pending.push(promise);
        },
      },
    );
    expect((await server.handlers.POST({ request })).status).toBe(202);
    await Promise.all(pending);
    expect(mocks.execute).toHaveBeenCalledWith({}, "autopilot", expect.any(Function));
    expect(mocks.run).toHaveBeenCalledWith("autopilot", {});
  });
});
