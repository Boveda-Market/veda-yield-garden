import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/por-que-el-apr-es-tan-alto";

export const Route = createFileRoute("/en/blog/why-is-the-apr-so-high")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/por-que-el-apr-es-tan-alto"), component: Page });
