import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/historia-1400-bitcoin-influencer-radio";
export const Route = createFileRoute("/en/blog/story-1400-bitcoin-radio-influencer")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/historia-1400-bitcoin-influencer-radio"), component: Page });
