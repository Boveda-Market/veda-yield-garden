import { isOperatorSession } from "@/lib/operators";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, ExternalLink, FileText, Flame, PenLine, Search, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { AFFILIATE_PAYOUT_WALLET } from "@/lib/affiliate";
import { POSTS } from "./blog-layout";
import { COUNTRIES, DEFAULT_COUNTRY, INTENTS, WEEKLY_SEEDS, seedFor, trendsUrl, type BlogIdea, type DailyTrend, type Country, type IdeaLang, type Intent, type SavedIdea } from "@/lib/blog-ideas";
import { approveBlogIdea, dailyBlogTrends, draftBlogIdea, exploreBlogIdeas, listBlogIdeas, saveBlogDraft, setBlogIdeaStatus } from "@/lib/blog-ideas.functions";

const STATUS_LABEL: Record<SavedIdea["status"], string> = { approved: "Pendiente de redactar", drafted: "Borrador listo para revisar", ready: "Aprobado para publicar", written: "Publicado", dismissed: "Descartado" };

/** Operator-only: real Google search questions for a topic, 3 AI-picked article ideas to approve, and the approved queue. */
export function BlogIdeasAdmin() {
  const t = useT();
  const session = useBovedaSession();
  const explore = useServerFn(exploreBlogIdeas);
  const approve = useServerFn(approveBlogIdea);
  const list = useServerFn(listBlogIdeas);
  const mark = useServerFn(setBlogIdeaStatus);
  const draft = useServerFn(draftBlogIdea);
  const saveDraft = useServerFn(saveBlogDraft);
  const trendsFn = useServerFn(dailyBlogTrends);
  const [trends, setTrends] = useState<{ country: Country; items: DailyTrend[] } | null>(null);
  const [trendsBusy, setTrendsBusy] = useState(false);
  const [country, setCountry] = useState<Country>(DEFAULT_COUNTRY);
  const [drafting, setDrafting] = useState<string | null>(null);
  const [open, setOpen] = useState<{ id: string; lang: IdeaLang; es: string; en: string; dirty: boolean } | null>(null);
  const [seed, setSeed] = useState<string>(() => seedFor(Date.now()));
  const [lang, setLang] = useState<IdeaLang>("es");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [res, setRes] = useState<{ groups: Record<Intent, string[]>; ideas: BlogIdea[]; seed: string; country: Country } | null>(null);
  const [saved, setSaved] = useState<SavedIdea[] | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  if (!isOperatorSession(session)) return null;
  async function token() { const v = await session.getAccessToken?.(); if (!v) throw new Error(); return v; }
  async function run() {
    setBusy(true); setMsg(""); setDone(new Set());
    try {
      const r = await explore({ data: { token: await token(), seed: seed.trim(), lang, country, existing: POSTS.map((p) => p.title).slice(0, 80) } });
      if (r.success) { setRes({ groups: r.groups, ideas: r.ideas, seed: seed.trim(), country }); if (!r.ideas.length) setMsg(t("Encontramos preguntas, pero no se pudieron elegir las mejores. Inténtalo de nuevo.")); }
      else setMsg(t(r.error));
    } catch { setMsg(t("No se pudieron buscar las preguntas. Inténtalo de nuevo.")); } finally { setBusy(false); }
  }
  async function loadTrends() {
    setTrendsBusy(true); setMsg("");
    try { const r = await trendsFn({ data: { token: await token(), country } }); if (r.success) setTrends({ country, items: r.items }); else setMsg(t(r.error)); }
    catch { setMsg(t("No se pudieron cargar las tendencias de hoy. Inténtalo de nuevo.")); } finally { setTrendsBusy(false); }
  }
  async function loadSaved() {
    try { const r = await list({ data: { token: await token() } }); if (r.success) setSaved(r.items); else setMsg(t(r.error)); } catch { setMsg(t("No se pudieron cargar los temas.")); }
  }
  async function pick(i: BlogIdea) {
    if (!res) return;
    try { const r = await approve({ data: { token: await token(), idea: i, seed: res.seed, country: res.country } }); if (r.success) { setDone((s) => new Set(s).add(i.query)); void loadSaved(); } else setMsg(t(r.error)); }
    catch { setMsg(t("No se pudo guardar el tema.")); }
  }
  async function write(s: SavedIdea) {
    setDrafting(s.id); setMsg("");
    try {
      const r = await draft({ data: { token: await token(), id: s.id, existing: POSTS.slice(0, 80).map((p) => `${p.title} — ${p.to} — ${p.toEn}`.slice(0, 200)) } });
      if (r.success) { setSaved((xs) => xs?.map((x) => x.id === s.id ? { ...x, status: "drafted", draftEs: r.draftEs, draftEn: r.draftEn, draftedAt: new Date().toISOString() } : x) ?? null); setOpen({ id: s.id, lang: "es", es: r.draftEs, en: r.draftEn, dirty: false }); }
      else setMsg(t(r.error));
    } catch { setMsg(t("No se pudo redactar el borrador. Inténtalo de nuevo en un momento.")); } finally { setDrafting(null); }
  }
  async function keep() {
    if (!open) return;
    try { const r = await saveDraft({ data: { token: await token(), id: open.id, draftEs: open.es, draftEn: open.en } }); if (r.success) { setSaved((xs) => xs?.map((x) => x.id === open.id ? { ...x, draftEs: open.es, draftEn: open.en } : x) ?? null); setOpen({ ...open, dirty: false }); setMsg(t("Borrador guardado.")); } else setMsg(t(r.error)); }
    catch { setMsg(t("No se pudo guardar el borrador.")); }
  }
  async function setStatus(s: SavedIdea, status: "approved" | "drafted" | "ready" | "written" | "dismissed") {
    if (status === "dismissed" && !window.confirm(t("¿Descartar este tema? Podrás recuperarlo luego en «Descartados»."))) return;
    try { const r = await mark({ data: { token: await token(), id: s.id, status } }); if (r.success) setSaved((xs) => xs?.map((x) => x.id === s.id ? { ...x, status } : x) ?? null); }
    catch { setMsg(t("No se pudo actualizar.")); }
  }
  return <section className="rounded-2xl border border-border bg-card p-5" aria-labelledby="blog-ideas-title">
    <h2 id="blog-ideas-title" className="flex items-center gap-2 font-display text-lg font-semibold"><Sparkles size={18} className="text-primary" />{t("Ideas para el blog")}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{t("Preguntas reales que la gente escribe en Google sobre un tema. Elegimos las 3 con más potencial de visitas; aprueba una, pide el borrador, revísalo y apruébalo para publicar.")}</p>
    <form className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex" onSubmit={(e) => { e.preventDefault(); void run(); }}>
      <label className="sr-only" htmlFor="blog-seed">{t("Tema")}</label>
      <input id="blog-seed" list="blog-seeds" value={seed} onChange={(e) => setSeed(e.target.value)} maxLength={60} className="h-10 min-w-0 rounded-xl border border-input bg-background px-3 text-sm sm:flex-1" />
      <datalist id="blog-seeds">{WEEKLY_SEEDS.map((s) => <option key={s} value={s} />)}</datalist>
      <Button type="submit" disabled={busy || seed.trim().length < 2} className="h-10"><Search size={16} aria-hidden />{busy ? t("Buscando…") : t("Explorar")}</Button>
      <div className="col-span-2 flex gap-1" role="group" aria-label={t("Idioma de búsqueda")}>{(["es", "en"] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${lang === l ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}>{l === "es" ? "Español" : "English"}</button>)}
        <label className="sr-only" htmlFor="blog-country">{t("País")}</label>
        <select id="blog-country" value={country} onChange={(e) => setCountry(e.target.value as Country)} className="ml-auto h-7 rounded-full border border-border bg-background px-2 text-xs font-semibold">{(Object.keys(COUNTRIES) as Country[]).map((c) => <option key={c} value={c}>{COUNTRIES[c].label}</option>)}</select></div>
    </form>
    <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"><p className="min-w-0 text-xs text-muted-foreground">{t("Lo más buscado hoy en Google en")} {COUNTRIES[country].label}</p><Button size="sm" variant="secondary" disabled={trendsBusy} onClick={() => void loadTrends()}><Flame size={14} aria-hidden />{trendsBusy ? t("Cargando…") : trends ? t("Actualizar") : t("Tendencias de hoy")}</Button></div>
    {trends && <div className="mt-2 rounded-xl border border-border p-3">
      <p className="text-xs text-muted-foreground">{t("Fuente: Google Trends")} · {COUNTRIES[trends.country].label}. {t("Toca un tema para explorar sus preguntas.")}</p>
      {trends.items.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">{t("Google no muestra tendencias para este país ahora.")}</p> :
      <ul className="mt-2 space-y-1">{trends.items.map((x) => <li key={x.title} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm">
        <button type="button" onClick={() => { setSeed(x.title.slice(0, 60)); setCountry(trends.country); }} className="min-h-9 min-w-0 text-left"><span className="font-semibold">{x.title}</span>{x.traffic && <span className="ml-1 text-xs text-muted-foreground">· {x.traffic} {t("búsquedas")}</span>}{x.news && <span className="block truncate text-xs text-muted-foreground">{x.news.source}: {x.news.title}</span>}</button>
        <a href={trendsUrl(x.title, trends.country, lang)} target="_blank" rel="noopener noreferrer" aria-label={`${t("Ver en Google Trends")}: ${x.title}`} className="inline-flex size-9 items-center justify-center rounded-md text-primary"><ExternalLink size={15} aria-hidden /></a>
      </li>)}</ul>}
    </div>}
    {msg && <p role="status" className="mt-3 text-sm text-muted-foreground">{msg}</p>}
    {res && res.ideas.length > 0 && <ol className="mt-4 space-y-3">{res.ideas.map((i, n) => <li key={i.query} className="rounded-xl border border-primary/30 bg-primary/5 p-4">
      <p className="text-xs font-semibold text-primary">#{n + 1} · {t(INTENTS[i.intent].label)} · {t("Potencial")} {i.score}/10</p>
      <p className="mt-1 font-semibold">{i.titleEs}</p>
      <p className="text-xs text-muted-foreground">{i.titleEn}</p>
      <p className="mt-2 text-sm"><span className="text-muted-foreground">{t("Búsqueda real:")}</span> «{i.query}»</p>
      <p className="mt-1 text-sm text-muted-foreground">{i.why}</p>
      <Button size="sm" className="mt-3" disabled={done.has(i.query)} onClick={() => void pick(i)}><Check size={15} aria-hidden />{done.has(i.query) ? t("Aprobado") : t("Aprobar tema")}</Button>
      <span className="ml-1"><a href={trendsUrl(i.query, res.country, lang)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-xs font-semibold text-primary underline-offset-2 hover:underline"><ExternalLink size={13} aria-hidden />{t("Ver en Google Trends")}</a></span>
    </li>)}</ol>}
    {res && <details className="mt-4 rounded-xl border border-border p-3"><summary className="cursor-pointer text-sm font-semibold">{t("Todas las preguntas encontradas")} ({Object.values(res.groups).flat().length})</summary>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{(Object.keys(res.groups) as Intent[]).map((k) => <div key={k}><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t(INTENTS[k].label)}</p><ul className="mt-1 space-y-1 text-sm">{res.groups[k].length ? res.groups[k].map((q) => <li key={q} className="break-words">{q}</li>) : <li className="text-muted-foreground">—</li>}</ul></div>)}</div>
    </details>}
    <div className="mt-5 flex items-center justify-between gap-3"><h3 className="text-sm font-semibold">{t("Temas aprobados")}</h3><Button size="sm" variant="secondary" onClick={() => void loadSaved()}>{saved ? t("Actualizar") : t("Ver temas")}</Button></div>
    {saved && (saved.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">{t("Aún no hay temas aprobados.")}</p> :
      <><ul className="mt-2 space-y-2">{saved.filter((s) => s.status !== "dismissed").map((s) => <li key={s.id} className={`rounded-xl border p-3 ${s.status !== "written" ? "border-primary/40" : "border-border opacity-70"}`}>
        <p className="text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleDateString()} · {COUNTRIES[s.country]?.label ?? s.country} · {t(STATUS_LABEL[s.status])} · {s.score}/10</p>
        <p className="mt-1 text-sm font-semibold">{s.titleEs}</p>
        <p className="text-xs text-muted-foreground">«{s.query}» <a href={trendsUrl(s.query, s.country, lang)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-xs font-semibold text-primary underline-offset-2 hover:underline"><ExternalLink size={13} aria-hidden />{t("Ver en Google Trends")}</a></p>
        <div className="mt-2 flex flex-wrap gap-1">
          {s.status !== "written" && <Button size="sm" variant={s.draftEs ? "secondary" : "default"} disabled={drafting !== null} onClick={() => { if (s.draftEs && !window.confirm(t("¿Rehacer el borrador? Se reemplaza el actual con uno nuevo."))) return; void write(s); }}><PenLine size={14} aria-hidden />{drafting === s.id ? t("Redactando… (1-2 min)") : s.draftEs ? t("Rehacer borrador") : t("Redactar borrador")}</Button>}
          {s.draftEs && s.draftEn && <Button size="sm" variant="secondary" onClick={() => setOpen(open?.id === s.id ? null : { id: s.id, lang: "es", es: s.draftEs!, en: s.draftEn!, dirty: false })}><FileText size={14} aria-hidden />{open?.id === s.id ? t("Ocultar borrador") : t("Revisar borrador")}</Button>}
          {s.status === "drafted" && <Button size="sm" onClick={() => void setStatus(s, "ready")}><Check size={14} aria-hidden />{t("Aprobar para publicar")}</Button>}
          {s.status === "ready" && <Button size="sm" variant="ghost" className="px-2" onClick={() => void setStatus(s, "written")}><Check size={14} aria-hidden />{t("Marcar como publicado")}</Button>}<Button size="sm" variant="ghost" className="px-2" onClick={() => void setStatus(s, "dismissed")}><X size={14} aria-hidden />{t("Descartar")}</Button></div>
        {s.status === "ready" && <p className="mt-2 rounded-lg bg-primary/10 p-2 text-xs">{t("Aprobado. Pídele a tu asistente: «Publica el borrador aprobado» y lo convertirá en artículo con portada y versión en inglés.")}</p>}
        {open?.id === s.id && <div className="mt-3 space-y-2">
          <div className="flex items-center gap-1" role="group" aria-label={t("Idioma del borrador")}>{(["es", "en"] as const).map((l) => <button key={l} type="button" aria-pressed={open.lang === l} onClick={() => setOpen({ ...open, lang: l })} className={`rounded-full border px-3 py-1 text-xs font-semibold ${open.lang === l ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}>{l === "es" ? "Español" : "English"}</button>)}
            <Button size="sm" variant="ghost" className="ml-auto px-2" onClick={() => { void navigator.clipboard?.writeText(open.lang === "es" ? open.es : open.en); setMsg(t("Borrador copiado.")); }}><Copy size={14} aria-hidden />{t("Copiar")}</Button></div>
          <label className="sr-only" htmlFor={`draft-${s.id}`}>{t("Borrador")}</label>
          <textarea id={`draft-${s.id}`} value={open.lang === "es" ? open.es : open.en} onChange={(e) => setOpen({ ...open, [open.lang]: e.target.value, dirty: true })} rows={16} className="w-full rounded-xl border border-input bg-background p-3 font-mono text-xs leading-relaxed" />
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"><p className="min-w-0 text-xs text-muted-foreground">{t("Revisa los datos marcados [DATO POR VERIFICAR] antes de aprobar.")}</p><Button size="sm" variant="secondary" onClick={() => { if (open.dirty && !window.confirm(t("Tienes cambios sin guardar. ¿Cerrar de todos modos?"))) return; setOpen(null); }}><X size={14} aria-hidden />{t("Cerrar borrador")}</Button></div>
          {open.dirty && <Button size="sm" onClick={() => void keep()}>{t("Guardar cambios")}</Button>}
        </div>}
      </li>)}</ul>
      {saved.some((s) => s.status === "dismissed") && <details className="mt-3 rounded-xl border border-border p-3"><summary className="cursor-pointer text-sm font-semibold">{t("Descartados")} ({saved.filter((s) => s.status === "dismissed").length})</summary><ul className="mt-2 space-y-2">{saved.filter((s) => s.status === "dismissed").map((s) => <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm"><span className="min-w-0 truncate">{s.titleEs}</span><Button size="sm" variant="secondary" onClick={() => void setStatus(s, s.draftEs ? "drafted" : "approved")}>{t("Recuperar")}</Button></li>)}</ul></details>}</>)}
  </section>;
}
