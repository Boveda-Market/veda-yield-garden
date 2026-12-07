import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { MONITOR_JOBS } from "@/lib/monitor-jobs";

const bodySchema = z.object({ job: z.enum(MONITOR_JOBS) }).strict();

export const Route = createFileRoute("/api/public/jobs/run-monitor")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const fail = await authenticateCronRequest(request);
        if (fail) return fail;
        const raw = await request.text();
        if (raw.length > 256) return new Response("Invalid request", { status: 400 });
        let body: unknown;
        try {
          body = JSON.parse(raw);
        } catch {
          return new Response("Invalid request", { status: 400 });
        }
        const parsed = bodySchema.safeParse(body);
        if (!parsed.success) return new Response("Invalid request", { status: 400 });
        const { executeMonitorJob, respondWithMonitorJob } =
          await import("@/lib/monitor-job-runtime.server");
        return respondWithMonitorJob(request, parsed.data.job, async () => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { runMonitorWork } = await import("@/lib/monitor-work.server");
          await executeMonitorJob(supabaseAdmin, parsed.data.job, (ctx) =>
            runMonitorWork(parsed.data.job, ctx),
          );
        });
      },
    },
  },
});
