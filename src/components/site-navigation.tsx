import { Link } from "@tanstack/react-router";
import { BackButton } from "@/components/back-button";
import { BrandLogo } from "@/components/brand-logo";
import type { Lang } from "@/lib/i18n";

/** Public areas that share the brand header: the blog and the guides. */
export type SiteSection = "blog" | "guides";

const indexHref = (section: SiteSection, lang: Lang) =>
  section === "blog" ? (lang === "en" ? "/en/blog" : "/blog") : (lang === "en" ? "/en/guides" : "/guias");

/** Shared brand and exit links on the blog and guides indexes and on every article or guide.
 *  BackButton keeps its history behavior; the localized fallbacks only apply on direct entry. */
export function SiteNavigation({ lang, section, onArticle = false }: { lang: Lang; section: SiteSection; onArticle?: boolean }) {
  const en = lang === "en";
  const home = en ? "/en" : "/";
  const index = indexHref(section, lang);
  const indexLabel = section === "blog" ? (en ? "All articles" : "Todos los artículos") : (en ? "All guides" : "Todas las guías");
  return <header className="border-b border-border pb-4 pt-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link to={home} aria-label={en ? "Bóveda Market — Home" : "Bóveda Market — Inicio"} className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><BrandLogo size="sm" tagline={false} /></Link>
    </div>
    <nav aria-label={en ? (section === "blog" ? "Blog navigation" : "Guides navigation") : (section === "blog" ? "Navegación del blog" : "Navegación de las guías")} className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
      <BackButton fallback={onArticle ? index : home} className="min-h-11" />
      <Link to={onArticle ? index : home} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">{onArticle ? indexLabel : (en ? "Home" : "Inicio")}</Link>
      <Link to={en ? "/en/bitcoin-savings" : "/ahorro-bitcoin"} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">{en ? "Bitcoin savings" : "Ahorro en Bitcoin"}</Link>
    </nav>
  </header>;
}
