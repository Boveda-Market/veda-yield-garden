import { createFileRoute, redirect } from "@tanstack/react-router";
// Destination removed; old links go to the guides index.
export const Route = createFileRoute("/en/guides/withdraw-to-revolut")({ staticData: { sitemap: false }, beforeLoad: () => { throw redirect({ to: "/en/guides", statusCode: 301 }); } });
