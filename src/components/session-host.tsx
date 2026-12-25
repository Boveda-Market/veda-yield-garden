import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { BovedaSessionContext } from "@/hooks/use-boveda-session";
import { requestSessionEngine, useHostedSession, useSessionEngineWanted } from "@/lib/session-host";
import { PENDING_PLAY_CHANGED, peekPendingPlay, peekResumePlay } from "@/lib/resume-deposit";

const PrivyAccess = lazyWithReload(() => import("./privy-access"));
const FirstPlayFunding = lazyWithReload(() => import("./first-play-journey").then((m) => ({ default: m.FirstPlayFunding })));

/** Mounted once in the root: loads the secure-access engine the first time a screen needs it and never unmounts it. */
export function SessionEngineHost() {
  const wanted = useSessionEngineWanted();
  return <><PendingPlayReturn />{wanted && <Suspense fallback={null}><PrivyAccess>{null}</PrivyAccess></Suspense>}</>;
}

/** OAuth may return to any public page. Only the verified provider session permits continuation. */
export function PendingPlayReturn() {
  const session = useHostedSession();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const changed = () => { if (peekPendingPlay()) requestSessionEngine(); setRevision((v) => v + 1); };
    changed();
    window.addEventListener(PENDING_PLAY_CHANGED, changed);
    window.addEventListener("pageshow", changed);
    return () => { window.removeEventListener(PENDING_PLAY_CHANGED, changed); window.removeEventListener("pageshow", changed); };
  }, []);
  useEffect(() => {
    const pending = peekPendingPlay();
    if (pathname === "/mercados" || !session?.authenticated || !session.ready || !pending || pending.entryJourney === true) return;
    void navigate({ to: "/mercados", replace: true });
  }, [pathname, session?.authenticated, session?.ready, revision, navigate]);
  const pending = peekPendingPlay();
  if (session?.authenticated && session.ready && pending?.entryJourney === true && !peekResumePlay()) return <HostedSession fallback={null}><Suspense fallback={null}><FirstPlayFunding draft={pending} /></Suspense></HostedSession>;
  return null;
}

/** Gives a screen the shared session; shows the fallback only until the engine first reports. */
export function HostedSession({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  useEffect(() => { requestSessionEngine(); }, []);
  const session = useHostedSession();
  if (!session) return <>{fallback}</>;
  return <BovedaSessionContext.Provider value={session}>{children}</BovedaSessionContext.Provider>;
}
