import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/** Weekly cron: sends every sitemap URL to IndexNow (Bing, Yandex and partners) so new blog posts and guides get indexed fast. */
export const Route = createFileRoute("/api/public/jobs/indexnow")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const fail = await authenticateCronRequest(request);
        if (fail) return fail;
        const { submitSitemapToIndexNow } = await import("@/lib/indexnow.server");
        return Response.json(await submitSitemapToIndexNow());
      },
    },
  },
});
