import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { SiteNavigation } from "@/components/site-navigation";
import { GUIDES } from "@/components/guide-layout";
import { POSTS } from "@/components/blog-layout";
import { ContentSearch } from "@/components/content-search";
import { searchContent } from "@/lib/content-search";
import { useI18n } from "@/lib/i18n";
import { langLinks } from "@/lib/seo-lang";

const D = "Guías claras sobre dólares digitales (USDC): cómo comprarlos con tarjeta, retirarlos a Cash App o Bitcoin y protegerte de estafas.";
export const Route = createFileRoute("/guias/")({ staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Guías de dólares digitales (USDC) | Bóveda Market" }, { name: "description", content: D },
    { property: "og:title", content: "Guías de dólares digitales | Bóveda Market" }, { property: "og:description", content: D },
    { property: "og:locale", content: "es_ES" }, { property: "og:locale:alternate", content: "en_US" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { property: "og:url", content: "https://bovedamarket.app/guias" },
  ], links: langLinks("es", "/guias", "/en/guides") }),
  component: GuidesIndex,
});

export function GuidesIndex() {
  const { lang, t } = useI18n();
  const en = lang === "en";
  const [query, setQuery] = useState("");
  const list = searchContent(GUIDES, query, lang);
  const postMatches = query.trim() ? searchContent(POSTS, query, lang).slice(0, 3) : [];
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 text-foreground">
    <SiteNavigation lang={lang} section="guides" />
    <h1 className="mt-8 font-display text-3xl font-bold">{t("Guías")}</h1>
    <p className="mt-3 text-muted-foreground">{t("Lo esencial para usar tus dólares digitales con seguridad.")}</p>
    <div className="mt-6"><ContentSearch kind="guides" value={query} onChange={setQuery} onClear={() => setQuery("")} resultCount={list.length} resultsId="guides-results" /></div>
    <ul id="guides-results" className={list.length ? "mt-4 space-y-3" : "hidden"}>{list.map((g) => <li key={g.to}><Link to={en ? g.toEn : g.to} className="block rounded-2xl border border-border bg-card p-5 font-semibold hover:border-primary">{en ? g.titleEn : g.title} →</Link></li>)}</ul>
    {postMatches.length > 0 && <aside aria-label={en ? "Related blog articles" : "Artículos relacionados del blog"} className="mt-6 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold">{en ? "Want to understand the topic?" : "¿Quieres entender mejor el tema?"}</h2>
        <Link to={en ? "/en/blog" : "/blog"} className="inline-flex min-h-8 items-center text-xs font-semibold text-primary underline underline-offset-4">{en ? "Visit the blog" : "Visitar el blog"}</Link>
      </div>
      <ul className="mt-2 divide-y divide-border">{postMatches.map((post) => <li key={post.to}><Link to={en ? post.toEn : post.to} className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm font-medium leading-snug hover:text-primary">
        <span>{en ? post.titleEn : post.title}</span><ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </Link></li>)}</ul>
    </aside>}
  </main>;
}
