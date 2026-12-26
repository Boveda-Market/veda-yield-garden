import { COINBASE_STATUS_URL, hasCoinbaseFundingDelay } from "@/lib/coinbase-status";
import { tgCard, tgEsc } from "@/lib/telegram-format";

export type IncidentCheck = { id: string; name: string; status: string };
const PREFIX = "coinbase_incident:";
const BASE = "https://status.coinbase.com/api/v2/incidents/";

export function parseIncidents(value: unknown): IncidentCheck[] {
  if (!value || typeof value !== "object" || !("incidents" in value) || !Array.isArray(value.incidents)) throw new Error("Invalid Coinbase status");
  return value.incidents.flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return [];
    const r = item as Record<string, unknown>;
    return typeof r["id"] === "string" && /^[a-z0-9]{1,64}$/.test(r["id"]) && typeof r["name"] === "string" && typeof r["status"] === "string"
      ? [{ id: r["id"], name: r["name"].slice(0, 500), status: r["status"] }] : [];
  });
}
async function read(url: string): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(5_000), credentials: "omit", referrerPolicy: "no-referrer" });
  if (!response.ok) throw new Error(`Coinbase status unavailable [${response.status}]`);
  return response.json();
}

export async function listCoinbaseChecks(): Promise<IncidentCheck[]> {
  const active = parseIncidents(await read(COINBASE_STATUS_URL)).filter((i) => hasCoinbaseFundingDelay({ incidents: [i] })).slice(0, 25);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("system_service_status").select("service")
    .like("service", `${PREFIX}%`).eq("public_alerted", true).eq("operator_alerted", false).order("updated_at").limit(25);
  if (error) throw new Error("Coinbase tracking unavailable");
  const checks = new Map(active.map((i) => [i.id, i]));
  for (const row of data ?? []) {
    const id = row.service.slice(PREFIX.length);
    if (/^[a-z0-9]{1,64}$/.test(id) && !checks.has(id)) checks.set(id, { id, name: "", status: "unknown" });
  }
  return [...checks.values()];
}

export function incidentMessage(incident: IncidentCheck, resolved: boolean): string {
  return tgCard(resolved ? "✅" : "⏳", resolved ? "Coinbase confirmó la resolución" : "Coinbase reporta demoras", [
    tgEsc(incident.name),
    resolved ? "Coinbase marcó este incidente como resuelto. Si tu operación sigue pendiente, revisa su estado en Coinbase; no la repitas."
      : "La llegada de tus USDC o el procesamiento de tu retiro puede tardar más de lo habitual. Si tu operación está pendiente, no la repitas.",
    `<a href="https://status.coinbase.com/incidents/${incident.id}">Ver estado oficial de Coinbase</a>`,
  ]);
}

export type IncidentStore = { claim: (incident: IncidentCheck, resolved: boolean) => Promise<boolean> };
export async function notifyIncident(incident: IncidentCheck, store: IncidentStore, send: (text: string) => Promise<boolean>): Promise<boolean> {
  const resolved = incident.status === "resolved";
  if (!resolved && !hasCoinbaseFundingDelay({ incidents: [incident] })) return false;
  // Reserve before calling Telegram: an interrupted or ambiguous delivery must never be resent.
  if (!(await store.claim(incident, resolved))) return false;
  const sent = await send(incidentMessage(incident, resolved));
  if (!sent) console.error("Coinbase Telegram delivery unconfirmed", incident.id, resolved ? "resolved" : "initial");
  return sent;
}

export async function checkCoinbaseIncident(candidate: IncidentCheck): Promise<boolean> {
  // Re-read the exact incident, including when it disappeared from the unresolved feed.
  const detail = await read(`${BASE}${candidate.id}.json`);
  if (!detail || typeof detail !== "object" || !("incident" in detail)) throw new Error("Invalid Coinbase incident");
  const incident = parseIncidents({ incidents: [detail.incident] })[0];
  if (!incident || incident.id !== candidate.id) throw new Error("Coinbase incident mismatch");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { sendTelegram, TELEGRAM_CHANNEL } = await import("@/lib/telegram.server");
  return notifyIncident(incident, { claim: async (i, resolved) => {
    const service = `${PREFIX}${i.id}`;
    if (!resolved) {
      const { error } = await supabaseAdmin.from("system_service_status").upsert({ service, public_alerted: false, operator_alerted: false }, { onConflict: "service", ignoreDuplicates: true });
      if (error) throw new Error("Coinbase incident storage unavailable");
    }
    const query = supabaseAdmin.from("system_service_status").update(resolved
      ? { operator_alerted: true, updated_at: new Date().toISOString() }
      : { public_alerted: true, first_down_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("service", service);
    const { data, error } = await (resolved ? query.eq("public_alerted", true).eq("operator_alerted", false) : query.eq("public_alerted", false)).select("service");
    if (error) throw new Error("Coinbase incident claim unavailable");
    return !!data?.length;
  } }, (text) => sendTelegram(TELEGRAM_CHANNEL, text));
}