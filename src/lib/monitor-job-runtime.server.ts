import { MONITOR_BUDGET_MS, MONITOR_LEASE_MS, MONITOR_START_DELAY_MS, type MonitorJob } from "@/lib/monitor-jobs";

export type MonitorDb = { from: (table: string) => any };
export type MonitorContext = {
  db: MonitorDb;
  cursor: string | null;
  deadline: number;
  checkpoint: (cursor: string | null) => Promise<void>;
  recordFailure: () => void;
};
type JobState = { cursor_value: string | null };

export async function executeMonitorJob(
  db: MonitorDb,
  job: MonitorJob,
  work: (ctx: MonitorContext) => Promise<unknown>,
) {
  const start = Date.now();
  const token = crypto.randomUUID();
  const iso = new Date(start).toISOString();
  const claim = await db
    .from("monitor_job_progress")
    .update({
      lease_token: token,
      lease_until: new Date(start + MONITOR_LEASE_MS).toISOString(),
      last_started_at: iso,
    })
    .eq("job", job)
    .or(`lease_until.is.null,lease_until.lt.${iso}`)
    .select("cursor_value")
    .maybeSingle();
  if (claim.error) throw new Error("Monitor lease unavailable");
  if (!claim.data) {
    console.info("[monitor-job]", job, "busy");
    return;
  }
  const state = claim.data as JobState;
  let complete = false;
  let unitFailed = false;
  const checkpoint = async (cursor: string | null) => {
    const saved = await db
      .from("monitor_job_progress")
      .update({ cursor_value: cursor })
      .eq("job", job)
      .eq("lease_token", token)
      .gt("lease_until", new Date().toISOString())
      .select("job");
    if (saved.error || !saved.data?.length) throw new Error("Monitor lease lost");
  };
  console.info("[monitor-job]", job, "start");
  try {
    await work({
      db,
      cursor: state.cursor_value,
      deadline: start + MONITOR_BUDGET_MS,
      checkpoint,
      recordFailure: () => {
        unitFailed = true;
      },
    });
    complete = true;
  } finally {
    const succeeded = complete && !unitFailed;
    const update = await db
      .from("monitor_job_progress")
      .update({
        lease_token: null,
        lease_until: null,
        last_outcome: succeeded ? "complete" : "failed",
        ...(succeeded ? { last_completed_at: new Date().toISOString() } : {}),
      })
      .eq("job", job)
      .eq("lease_token", token);
    console.info(
      "[monitor-job]",
      job,
      succeeded && !update.error ? "complete" : "failed",
      Date.now() - start,
    );
  }
}

// Nitro's Cloudflare adapter augments the ORIGINAL Request with a bound waitUntil.
// Do not use a module-global queue or an unregistered/fire-and-forget promise.
export function respondWithMonitorJob(
  request: Request,
  job: MonitorJob,
  work: () => Promise<unknown>,
): Response {
  const runtimeRequest = request as Request & { waitUntil?: (promise: Promise<unknown>) => void };
  if (typeof runtimeRequest.waitUntil !== "function")
    return Response.json({ ok: false, error: "Background execution unavailable" }, { status: 503 });
  const pending = Promise.resolve()
    .then(async () => {
      const delay = MONITOR_START_DELAY_MS[job];
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
      return work();
    })
    .catch(() => {
      console.error("[monitor-job]", job, "failed");
    });
  runtimeRequest.waitUntil(pending);
  return Response.json(
    { accepted: true, job },
    { status: 202, headers: { "Cache-Control": "no-store" } },
  );
}
