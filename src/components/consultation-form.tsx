import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { CONSULTATION_GOALS, consultationSchema } from "@/lib/consultation";
import { submitConsultation } from "@/lib/consultation.functions";

const COPY = {
  es: { name: "Nombre", email: "Email de contacto", company: "Empresa o proyecto (opcional)", message: "¿Qué quieres implementar?", placeholder: "Cuéntanos tu objetivo, cómo opera tu negocio y qué necesitas resolver.", consent: "Autorizo el uso de estos datos para responder a mi solicitud.", privacy: "Privacidad", send: "Enviar solicitud", sending: "Enviando solicitud…", invalid: "Revisa tu nombre, email y mensaje (mínimo 10 caracteres), y acepta el uso de tus datos.", unavailable: "No pudimos enviar tu solicitud. Inténtalo más tarde o escribe a solutions@bovedamarket.app.", wait: "Espera un minuto antes de volver a enviar.", success: "Solicitud recibida", successBody: "Bóveda Strategic Solutions recibió tu solicitud. Te contactaremos por el email que indicaste.", note: "Solo para evaluar tu proyecto. No envíes contraseñas, llaves privadas ni datos financieros sensibles.", site: "Página web (opcional)", sitePlaceholder: "tunegocio.com", invalidSite: "Revisa la dirección de tu página web. Ejemplo: tunegocio.com", goal: "¿Qué buscas primero? (opcional)", goals: { clients: "Atraer más clientes", crypto: "Aceptar pagos cripto", redesign: "Rediseñar mi página", "new-site": "Crear una página nueva", search: "Aparecer en Google", other: "Otro" }, webMessage: "¿Qué quieres lograr con tu página?", webPlaceholder: "Cuéntanos a qué se dedica tu negocio y qué tipo de clientes quieres atraer." },
  en: { name: "Name", email: "Contact email", company: "Company or project (optional)", message: "What would you like to implement?", placeholder: "Tell us your goal, how your business operates and what you need to solve.", consent: "I authorize the use of this information to respond to my request.", privacy: "Privacy", send: "Send request", sending: "Sending request…", invalid: "Check your name, email and message (at least 10 characters), and consent to the use of your information.", unavailable: "We could not send your request. Try again later or email solutions@bovedamarket.app.", wait: "Wait one minute before sending again.", success: "Request received", successBody: "Bóveda Strategic Solutions received your request. We will contact you at the email you provided.", note: "For project evaluation only. Do not send passwords, private keys or sensitive financial information.", site: "Website (optional)", sitePlaceholder: "yourbusiness.com", invalidSite: "Check your website address. Example: yourbusiness.com", goal: "What do you need first? (optional)", goals: { clients: "Attract more customers", crypto: "Accept crypto payments", redesign: "Redesign my website", "new-site": "Build a new website", search: "Show up on Google", other: "Other" }, webMessage: "What do you want your website to achieve?", webPlaceholder: "Tell us what your business does and which customers you want to attract." },
} as const;

const RECEIPT = {
  es: { thanks: "Gracias por escribirnos. Te responderemos a", next: "Próximos pasos", review: "Revisaremos tu objetivo y tu página web, si la compartiste.", ideas: "Te enviaremos ideas concretas para atraer clientes y evaluar pagos o reserva.", site: "Página web", goal: "Objetivo", explore: "Explorar Bóveda Market", again: "Enviar otra solicitud" },
  en: { thanks: "Thanks for reaching out. We’ll reply to", next: "Next steps", review: "We’ll review your goal and website, if shared.", ideas: "We’ll send practical ideas to attract customers and explore payments or reserves.", site: "Website", goal: "Goal", explore: "Explore Bóveda Market", again: "Send another request" },
} as const;

