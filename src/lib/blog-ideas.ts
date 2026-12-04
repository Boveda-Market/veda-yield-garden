import { z } from "zod";

/** Question words people type before a topic, grouped by what they want (AnswerThePublic-style). */
export const INTENTS = {
  dudas: { label: "Dudas y conceptos", es: ["qué es", "cómo funciona", "cómo", "para qué sirve"], en: ["what is", "how does", "how to", "why"] },
  miedos: { label: "Miedos y objeciones", es: ["es seguro", "se puede perder", "es legal", "es estafa"], en: ["is it safe", "can you lose", "is it legal", "is it a scam"] },
  comparativas: { label: "Comparativas", es: ["vs", "o", "mejor que", "diferencia entre"], en: ["vs", "or", "better than", "difference between"] },
  foros: { label: "Foros y opiniones", es: ["reddit", "quora", "opiniones", "quejas", "experiencias", "vale la pena"], en: ["reddit", "quora", "reviews", "complaints", "experiences", "worth it"] },
} as const;
/** Intents whose words go after the topic ("bitcoin vs", "cash app reddit"). */
const SUFFIX_INTENTS: readonly Intent[] = ["comparativas", "foros"];
export type Intent = keyof typeof INTENTS;
export type IdeaLang = "es" | "en";

/** Countries the search can simulate; Puerto Rico is the default market. Bing has no es-PR market, so PR uses es-US. */
export const COUNTRIES = {
  pr: { label: "Puerto Rico", bing: { es: "es-US", en: "en-US" } },
  us: { label: "Estados Unidos", bing: { es: "es-US", en: "en-US" } },
  mx: { label: "México", bing: { es: "es-MX", en: "en-US" } },
  co: { label: "Colombia", bing: { es: "es-CO", en: "en-US" } },
  ar: { label: "Argentina", bing: { es: "es-AR", en: "en-US" } },
  do: { label: "República Dominicana", bing: { es: "es-US", en: "en-US" } },
  ve: { label: "Venezuela", bing: { es: "es-VE", en: "en-US" } },
  es: { label: "España", bing: { es: "es-ES", en: "en-GB" } },
} as const;
export type Country = keyof typeof COUNTRIES;
export const DEFAULT_COUNTRY: Country = "pr";
const countryEnum = z.enum(Object.keys(COUNTRIES) as [Country, ...Country[]]);

/** Topics the weekly scan rotates through, one per week. */
export const WEEKLY_SEEDS = ["dólares digitales", "ahorrar en dólares", "bitcoin", "billetera digital", "intereses cripto", "retirar dinero cripto", "estafas cripto", "autocustodia"] as const;

export const seedFor = (now: number) => WEEKLY_SEEDS[Math.floor(now / (7 * 86_400_000)) % WEEKLY_SEEDS.length]!;

/** Search phrases to ask the suggestion engine for one topic. */
export function buildQueries(seed: string, lang: IdeaLang): { intent: Intent; q: string }[] {
  return (Object.keys(INTENTS) as Intent[]).flatMap((intent) =>
    INTENTS[intent][lang].map((w) => ({ intent, q: SUFFIX_INTENTS.includes(intent) ? `${seed} ${w}` : `${w} ${seed}` })));
}

/** Reads Google/Bing OpenSearch JSON: [query, [suggestions...], ...]. */
export function parseSuggest(json: unknown): string[] {
  if (!Array.isArray(json) || !Array.isArray(json[1])) return [];
  return (json[1] as unknown[]).filter((s): s is string => typeof s === "string" && s.trim().length > 0);
}

export const normalizeIdeaQuery = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

/** Merges suggestions by intent, dropping accent/case duplicates (first seen wins) and the bare query itself. */
export function groupByIntent(rows: { intent: Intent; q: string; list: string[] }[], perIntent = 25): Record<Intent, string[]> {
  const seen = new Set<string>();
  const out: Record<Intent, string[]> = { dudas: [], miedos: [], comparativas: [], foros: [] };
  for (const r of rows) for (const s of r.list) {
    const k = normalizeIdeaQuery(s);
    if (k === normalizeIdeaQuery(r.q) || seen.has(k) || out[r.intent].length >= perIntent) continue;
    seen.add(k); out[r.intent].push(s.trim());
  }
  return out;
}

