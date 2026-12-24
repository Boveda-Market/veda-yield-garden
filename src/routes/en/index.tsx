import { createFileRoute } from "@tanstack/react-router";
import { homeSeoHead } from "@/lib/home-seo";
import { Landing } from "../index";

export const Route = createFileRoute("/en/")({ staticData: { sitemap: true },
  head: () => homeSeoHead("en"),
  component: Landing,
});
