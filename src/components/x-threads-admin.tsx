import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { isOperatorSession } from "@/lib/operators";
import { threadProblems, xLength, X_MAX } from "@/lib/x-threads";
import { draftXThread, sendXThreadToBuffer } from "@/lib/x-threads.functions";
import { POSTS } from "./blog-layout";

/** Operator-only: turn a blog article (or a hot topic) into an X thread, edit it, and send it to Buffer as a draft for approval. */
export function XThreadsAdmin() {
  const session = useBovedaSession();
  const draft = useServerFn(draftXThread);
  const send = useServerFn(sendXThreadToBuffer);
  const [idx, setIdx] = useState(0);
  const [lang, setLang] = useState<"es" | "en">("es");
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState<"" | "draft" | "send">("");
  const [msg, setMsg] = useState("");
  const [res, setRes] = useState<{ angle: string; posts: string[]; link: string; title: string } | null>(null);
  if (!isOperatorSession(session)) return null;
  const post = POSTS[idx];
  async function token() { const v = await session.getAccessToken?.(); if (!v) throw new Error(); return v; }
  async function run() {
    if (!post) return;
    setBusy("draft"); setMsg("");
    const title = lang === "es" ? post.title : post.titleEn;
    try {
      const r = await draft({ data: { token: await token(), lang, path: lang === "es" ? post.to : post.toEn, title, desc: lang === "es" ? post.desc : post.descEn, ...(topic.trim() ? { topic: topic.trim() } : {}) } });
      if (r.success) setRes({ angle: r.angle, posts: r.posts, link: r.link, title }); else setMsg(r.error);
    } catch { setMsg("No se pudo redactar el hilo. Inténtalo de nuevo."); } finally { setBusy(""); }
  }
  async function toBuffer() {
    if (!res) return;
    setBusy("send"); setMsg("");
    try { const r = await send({ data: { token: await token(), posts: res.posts, link: res.link, title: res.title } }); setMsg(r.success ? "✅ Borrador enviado a Buffer. Te llegó el aviso a Telegram para aprobarlo." : r.error); }
    catch { setMsg("No se pudo enviar a Buffer. Inténtalo de nuevo."); } finally { setBusy(""); }
  }
  const problems = res ? threadProblems(res.posts, res.link) : [];
  return (
    <section className="space-y-3">
      <div><h2 className="text-lg font-bold">Hilos para X</h2><p className="text-sm text-muted-foreground">Convierte un artículo en un hilo para @bovedamarket. El enlace va en el último post y nada se publica sin tu aprobación en Buffer.</p></div>
      <label className="block text-sm font-medium">Artículo
        <select value={idx} onChange={(e) => { setIdx(Number(e.target.value)); setRes(null); }} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
          {POSTS.map((p, i) => <option key={p.to} value={i}>{p.title}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">Coyuntura o ángulo (opcional)
        <input value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={300} placeholder="Ej.: la Fed subió tasas esta semana" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {(["es", "en"] as const).map((l) => <button key={l} type="button" onClick={() => setLang(l)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${lang === l ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{l === "es" ? "Español" : "English"}</button>)}
        <Button onClick={run} disabled={!!busy} size="sm"><Sparkles size={15} aria-hidden />{busy === "draft" ? "Redactando…" : "Generar hilo"}</Button>
      </div>
      {res && (
        <div className="space-y-2">
          {res.angle && <p className="rounded-lg bg-secondary p-2 text-xs"><b>Ángulo:</b> {res.angle}</p>}
          {res.posts.map((p, i) => { const n = xLength(p); return (
            <div key={i} className="rounded-xl border border-border p-2">
              <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>{i + 1}/{res.posts.length}</span><span className={n > X_MAX ? "font-bold text-destructive" : ""}>{n}/{X_MAX}</span></div>
              <textarea aria-label={`Post ${i + 1}`} value={p} rows={4} onChange={(e) => setRes({ ...res, posts: res.posts.map((x, j) => j === i ? e.target.value : x) })} className="w-full resize-y rounded-lg bg-background p-2 text-sm" />
            </div>); })}
          {problems.length > 0 && <ul className="text-xs text-destructive">{problems.map((p) => <li key={p}>• {p}</li>)}</ul>}
          <Button onClick={toBuffer} disabled={!!busy || problems.length > 0} className="w-full"><Send size={15} aria-hidden />{busy === "send" ? "Enviando…" : "Enviar borrador a Buffer"}</Button>
        </div>
      )}
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </section>
  );
}
