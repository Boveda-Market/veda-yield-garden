import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { onConsentChange, readChoice } from "@/lib/consent";
import { clarityAllowedPath, CLARITY_PROJECT_ID } from "@/lib/clarity";
import { useHostedSession } from "@/lib/session-host";
import { isTestAccount } from "@/lib/test-account";
import { isOperatorSession } from "@/lib/operators";

/** Only explicit consent loads replay; every text node is masked at the body. */
export function ClarityAnalytics() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const session = useHostedSession();
  const excluded = isTestAccount(session) || !!(session && isOperatorSession(session));
  useEffect(() => {
    let disposed = false;
    const sync = () => {
      const allowed = readChoice("analytics") === "granted" && clarityAllowedPath(path) && !excluded;
      if (!allowed) { window.clarity?.("consentv2", { analytics_Storage: "denied", ad_Storage: "denied" }); window.clarity?.("stop"); return; }
      if (disposed) return;
      if (!window.clarity) {
        const queue = (...args: unknown[]) => { queue.q.push(args); };
        queue.q = [] as unknown[][];
        window.clarity = queue;
        window.clarity("consentv2", { analytics_Storage: "granted", ad_Storage: "denied" });
        const script = document.createElement("script"); script.async = true; script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`; script.dataset["bovedaClarity"] = "true";
        script.onload = () => { if (readChoice("analytics") !== "granted" || disposed) window.clarity?.("stop"); };
        document.head.appendChild(script);
      } else { window.clarity("consentv2", { analytics_Storage: "granted", ad_Storage: "denied" }); window.clarity("start"); }
    };
    sync(); const unsubscribe = onConsentChange(sync);
    return () => { disposed = true; unsubscribe(); window.clarity?.("stop"); };
  }, [path, excluded]);
  return null;
}