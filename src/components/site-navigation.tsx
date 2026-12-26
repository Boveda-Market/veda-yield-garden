import { OriginHomeLink } from "@/components/origin-home-link";
import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContentSearch, type ContentSearchProps } from "@/components/content-search";
import { BackButton } from "@/components/back-button";
import { BrandLogo } from "@/components/brand-logo";
import type { Lang } from "@/lib/i18n";

/** Public areas that share the brand header: the blog and the guides. */
export type SiteSection = "blog" | "guides";

const indexHref = (section: SiteSection, lang: Lang) =>
  section === "blog" ? (lang === "en" ? "/en/blog" : "/blog") : (lang === "en" ? "/en/guides" : "/guias");

/** Shared brand and exit links on the blog and guides indexes and on every article or guide.
 *  BackButton keeps its history behavior; the localized fallbacks only apply on direct entry. */
export function SiteNavigation({ lang, section, onArticle = false, search }: { lang: Lang; section: SiteSection; onArticle?: boolean; search?: ContentSearchProps }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const closeSearch = () => {
    search?.onClear();
    setSearchOpen(false);
    searchTrigger.current?.focus();
  };
  const en = lang === "en";
  const home = en ? "/en" : "/";
  const index = indexHref(section, lang);
  const indexLabel = section === "blog" ? (en ? "All articles" : "Todos los artículos") : (en ? "All guides" : "Todas las guías");
  return <header className="border-b border-border pb-4 pt-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <OriginHomeLink aria-label={en ? "Bóveda Market — Home" : "Bóveda Market — Inicio"} className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><BrandLogo size="sm" tagline={false} /></OriginHomeLink>
      {search && <Button ref={searchTrigger} type="button" variant="ghost" size="icon" className="size-11 shrink-0 text-muted-foreground" aria-label={en ? "Search" : "Buscar"} title={en ? "Search" : "Buscar"} aria-expanded={searchOpen} aria-controls={`${search.resultsId}-search`} onClick={() => { if (searchOpen) closeSearch(); else setSearchOpen(true); }}><Search aria-hidden /></Button>}
    </div>
    {search && searchOpen && <div id={`${search.resultsId}-search`} className="mt-3"><ContentSearch {...search} onClose={closeSearch} /></div>}
    <nav aria-label={en ? (section === "blog" ? "Blog navigation" : "Guides navigation") : (section === "blog" ? "Navegación del blog" : "Navegación de las guías")} className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
      <BackButton fallback={onArticle ? index : home} className="min-h-11" />
      <Link to={onArticle ? index : home} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">{onArticle ? indexLabel : (en ? "Home" : "Inicio")}</Link>
      <Link to={en ? "/en/bitcoin-savings" : "/ahorro-bitcoin"} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">{en ? "Bitcoin savings" : "Ahorro en Bitcoin"}</Link>
    </nav>
  </header>;
}
