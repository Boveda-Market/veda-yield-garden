import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/camaras-privacidad-google-privy";

export const Route = createFileRoute("/en/blog/cameras-privacy-google-privy")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/camaras-privacidad-google-privy"), component: Page });
