import { useEffect, useRef } from "react";
import { useHostedSession } from "@/lib/session-host";
import { isTestAccount } from "@/lib/test-account";
import { isOperatorSession } from "@/lib/operators";
import { recordJourneyObservation } from "@/lib/journey-analytics.functions";
import { canTrack, onConsentChange } from "@/lib/consent";
import { clearJourneyDraft, JOURNEY_ATTRIBUTION_CHANGED, readJourneyDraft } from "@/lib/journey-attribution";

/** Links an explicitly guided access to the verified account, never a browser identity. */
export function JourneyAttributionHost() {
  const session = useHostedSession();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    const id = session?.authenticated ? session.userId : null;
    if (previous.current && previous.current !== id) clearJourneyDraft();
    previous.current = id;
    if (!session?.authenticated || !id || isTestAccount(session) || isOperatorSession(session)) return;
    let cancelled = false, busy = false, recorded = false;
    const sync = async () => {
      if (busy || cancelled) return;
      if (!(await canTrack("analytics"))) { clearJourneyDraft(); return; }
      const draft = readJourneyDraft();
      if (recorded && !draft?.eligible) return;
      busy = true;
      try {
        const token = await session.getAccessToken?.();
        if (!token || cancelled) return;
        const guided = !!draft?.eligible;
        const r = await recordJourneyObservation({ data: { token, moment: recorded ? "guide" : "account", source: draft?.source ?? "other", guided, completed: guided && !!draft?.completed } });
        if (r.ok && !cancelled) {
          if (!recorded) {
            window.__lovableEvents?.track?.("project.account_access_ready", { guided });
            window.gtag?.("event", "account_access_ready", { guided });
          }
          recorded = true;
          if (guided) clearJourneyDraft();
        }
      } catch { /* Measurement never blocks access. */ } finally { busy = false; }
    };
    void sync();
    window.addEventListener(JOURNEY_ATTRIBUTION_CHANGED, sync);
    const consentUnsubscribe = onConsentChange(() => { void sync(); });
    const retry = window.setInterval(() => void sync(), 30_000);
    return () => { cancelled = true; consentUnsubscribe(); window.clearInterval(retry); window.removeEventListener(JOURNEY_ATTRIBUTION_CHANGED, sync); };
  }, [session?.authenticated, session?.userId]);
  return null;
}