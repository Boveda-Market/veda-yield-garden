import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { isPhone, type AppLink } from "@/lib/app-links";

/** Numbered in-app steps plus a direct button into the other app (deposit and withdrawal cards). */
export function OpenAppCard({ link, name, logo, label }: { link: AppLink; name: string; logo: string; label?: string }) {
  const { t, lang } = useI18n();
  const [phone, setPhone] = useState(false);
  useEffect(() => { setPhone(isPhone(navigator.userAgent)); }, []);
  const scheme = !link.href.startsWith("https://");
  const showButton = !link.mobileOnly || phone;
  return <div data-sofia="open-app" className="grid gap-2 rounded-lg border border-border bg-secondary/40 p-2">
    <details><summary className="min-h-8 cursor-pointer text-xs font-semibold">{t("Cómo hacerlo en {app}", { app: name })}</summary>
    <ol className="mt-1 grid list-decimal gap-1 pl-4 text-xs text-muted-foreground">{link.steps[lang === "en" ? "en" : "es"].map((s) => <li key={s}>{s}</li>)}</ol></details>
    {showButton ? <a href={link.href} {...(scheme ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-semibold hover:bg-muted"><img src={logo} alt="" className="size-5 rounded" />{label ?? t("Abrir {app}", { app: name })}<ExternalLink size={14} className="text-muted-foreground" /></a>
      : <p className="text-xs text-muted-foreground">{t("Abre {app} en tu celular para seguir estos pasos.", { app: name })}</p>}
  </div>;
}
