import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";

type ContentSearchProps = {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  resultCount: number;
  kind: "blog" | "guides";
  resultsId: string;
};

/** Compact in-page search shared by the blog and guides indexes. */
export function ContentSearch({ value, onChange, onClear, resultCount, kind, resultsId }: ContentSearchProps) {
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
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Escape" && value) { event.preventDefault(); onClear(); } }}
        aria-label={label}
        aria-controls={resultsId}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        className="h-12 rounded-2xl border-border/80 bg-card/80 pl-11 pr-12 text-sm shadow-sm backdrop-blur-sm focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && <button type="button" onClick={onClear} aria-label={en ? "Clear search" : "Limpiar búsqueda"} className="absolute right-0.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground">
        <X aria-hidden className="size-4" />
      </button>}
    </div>
    <div className="mt-2 flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
      {hasQuery ? <>
        <p role="status" aria-live="polite" className="text-muted-foreground">{resultCount ? count : empty}</p>
        {!resultCount && <button type="button" onClick={onClear} className="min-h-6 font-semibold text-primary underline underline-offset-4">{en ? "Clear search" : "Borrar búsqueda"}</button>}
      </> : <p className="text-muted-foreground">{en ? "Search by title, topic or service." : "Busca por título, tema o servicio."}</p>}
    </div>
  </div>;
}
