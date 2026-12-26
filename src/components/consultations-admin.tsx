import { isOperatorSession } from "@/lib/operators";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { GOAL_LABEL, type ConsultationRequest } from "@/lib/consultation";
import { listConsultations, setConsultationStatus } from "@/lib/consultation.functions";

/** Operator-only: stored consulting requests. The server re-verifies the operator on every call. */
export function ConsultationsAdmin() {
  const t = useT();
  const session = useBovedaSession();
  const list = useServerFn(listConsultations);
  const mark = useServerFn(setConsultationStatus);
  const [items, setItems] = useState<ConsultationRequest[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  if (!isOperatorSession(session)) return null;
  async function token() { const v = await session.getAccessToken?.(); if (!v) throw new Error(); return v; }
  async function load() {
    setBusy(true); setMsg("");
    try { const r = await list({ data: { token: await token() } }); if (r.success) setItems(r.items); else setMsg(t(r.error)); }
    catch { setMsg(t("No se pudieron cargar las solicitudes.")); } finally { setBusy(false); }
  }
  async function toggle(s: ConsultationRequest) {
    const status = s.status === "unread" ? "reviewed" : "unread";
    try { const r = await mark({ data: { token: await token(), id: s.id, status } }); if (r.success) setItems((xs) => xs?.map((x) => x.id === s.id ? { ...x, status } : x) ?? null); else setMsg(t(r.error)); }
    catch { setMsg(t("No se pudo actualizar.")); }
  }
  const unread = items?.filter((s) => s.status === "unread").length ?? 0;
  return <section className="mt-6 rounded-2xl border border-border bg-card p-5" aria-labelledby="consultations-title">
    <div className="flex items-center justify-between gap-3">
      <h2 id="consultations-title" className="flex min-w-0 items-center gap-2 font-display text-lg font-semibold"><Inbox size={18} className="shrink-0 text-primary" />{t("Solicitudes de consultoría")}{items && unread > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{unread} {t("nuevas")}</span>}</h2>
      <Button size="sm" variant="secondary" className="shrink-0" disabled={busy} onClick={() => void load()}>{busy ? t("Cargando…") : items ? t("Actualizar") : t("Ver solicitudes")}</Button>
    </div>
    {msg && <p className="mt-2 text-sm text-muted-foreground">{msg}</p>}
    {items && (items.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{t("Aún no hay solicitudes.")}</p> :
      <ul className="mt-4 space-y-2">{items.map((s) => <li key={s.id} className={`rounded-xl border p-3 ${s.status === "unread" ? "border-primary/40 bg-primary/5" : "border-border"}`}>
        <p className="text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleString()}{s.goal ? ` · ${t(GOAL_LABEL[s.goal] ?? "Otro")}` : ""}</p>
        <p className="mt-1 break-words text-sm font-semibold">{s.name}{s.company ? ` · ${s.company}` : ""}</p>
        <p className="break-all text-sm"><a href={`mailto:${s.email}`} className="underline underline-offset-4">{s.email}</a>{s.siteUrl ? <span className="text-muted-foreground"> · {s.siteUrl}</span> : null}</p>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm">{s.message}</p>
        <Button size="sm" variant="ghost" className="mt-1 px-2" onClick={() => void toggle(s)}>{s.status === "unread" ? t("Marcar como revisada") : t("Marcar como nueva")}</Button>
      </li>)}</ul>)}
  </section>;
}