export const IDEA_WHY_MAX_LENGTH = 1000;
export const ideaSchema = z.object({
  titleEs: z.string().min(5).max(200), titleEn: z.string().min(5).max(200),
  query: z.string().min(2).max(200), intent: z.enum(["dudas", "miedos", "comparativas", "foros"]),
  why: z.string().min(5).max(IDEA_WHY_MAX_LENGTH), score: z.number().int().min(1).max(10),
});
export type BlogIdea = z.infer<typeof ideaSchema>;

export const exploreInput = z.object({
  token: z.string().min(20).max(4000),
  seed: z.string().trim().min(2).max(60),
  lang: z.enum(["es", "en"]),
  country: countryEnum.default(DEFAULT_COUNTRY),
  existing: z.array(z.string().max(200)).max(80),
}).strict();

export const approveInput = z.object({ token: z.string().min(20).max(4000), idea: ideaSchema, seed: z.string().trim().min(2).max(60), country: countryEnum.default(DEFAULT_COUNTRY) }).strict();
export const listInput = z.object({ token: z.string().min(20).max(4000) }).strict();
export const setStatusInput = z.object({ token: z.string().min(20).max(4000), id: z.string().uuid(), status: z.enum(["approved", "drafted", "ready", "written", "dismissed"]) }).strict();
export const draftInput = z.object({ token: z.string().min(20).max(4000), id: z.string().uuid(), existing: z.array(z.string().max(200)).max(80) }).strict();
export const saveDraftInput = z.object({ token: z.string().min(20).max(4000), id: z.string().uuid(), draftEs: z.string().min(50).max(40_000), draftEn: z.string().min(50).max(40_000) }).strict();

export type IdeaStatus = "approved" | "drafted" | "ready" | "written" | "dismissed";
export type SavedIdea = BlogIdea & { id: string; seed: string; country: Country; status: IdeaStatus; createdAt: string; draftEs: string | null; draftEn: string | null; draftedAt: string | null };

/** Google Trends region code for each supported country. */
export const trendsGeo = (c: Country) => c.toUpperCase();

/** Official Google Trends chart for one query in a country (past 12 months). */
export function trendsUrl(query: string, country: Country, lang: IdeaLang = "es"): string {
  const p = new URLSearchParams({ q: query.trim(), geo: trendsGeo(country), date: "today 12-m", hl: lang === "en" ? "en-US" : "es-419" });
  return `https://trends.google.com/trends/explore?${p.toString()}`;
}

export type DailyTrend = { title: string; traffic: string; news: { title: string; url: string; source: string } | null };

const decodeXml = (s: string) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();
const tag = (xml: string, name: string) => { const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`)); return m ? decodeXml(m[1]!) : ""; };

/** Parses Google Trends' public daily RSS; keeps only https news links. */
export function parseTrendsRss(xml: string, max = 20): DailyTrend[] {
  const out: DailyTrend[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const item = m[1]!; const title = tag(item, "title").slice(0, 120);
    if (!title) continue;
    const n = item.match(/<ht:news_item>([\s\S]*?)<\/ht:news_item>/)?.[1];
    const url = n ? tag(n, "ht:news_item_url") : "";
    out.push({ title, traffic: tag(item, "ht:approx_traffic").slice(0, 12), news: n && /^https:\/\//.test(url) ? { title: tag(n, "ht:news_item_title").slice(0, 200), url, source: tag(n, "ht:news_item_source").slice(0, 60) } : null });
    if (out.length >= max) break;
  }
  return out;
}
export const trendsInput = z.object({ token: z.string().min(20).max(4000), country: countryEnum.default(DEFAULT_COUNTRY) }).strict();
