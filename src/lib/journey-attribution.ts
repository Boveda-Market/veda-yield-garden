import { canTrack, readChoice } from "./consent";
/** Short-lived, display/analytics-only attribution; never an identity, quote or permission. */
export const JOURNEY_ATTRIBUTION_KEY = "boveda:journey-attribution:v1";
export const JOURNEY_ATTRIBUTION_CHANGED = "boveda:journey-attribution-changed";
export const JOURNEY_ATTRIBUTION_TTL = 30 * 60_000;
export type JourneySource = "wallet" | "portfolio" | "catalog" | "other";
export type JourneyDraft = { source: JourneySource; at: number; completed: boolean; eligible: boolean };
export function journeySource(path: string): JourneySource {
  return path === "/wallet" ? "wallet" : path === "/portfolio" ? "portfolio" : path === "/app" ? "catalog" : "other";
}
export function parseJourneyDraft(raw: string | null, now = Date.now()): JourneyDraft | null {
  try {
    const d = JSON.parse(raw ?? "null") as Partial<JourneyDraft> | null;
    if (!d || !["wallet", "portfolio", "catalog", "other"].includes(d.source ?? "") || typeof d.at !== "number" || d.at > now || now - d.at >= JOURNEY_ATTRIBUTION_TTL || typeof d.completed !== "boolean" || typeof d.eligible !== "boolean") return null;
    return d as JourneyDraft;
  } catch { return null; }
}
export function readJourneyDraft(): JourneyDraft | null {
  if (typeof window === "undefined") return null;
  try { return parseJourneyDraft(sessionStorage.getItem(JOURNEY_ATTRIBUTION_KEY)); } catch { return null; }
}
export async function rememberGuidance(source: JourneySource, completed = false, eligible = false) {
  if (typeof window === "undefined" || !(await canTrack("analytics"))) return;
  const old = readJourneyDraft();
  try { sessionStorage.setItem(JOURNEY_ATTRIBUTION_KEY, JSON.stringify({ source: old?.source ?? source, at: old?.at ?? Date.now(), completed: completed || !!old?.completed, eligible: eligible || !!old?.eligible })); } catch { return; }
  window.dispatchEvent(new Event(JOURNEY_ATTRIBUTION_CHANGED));
}
export function measurementAllowed() { return readChoice("analytics") !== "denied"; }
export function clearJourneyDraft() {
  if (typeof window === "undefined") return;
  try { sessionStorage.removeItem(JOURNEY_ATTRIBUTION_KEY); } catch { /* Optional analytics never blocks the app. */ }
}
export function guideArea(stage: string) {
  if (stage === "bitcoin-card") return "bitcoin_card";
  if (stage.includes("withdraw")) return "withdrawal";
  if (stage.includes("fund") || stage.includes("source") || stage.includes("receive") || stage.includes("prepare")) return "funding";
  return stage === "strategy" ? "strategy" : stage === "deposit" ? "deposit" : "other";
}