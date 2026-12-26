import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { normalizeHomePath, originHomeSnapshot, rememberOriginHome, subscribeOriginHome } from "@/lib/origin-home";

/** One tracker survives page changes; internal exploration never replaces a valid entry home. */
export function OriginHomeHost() {
  const router = useRouter();
  useEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    rememberOriginHome(window.location.pathname, navigation?.type === "navigate");
    return router.subscribe("onResolved", () => rememberOriginHome(router.state.location.pathname));
  }, [router]);
  return null;
}

export function OriginHomeLink({ children, className, "aria-label": label }: { children: ReactNode; className?: string; "aria-label"?: string }) {
  const { lang } = useI18n();
  const origin = useSyncExternalStore(subscribeOriginHome, originHomeSnapshot, () => null);
  const to = origin ?? (lang === "en" ? "/en" : "/");
  return <Link to={to} className={className} aria-label={label ?? (lang === "en" ? "Bóveda Market — Home" : "Bóveda Market — Inicio")} onClick={(event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (normalizeHomePath(window.location.pathname) !== to) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }}>{children}</Link>;
}