/** `web` adds the website address and quick-goal fields used by the web-consulting page. */
export function ConsultationForm({ web = false }: { web?: boolean }) {
  const { lang } = useI18n();
  const c = COPY[lang];
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const submissionId = useRef("");
  const send = useServerFn(submitConsultation);
  const mutation = useMutation({ mutationFn: send });
  const receipt = useRef<HTMLDivElement>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (mutation.data?.success) {
      receipt.current?.focus({ preventScroll: true });
      receipt.current?.scrollIntoView({ block: "center" });
    }
  }, [mutation.data?.success]);
  if (mutation.data?.success) {
    const r = RECEIPT[lang];
    const submitted = consultationSchema.safeParse(mutation.variables?.data).data;
    return <div ref={receipt} tabIndex={-1} role="status" aria-label={c.success} className="rounded-2xl border border-border bg-card p-5 outline-hidden sm:p-6">
      <CheckCircle2 className="text-sofia-text" size={32} aria-hidden />
      <h3 className="mt-3 text-xl font-semibold">{c.success}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{r.thanks} <strong className="break-all font-semibold text-foreground">{submitted?.email}</strong>.</p>
      <h4 className="mt-4 text-sm font-semibold">{r.next}</h4>
      <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground"><li>{r.review}</li><li>{r.ideas}</li></ol>
      {(submitted?.siteUrl || submitted?.goal) && <dl className="mt-4 space-y-2 rounded-xl border border-border bg-background p-3 text-xs leading-5">
        {submitted.siteUrl && <div><dt className="text-muted-foreground">{r.site}</dt><dd className="break-all font-medium">{submitted.siteUrl}</dd></div>}
        {submitted.goal && <div><dt className="text-muted-foreground">{r.goal}</dt><dd className="font-medium">{c.goals[submitted.goal]}</dd></div>}
      </dl>}
      <Button asChild variant="outline" className="mt-5 h-12 w-full text-sofia-text"><Link to={lang === "en" ? "/en" : "/"}>{r.explore}<ArrowRight size={16} /></Link></Button>
      <Button type="button" variant="ghost" className="mt-1 min-h-11 w-full text-muted-foreground" onClick={() => { mutation.reset(); setError(""); submissionId.current = ""; }}>{r.again}</Button>
    </div>;
  }
  return <form className={web ? "space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5" : "space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-7"} onChange={() => { setError(""); submissionId.current = ""; }} onSubmit={(event) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    submissionId.current ||= crypto.randomUUID();
    const parsed = consultationSchema.safeParse({ name: form.get("name"), email: form.get("email"), company: form.get("company"), message: form.get("message"), siteUrl: form.get("siteUrl") ?? "", goal: form.get("goal") ?? "", consent: form.get("consent") === "on", website: form.get("website"), submissionId: submissionId.current });
    if (!parsed.success) { setError(parsed.error.issues.some((issue) => issue.path[0] === "siteUrl") ? c.invalidSite : c.invalid); return; }
    mutation.mutate({ data: parsed.data }, { onSuccess: (result) => { if (!result.success) setError(result.reason === "wait" ? c.wait : c.unavailable); }, onError: () => setError(c.unavailable) });
  }}>
    <fieldset disabled={mutation.isPending} className={web ? "space-y-3" : "space-y-4"}>
      <div className={web ? "grid grid-cols-2 items-end gap-3" : "grid gap-4 sm:grid-cols-2"}><label className="block text-sm font-medium" htmlFor="consultation-name">{c.name}<Input id="consultation-name" name="name" required minLength={2} maxLength={100} autoComplete="name" className={web ? "mt-1 h-11" : "mt-2 h-11"} /></label><label className="block text-sm font-medium" htmlFor="consultation-email">{c.email}<Input id="consultation-email" name="email" type="email" required maxLength={254} autoComplete="email" className={web ? "mt-1 h-11" : "mt-2 h-11"} /></label></div>
      <div className={web ? "grid grid-cols-2 items-end gap-3" : "contents"}><label className="block text-sm font-medium" htmlFor="consultation-company">{c.company}<Input id="consultation-company" name="company" maxLength={120} autoComplete="organization" className={web ? "mt-1 h-11" : "mt-2 h-11"} /></label>
      {web && <label className="block text-sm font-medium" htmlFor="consultation-site">{c.site}<Input id="consultation-site" name="siteUrl" type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={200} autoComplete="url" placeholder={c.sitePlaceholder} className={web ? "mt-1 h-11" : "mt-2 h-11"} /></label>}</div>
      {web && <>
        <fieldset><legend className="text-sm font-medium">{c.goal}</legend><div className="mt-1 grid grid-cols-2 gap-1.5">{CONSULTATION_GOALS.map((goal) => <label key={goal} className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-background px-2 py-1 text-center text-xs leading-4 has-checked:border-primary has-checked:bg-primary/10 has-checked:font-semibold has-focus-visible:ring-2 has-focus-visible:ring-ring"><input type="radio" name="goal" value={goal} className="sr-only" />{c.goals[goal]}</label>)}</div></fieldset>
      </>}
      <label className="block text-sm font-medium" htmlFor="consultation-message">{web ? c.webMessage : c.message}<Textarea id="consultation-message" name="message" required minLength={10} maxLength={2000} placeholder={web ? c.webPlaceholder : c.placeholder} className={web ? "mt-1 h-20 min-h-20" : "mt-2 min-h-28"} /></label>
      <div hidden aria-hidden="true"><label htmlFor="consultation-website">Website</label><input id="consultation-website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></div>
      <div className="flex items-start gap-3"><input id="consultation-consent" name="consent" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-primary" /><label htmlFor="consultation-consent" className="text-xs leading-5 text-muted-foreground">{c.consent} <Link to={lang === "en" ? "/en/privacy" : "/privacidad"} className="text-foreground underline underline-offset-4">{c.privacy}</Link></label></div>
    </fieldset>
    {error && <p role="alert" className="text-sm leading-5 text-destructive">{error}</p>}
    <Button type="submit" disabled={!ready || mutation.isPending} className="h-12 w-full">{mutation.isPending ? <><LoaderCircle size={16} className="animate-spin" />{c.sending}</> : <>{c.send}<ArrowRight size={16} /></>}</Button>
    <p className={web ? "text-xs leading-4 text-muted-foreground" : "text-xs leading-5 text-muted-foreground"}>{c.note}</p>
  </form>;
}
