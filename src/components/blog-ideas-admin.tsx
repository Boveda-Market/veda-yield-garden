import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Search, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { AFFILIATE_PAYOUT_WALLET } from "@/lib/affiliate";
import { POSTS } from "./blog-layout";
import { INTENTS, WEEKLY_SEEDS, seedFor, type BlogIdea, type IdeaLang, type Intent, type SavedIdea } from "@/lib/blog-ideas";
import { approveBlogIdea, exploreBlogIdeas, listBlogIdeas, setBlogIdeaStatus } from "@/lib/blog-ideas.functions";

/** Operator-only: real Google search questions for a topic, 3 AI-picked article ideas to approve, and the approved queue. */
export function BlogIdeasAdmin() {
  const t = useT();
  const session = useBovedaSession();
  const explore = useServerFn(exploreBlogIdeas);
  const approve = useServerFn(approveBlogIdea);
  const list = useServerFn(listBlogIdeas);
  const mark = useServerFn(setBlogIdeaStatus);
  const [seed, setSeed] = useState<string>(() => seedFor(Date.now()));
  const [lang, setLang] = useState<IdeaLang>("es");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [res, setRes] = useState<{ groups: Record<Intent, string[]>; ideas: BlogIdea[]; seed: string } | null>(null);
  const [saved, setSaved] = useState<SavedIdea[] | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  if (session.walletAddress !== AFFILIATE_PAYOUT_WALLET) return null;
  async function token() { const v = await session.getAccessToken?.(); if (!v) throw new Error(); return v; }
  async function run() {
    setBusy(true); setMsg(""); setDone(new Set());
    try {
      const r = await explore({ data: { token: await token(), seed: seed.trim(), lang, existing: POSTS.map((p) => p.title).slice(0, 80) } });
      if (r.success) { setRes({ groups: r.groups, ideas: r.ideas, seed: seed.trim() }); if (!r.ideas.length) setMsg(t("Encontramos preguntas, pero no se pudieron elegir las mejores. Inténtalo de nuevo.")); }
      else setMsg(t(r.error));
    } catch { setMsg(t("No se pudieron buscar las preguntas. Inténtalo de nuevo.")); } finally { setBusy(false); }
  }
  async function loadSaved() {
    try { const r = await list({ data: { token: await token() } }); if (r.success) setSaved(r.items); else setMsg(t(r.error)); } catch { setMsg(t("No se pudieron cargar los temas.")); }
  }
  async function pick(i: BlogIdea) {
    if (!res) return;
    try { const r = await approve({ data: { token: await token(), idea: i, seed: res.seed } }); if (r.success) { setDone((s) => new Set(s).add(i.query)); void loadSaved(); } else setMsg(t(r.error)); }
    catch { setMsg(t("No se pudo guardar el tema.")); }
  }
  async function setStatus(s: SavedIdea, status: "written" | "dismissed") {
    try { const r = await mark({ data: { token: await token(), id: s.id, status } }); if (r.success) setSaved((xs) => status === "dismissed" ? xs?.filter((x) => x.id !== s.id) ?? null : xs?.map((x) => x.id === s.id ? { ...x, status } : x) ?? null); }
    catch { setMsg(t("No se pudo actualizar.")); }
  }
  return <section className="rounded-2xl border border-border bg-card p-5" aria-labelledby="blog-ideas-title">
    <h2 id="blog-ideas-title" className="flex items-center gap-2 font-display text-lg font-semibold"><Sparkles size={18} className="text-primary" />{t("Ideas para el blog")}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{t("Preguntas reales que la gente escribe en Google sobre un tema. Elegimos las 3 con más potencial de visitas; aprueba una y pídele a tu asistente que escriba el artículo.")}</p>
    <form className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex" onSubmit={(e) => { e.preventDefault(); void run(); }}>
      <label className="sr-only" htmlFor="blog-seed">{t("Tema")}</label>
      <input id="blog-seed" list="blog-seeds" value={seed} onChange={(e) => setSeed(e.target.value)} maxLength={60} className="h-10 min-w-0 rounded-xl border border-input bg-background px-3 text-sm sm:flex-1" />
      <datalist id="blog-seeds">{WEEKLY_SEEDS.map((s) => <option key={s} value={s} />)}</datalist>
      <Button type="submit" disabled={busy || seed.trim().length < 2} className="h-10"><Search size={16} aria-hidden />{busy ? t("Buscando…") : t("Explorar")}</Button>
      <div className="col-span-2 flex gap-1" role="group" aria-label={t("Idioma de búsqueda")}>{(["es", "en"] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${lang === l ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}>{l === "es" ? "Español" : "English"}</button>)}</div>
    </form>
    {msg && <p role="status" className="mt-3 text-sm text-muted-foreground">{msg}</p>}
    {res && res.ideas.length > 0 && <ol className="mt-4 space-y-3">{res.ideas.map((i, n) => <li key={i.query} className="rounded-xl border border-primary/30 bg-primary/5 p-4">
      <p className="text-xs font-semibold text-primary">#{n + 1} · {t(INTENTS[i.intent].label)} · {t("Potencial")} {i.score}/10</p>
      <p className="mt-1 font-semibold">{i.titleEs}</p>
      <p className="text-xs text-muted-foreground">{i.titleEn}</p>
      <p className="mt-2 text-sm"><span className="text-muted-foreground">{t("Búsqueda real:")}</span> «{i.query}»</p>
      <p className="mt-1 text-sm text-muted-foreground">{i.why}</p>
      <Button size="sm" className="mt-3" disabled={done.has(i.query)} onClick={() => void pick(i)}><Check size={15} aria-hidden />{done.has(i.query) ? t("Aprobado") : t("Aprobar tema")}</Button>
    </li>)}</ol>}
    {res && <details className="mt-4 rounded-xl border border-border p-3"><summary className="cursor-pointer text-sm font-semibold">{t("Todas las preguntas encontradas")} ({Object.values(res.groups).flat().length})</summary>
      <div className="mt-3 grid gap-4 sm:grid-cols-3">{(Object.keys(res.groups) as Intent[]).map((k) => <div key={k}><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t(INTENTS[k].label)}</p><ul className="mt-1 space-y-1 text-sm">{res.groups[k].length ? res.groups[k].map((q) => <li key={q} className="break-words">{q}</li>) : <li className="text-muted-foreground">—</li>}</ul></div>)}</div>
    </details>}
    <div className="mt-5 flex items-center justify-between gap-3"><h3 className="text-sm font-semibold">{t("Temas aprobados")}</h3><Button size="sm" variant="secondary" onClick={() => void loadSaved()}>{saved ? t("Actualizar") : t("Ver temas")}</Button></div>
    {saved && (saved.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">{t("Aún no hay temas aprobados.")}</p> :
      <ul className="mt-2 space-y-2">{saved.map((s) => <li key={s.id} className={`rounded-xl border p-3 ${s.status === "approved" ? "border-primary/40" : "border-border opacity-70"}`}>
        <p className="text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleDateString()} · {s.status === "written" ? t("Escrito") : t("Pendiente de escribir")} · {s.score}/10</p>
        <p className="mt-1 text-sm font-semibold">{s.titleEs}</p>
        <p className="text-xs text-muted-foreground">«{s.query}»</p>
        <div className="mt-1 flex gap-1">{s.status === "approved" && <Button size="sm" variant="ghost" className="px-2" onClick={() => void setStatus(s, "written")}><Check size={14} aria-hidden />{t("Marcar como escrito")}</Button>}<Button size="sm" variant="ghost" className="px-2" onClick={() => void setStatus(s, "dismissed")}><X size={14} aria-hidden />{t("Descartar")}</Button></div>
      </li>)}</ul>)}
  </section>;
}
