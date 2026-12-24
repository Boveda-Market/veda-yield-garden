import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { QrCode } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

const tile = "flex min-h-14 w-full min-w-0 items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 text-left text-sm font-semibold leading-tight transition-colors hover:border-primary/50 active:scale-[0.98]";

/** One large thumb-sized action of Billetera: a button, or a link when `to` is given. */
export function ActionTile({ icon: Icon, label, onClick, to }: { icon: LucideIcon; label: string; onClick?: () => void; to?: "/app" | "/invita" | "/portfolio" }) {
  const body = <><span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Icon size={20} aria-hidden /></span><span className="min-w-0">{label}</span></>;
  return to ? <Link to={to} className={tile}>{body}</Link> : <button type="button" onClick={onClick} className={tile}>{body}</button>;
}

/** Billetera's main actions: a 2-column grid of large tiles and one full-width button for the person's own QR code. */
export function WalletActionGrid({ children, onQr }: { children: ReactNode; onQr: () => void }) {
  const t = useT();
  return <section aria-label={t("Accesos rápidos")} className="space-y-2">
    <div className="grid grid-cols-2 gap-2">{children}</div>
    <Button type="button" onClick={onQr} className="min-h-12 w-full rounded-2xl font-semibold"><QrCode size={20} aria-hidden />{t("Recibir con mi código QR")}</Button>
  </section>;
}
