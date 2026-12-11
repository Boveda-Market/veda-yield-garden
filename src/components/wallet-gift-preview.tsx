import { Suspense } from "react";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { lazyWithReload } from "@/lib/lazy-reload";
import { canViewGiftPreview } from "@/lib/vault-gift-preview";
import { useT } from "@/lib/i18n";

const VaultGiftsAdmin = lazyWithReload(() => import("@/components/vault-gifts-admin").then((module) => ({ default: module.VaultGiftsAdmin })));

/** Only the designated Privy account sees the compact gift entry; servers verify financial access separately. */
export function WalletGiftPreview({ banner = false }: { banner?: boolean }) {
  const session = useBovedaSession();
  const t = useT();
  if (!canViewGiftPreview({ ready: session.ready, authenticated: session.authenticated, email: session.security?.email })) return null;
  return <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">{t("Cargando…")}</p>}><VaultGiftsAdmin compact banner={banner} /></Suspense>;
}