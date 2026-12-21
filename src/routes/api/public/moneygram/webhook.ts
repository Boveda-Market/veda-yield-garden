import { createFileRoute } from "@tanstack/react-router";
import { moneygramWebhookSchema, verifyMoneygramWebhook } from "@/lib/moneygram-webhook";

// The signature names the host MoneyGram registered, so only addresses of this app are accepted.
const OWN_HOSTS = ["bovedamarket.app", "www.bovedamarket.app", "veda-yield-garden.lovable.app", "project--b9d462f7-dd07-4420-8fe4-c19012f6a875.lovable.app", "project--b9d462f7-dd07-4420-8fe4-c19012f6a875-dev.lovable.app", "id-preview--b9d462f7-dd07-4420-8fe4-c19012f6a875.lovable.app"];

/** MoneyGram status notices: verified against the raw body first, then re-read from MoneyGram before anything is done. */
export const Route = createFileRoute("/api/public/moneygram/webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        if (raw.length > 20_000) return new Response("Too large", { status: 413 });
        const env = verifyMoneygramWebhook(request.headers.get("signature"), OWN_HOSTS, raw, Date.now());
        if (!env) return new Response("Unauthorized", { status: 401 });
        let parsed;
        try { parsed = moneygramWebhookSchema.safeParse(JSON.parse(raw)); } catch { return new Response("Bad request", { status: 400 }); }
        // Stellar notices carry no network and are not used here; acknowledge so they are not retried.
        if (!parsed.success || parsed.data.transaction.network !== "SOL") return Response.json({ ok: true });
        try {
          const { followMoneygram } = await import("@/lib/moneygram.server");
          await followMoneygram(parsed.data.transaction.id, env === "sandbox");
        } catch { return new Response("Unavailable", { status: 503 }); }
        return Response.json({ ok: true });
      },
    },
  },
});
