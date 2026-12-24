import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useT } from "@/lib/i18n";
import { claimPageRetry } from "@/lib/page-retry";
import { isChunkLoadError } from "@/lib/lazy-reload";

/** Retry only the route's load/render, never a payment callback or a full-page reload. */
export function PageLoadError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useT();
  const [recovering, setRecovering] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      let storage: Storage | undefined;
      try { storage = window.sessionStorage; } catch { /* Use the in-memory limit. */ }
      if (!isChunkLoadError(error) && claimPageRetry(window.location.pathname, Date.now(), storage)) {
        try { retry(); } finally { setRecovering(false); }
      } else setRecovering(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [error, retry]);

  if (recovering) return <div role="status" aria-live="polite" className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-4 text-center">
    <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-primary motion-reduce:animate-none" />
    <p className="text-sm text-muted-foreground">{t("Cargando…")}</p>
  </div>;

  return <div className="flex min-h-screen items-center justify-center bg-background px-4">
    <div className="max-w-md text-center">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">{t("Esta página no cargó")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("Algo falló de nuestro lado. Puedes intentar de nuevo o volver al inicio.")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button onClick={retry} className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">{t("Intentar de nuevo")}</button>
        <a href="/" className="inline-flex min-h-11 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">{t("Ir al inicio")}</a>
      </div>
    </div>
  </div>;
}