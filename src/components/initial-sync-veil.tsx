import { useEffect, useState, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { useT } from "@/lib/i18n";

/** Presentation only: one bounded cover per mounted wallet, never on later refreshes. */
export function InitialSyncVeil({ pending, children }: { pending: boolean; children: ReactNode }) {
  const t = useT();
  const [released, setReleased] = useState(!pending);
  const [removed, setRemoved] = useState(!pending);
  useEffect(() => {
    if (!pending) setReleased(true);
  }, [pending]);
  useEffect(() => {
    const timer = setTimeout(() => setReleased(true), 6000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!released || removed) return;
    const timer = setTimeout(() => setRemoved(true), 300);
    return () => clearTimeout(timer);
  }, [released, removed]);
  return <>
    {/* Hidden (not just covered) until the first read settles: rows that appear while loading must not count as the page jumping. */}
    <div inert={!removed} aria-busy={!released} className={released ? undefined : "invisible"}>{children}</div>
    {!removed && <div
      data-testid="initial-sync-veil"
      aria-hidden={released}
      className={`fixed inset-0 z-40 flex items-center justify-center bg-background/85 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${released ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <div role="status" aria-live="polite" className="flex max-w-[calc(100%-3rem)] flex-col items-center gap-3 rounded-3xl border border-border/60 bg-card/95 px-7 py-6 text-center shadow-sm">
        <LoaderCircle aria-hidden="true" size={32} className="animate-spin text-primary motion-reduce:animate-none" />
        <p className="text-sm font-medium text-foreground">{t("Sincronizando billetera…")}</p>
      </div>
    </div>}
  </>;
}