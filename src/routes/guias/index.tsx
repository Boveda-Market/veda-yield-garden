import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpFromLine, Bitcoin, BookOpen, ChevronDown, ChevronRight, ShieldCheck, Zap } from "lucide-react";
import { SiteNavigation } from "@/components/site-navigation";
import { GUIDES } from "@/components/guide-layout";
import { POSTS } from "@/components/blog-layout";
import { searchContent } from "@/lib/content-search";
import { useI18n } from "@/lib/i18n";
import { langLinks } from "@/lib/seo-lang";

const D = "Guías claras sobre dólares digitales (USDC): cómo comprarlos con tarjeta, retirarlos a Cash App o Bitcoin y protegerte de estafas.";
const GUIDE_GROUPS = [
  { id: "start", title: "Empieza aquí", titleEn: "Start here", description: "USDC y tu primera compra con Coinbase.", descriptionEn: "USDC and your first purchase with Coinbase.", icon: BookOpen },
  { id: "bitcoin", title: "Bitcoin y bóvedas", titleEn: "Bitcoin and vaults", description: "Cómo entrar, generar intereses y recuperar Bitcoin.", descriptionEn: "How to get started, earn interest and get Bitcoin back.", icon: Bitcoin },
  { id: "funding", title: "Traer fondos", titleEn: "Add funds", description: "Desde otras aplicaciones o tu propia billetera.", descriptionEn: "From other apps or your own wallet.", icon: ArrowDownToLine },
  { id: "withdraw", title: "Retirar fondos", titleEn: "Withdraw funds", description: "Encuentra la guía para tu destino de retiro.", descriptionEn: "Find the guide for your withdrawal destination.", icon: ArrowUpFromLine },
  { id: "predict", title: "Doble o Nada", titleEn: "Double or Nothing", description: "Rondas, resultados y cómo reclamar el premio.", descriptionEn: "Rounds, results and how to claim your payout.", icon: Zap },
  { id: "security", title: "Seguridad y recuperación", titleEn: "Security and recovery", description: "Protege tu acceso y consulta opciones de recuperación.", descriptionEn: "Protect your access and explore recovery options.", icon: ShieldCheck },
] as const;

function guideGroup(path: string): (typeof GUIDE_GROUPS)[number]["id"] {
  if (path.endsWith("/que-es-usdc") || path.endsWith("/recargar-con-coinbase")) return "start";
  if (path.includes("/retirar-")) return "withdraw";
  if (path.endsWith("/mercados-de-prediccion")) return "predict";
  if (path.endsWith("/recuperar-fondos-sin-la-app") || path.endsWith("/verificar-posicion-meteora") || path.endsWith("/invertir-sin-estafas")) return "security";
  if (path.includes("/transferir-desde-") || path.endsWith("/trae-tus-monedas") || path.endsWith("/coinbase-no-disponible")) return "funding";
  return "bitcoin";
}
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
  const searching = !!query.trim();
  const postMatches = query.trim() ? searchContent(POSTS, query, lang).slice(0, 3) : [];
  const guideRows = (guides: typeof list) => guides.map((g) => <li key={g.to}><Link to={en ? g.toEn : g.to} className="flex min-h-11 items-center justify-between gap-3 px-4 py-3 text-sm font-medium leading-5 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"><span className="min-w-0">{en ? g.titleEn : g.title}</span><ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" /></Link></li>);
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-4 sm:py-8 text-foreground">
    <SiteNavigation lang={lang} section="guides" search={{ kind: "guides", value: query, onChange: setQuery, onClear: () => setQuery(""), resultCount: list.length, resultsId: "guides-results" }} />
    <h1 className="mt-5 font-display text-3xl font-bold">{t("Guías")}</h1>
    <p className="mt-2 text-sm text-muted-foreground">{en ? "Choose what you want to do. Each topic has its own step-by-step guides." : "Elige lo que quieres hacer. Cada tema reúne sus guías paso a paso."}</p>
    <div id="guides-results" className="mt-5">
      {searching ? <>
        <h2 className="mb-3 text-sm font-semibold">{en ? `Search results (${list.length})` : `Resultados de búsqueda (${list.length})`}</h2>
        {list.length ? <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">{guideRows(list)}</ul> : <p className="rounded-2xl border border-border p-4 text-sm text-muted-foreground">{en ? "No guides found. Try another word or clear your search to browse by topic." : "No encontramos guías. Prueba otra palabra o borra la búsqueda para explorar por tema."}</p>}
      </> : <div className="space-y-3">{GUIDE_GROUPS.map((group) => {
        const guides = list.filter((g) => guideGroup(g.to) === group.id);
        const Icon = group.icon;
        return <details key={group.id} open={group.id === "start"} className="group overflow-hidden rounded-2xl border border-border bg-card">
          <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 p-4 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon aria-hidden className="size-5" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{en ? group.titleEn : group.title}</span><span className="mt-1 block text-xs leading-4 text-muted-foreground">{en ? group.descriptionEn : group.description}</span></span>
            <span className="text-xs tabular-nums text-muted-foreground">{guides.length}</span>
            <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <ul className="divide-y divide-border border-t border-border">{guideRows(guides)}</ul>
        </details>;
      })}</div>}
    </div>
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
