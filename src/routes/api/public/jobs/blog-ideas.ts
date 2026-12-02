import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/** Weekly cron: picks this week's topic, finds real search questions and sends the top 3 article ideas to the operator's private Telegram chat. */
export const Route = createFileRoute("/api/public/jobs/blog-ideas")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const fail = await authenticateCronRequest(request);
        if (fail) return fail;
        const { seedFor, INTENTS } = await import("@/lib/blog-ideas");
        const s = await import("@/lib/blog-ideas.server");
        const seed = seedFor(Date.now());
        const voices = await s.communityPhrases(seed, "es", "pr").catch(() => []); const ideas = await s.rankIdeas(await s.collectQuestions(seed, "es", "pr"), [], "pr", voices);
        if (!ideas.length) return Response.json({ ok: false, reason: "no ideas" });
        const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const body = ideas.map((i, n) => `<b>${n + 1}. ${esc(i.titleEs)}</b>\n🔎 «${esc(i.query)}» · ${INTENTS[i.intent].label} · ${i.score}/10\n<i>${esc(i.why)}</i>`).join("\n\n");
        const tg = await import("@/lib/telegram.server");
        await tg.treasuryAlert(`📝 <b>Ideas del blog de esta semana</b> (tema: ${esc(seed)} · Puerto Rico)\n\n${body}\n\nAprueba la que prefieras en el Panel de Control → Blog; desde ahí puedes pedir el borrador.`);
        return Response.json({ ok: true, count: ideas.length });
      },
    },
  },
});
