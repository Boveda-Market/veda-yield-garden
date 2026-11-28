import { createFileRoute, redirect } from "@tanstack/react-router";
// Destination removed; old links go to the guides index.
export const Route = createFileRoute("/guias/retirar-revolut")({ staticData: { sitemap: false }, beforeLoad: () => { throw redirect({ to: "/guias", statusCode: 301 }); } });
