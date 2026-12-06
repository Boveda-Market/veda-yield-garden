import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export type ContentSearchProps = {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  resultCount: number;
  kind: "blog" | "guides";
  resultsId: string;
  onClose?: () => void;
};

/** Compact in-page search shared by the blog and guides indexes. */
export function ContentSearch({ value, onChange, onClear, resultCount, kind, resultsId, onClose }: ContentSearchProps) {
  const { lang } = useI18n();
  const en = lang === "en";
  const blog = kind === "blog";
  const hasQuery = value.trim().length > 0;
  const label = en ? (blog ? "Search the blog" : "Search guides") : (blog ? "Buscar en el blog" : "Buscar en las guías");
  const placeholder = en
    ? (blog ? "Search by topic: Bitcoin, savings, security…" : "Find a guide: Cash App, Coinbase, withdrawals…")
    : (blog ? "Busca por tema: Bitcoin, ahorro, seguridad…" : "Busca una guía: Cash App, Coinbase, retirar…");
  const count = resultCount === 1
    ? (en ? (blog ? "1 article" : "1 guide") : (blog ? "1 artículo" : "1 guía"))
    : (en ? `${resultCount} ${blog ? "articles" : "guides"}` : `${resultCount} ${blog ? "artículos" : "guías"}`);
  const empty = en
    ? (blog ? "No articles match that search." : "No guides match that search.")
    : (blog ? "No encontramos artículos con esa búsqueda." : "No encontramos guías con esa búsqueda.");

  return <div className="w-full">
    <div className="relative">
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        autoFocus={Boolean(onClose)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); if (onClose) onClose(); else onClear(); } }}
        aria-label={label}
        aria-controls={resultsId}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        className="h-11 rounded-md border-border bg-background pl-11 pr-12 text-base focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {(onClose || value) && <Button type="button" variant="ghost" size="icon" onClick={onClose ?? onClear} aria-label={onClose ? (en ? "Close search" : "Cerrar búsqueda") : (en ? "Clear search" : "Limpiar búsqueda")} className="absolute right-0 top-1/2 size-11 -translate-y-1/2 text-muted-foreground">
        <X aria-hidden className="size-4" />
      </Button>}
    </div>
    <div className="mt-2 flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
      {hasQuery ? <>
        <p role="status" aria-live="polite" className="text-muted-foreground">{resultCount ? count : empty}</p>
        {!resultCount && <Button type="button" variant="link" size="sm" onClick={onClear}>{en ? "Clear search" : "Borrar búsqueda"}</Button>}
      </> : null}
    </div>
  </div>;
}
