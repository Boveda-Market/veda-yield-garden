import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/cuentas-alto-rendimiento-puerto-rico";

export const Route = createFileRoute("/en/blog/high-yield-savings-puerto-rico")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuentas-alto-rendimiento-puerto-rico"), component: Page });
