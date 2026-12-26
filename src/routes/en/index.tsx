import { createFileRoute } from "@tanstack/react-router";
import { globalHomeHead } from "@/lib/global-home-head";
import { GlobalHome } from "@/components/home-global";

export const Route = createFileRoute("/en/")({ staticData: { sitemap: true },
  head: () => globalHomeHead("en"),
  component: GlobalHome,
});
