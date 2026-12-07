import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { canTrack, onConsentChange } from "@/lib/consent";
import { clarityAllowedPath, CLARITY_PROJECT_ID } from "@/lib/clarity";
import { useHostedSession } from "@/lib/session-host";
import { isTestAccount } from "@/lib/test-account";
import { isOperatorSession } from "@/lib/operators";

/** Shared regional consent policy; signed-in sessions are fully masked. */
export function ClarityAnalytics() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const session = useHostedSession();
  const excluded = isTestAccount(session) || !!(session && isOperatorSession(session));
  // Visitors only see public pages, so their text stays readable; signed-in screens show balances, so everything is masked.
  useEffect(() => {
    if (session) document.body.setAttribute("data-clarity-mask", "true");
    else document.body.removeAttribute("data-clarity-mask");
  }, [session]);
  useEffect(() => {
    let disposed = false;
    let revision = 0;
    const sync = async () => {
      const current = ++revision;
      const allowed = clarityAllowedPath(path) && !excluded && await canTrack("analytics");
      if (disposed || current !== revision) return;
      if (!allowed) { window.clarity?.("consentv2", { analytics_Storage: "denied", ad_Storage: "denied" }); window.clarity?.("stop"); return; }
      if (!window.clarity) {
        const queue = (...args: unknown[]) => { queue.q.push(args); };
        queue.q = [] as unknown[][];
        window.clarity = queue;
        window.clarity("consentv2", { analytics_Storage: "granted", ad_Storage: "denied" });
        const script = document.createElement("script"); script.async = true; script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`; script.dataset["bovedaClarity"] = "true";
        script.onload = () => { if (disposed) window.clarity?.("stop"); else void sync(); };
        document.head.appendChild(script);
      } else { window.clarity("consentv2", { analytics_Storage: "granted", ad_Storage: "denied" }); window.clarity("start"); }
    };
    void sync(); const unsubscribe = onConsentChange(() => { void sync(); });
    return () => { disposed = true; unsubscribe(); window.clarity?.("stop"); };
  }, [path, excluded]);
  return null;
}