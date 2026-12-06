import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { getAnalyticsId } from "@/lib/analytics.functions";

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

export function GoogleAnalytics() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const idRef = useRef<string | null>(null);
  const firstRef = useRef(true);

  useEffect(() => {
    // Queue events immediately: the first home-variant view can happen before the measurement ID arrives.
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) window.gtag = function () { window.dataLayer!.push(arguments); };
    let cancelled = false;
    getAnalyticsId().then((id) => {
      if (cancelled || !id || idRef.current) return;
      idRef.current = id;
      if (!document.querySelector("script[data-boveda-ga]")) {
        const s = document.createElement("script");
        s.async = true;
        s.dataset["bovedaGa"] = "true";
        s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
        document.head.appendChild(s);
      }
      window.gtag?.("set", "developer_id.dZjgwMW", true);
      window.gtag?.("js", new Date());
      window.gtag?.("config", id);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (firstRef.current) { firstRef.current = false; return; }
    if (window.gtag && idRef.current) window.gtag("event", "page_view", { page_path: pathname, page_location: window.location.href });
  }, [pathname]);

  return null;
}
