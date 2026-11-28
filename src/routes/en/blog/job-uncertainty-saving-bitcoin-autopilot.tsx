import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/desempleo-ahorro-bitcoin-piloto-automatico";

export const Route = createFileRoute("/en/blog/job-uncertainty-saving-bitcoin-autopilot")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/desempleo-ahorro-bitcoin-piloto-automatico"), component: Page });
