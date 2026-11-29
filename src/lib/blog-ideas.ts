import { z } from "zod";

/** Question words people type before a topic, grouped by what they want (AnswerThePublic-style). */
export const INTENTS = {
  dudas: { label: "Dudas y conceptos", es: ["qué es", "cómo funciona", "cómo", "para qué sirve"], en: ["what is", "how does", "how to", "why"] },
  miedos: { label: "Miedos y objeciones", es: ["es seguro", "se puede perder", "es legal", "es estafa"], en: ["is it safe", "can you lose", "is it legal", "is it a scam"] },
  comparativas: { label: "Comparativas", es: ["vs", "o", "mejor que", "diferencia entre"], en: ["vs", "or", "better than", "difference between"] },
} as const;
export type Intent = keyof typeof INTENTS;
export type IdeaLang = "es" | "en";

/** Topics the weekly scan rotates through, one per week. */
export const WEEKLY_SEEDS = ["dólares digitales", "ahorrar en dólares", "bitcoin", "billetera digital", "intereses cripto", "retirar dinero cripto", "estafas cripto", "autocustodia"] as const;

export const seedFor = (now: number) => WEEKLY_SEEDS[Math.floor(now / (7 * 86_400_000)) % WEEKLY_SEEDS.length]!;

/** Search phrases to ask the suggestion engine for one topic. */
export function buildQueries(seed: string, lang: IdeaLang): { intent: Intent; q: string }[] {
  return (Object.keys(INTENTS) as Intent[]).flatMap((intent) =>
    INTENTS[intent][lang].map((w) => ({ intent, q: intent === "comparativas" ? `${seed} ${w}` : `${w} ${seed}` })));
}

/** Reads Google/Bing OpenSearch JSON: [query, [suggestions...], ...]. */
export function parseSuggest(json: unknown): string[] {
  if (!Array.isArray(json) || !Array.isArray(json[1])) return [];
  return (json[1] as unknown[]).filter((s): s is string => typeof s === "string" && s.trim().length > 0);
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

/** Merges suggestions by intent, dropping accent/case duplicates (first seen wins) and the bare query itself. */
export function groupByIntent(rows: { intent: Intent; q: string; list: string[] }[], perIntent = 25): Record<Intent, string[]> {
  const seen = new Set<string>();
  const out: Record<Intent, string[]> = { dudas: [], miedos: [], comparativas: [] };
  for (const r of rows) for (const s of r.list) {
    const k = norm(s);
    if (k === norm(r.q) || seen.has(k) || out[r.intent].length >= perIntent) continue;
    seen.add(k); out[r.intent].push(s.trim());
  }
  return out;
}

export const ideaSchema = z.object({
  titleEs: z.string().min(5).max(200), titleEn: z.string().min(5).max(200),
  query: z.string().min(2).max(200), intent: z.enum(["dudas", "miedos", "comparativas"]),
  why: z.string().min(5).max(400), score: z.number().int().min(1).max(10),
});
export type BlogIdea = z.infer<typeof ideaSchema>;

export const exploreInput = z.object({
  token: z.string().min(20).max(4000),
  seed: z.string().trim().min(2).max(60),
  lang: z.enum(["es", "en"]),
  existing: z.array(z.string().max(200)).max(80),
}).strict();

export const approveInput = z.object({ token: z.string().min(20).max(4000), idea: ideaSchema, seed: z.string().trim().min(2).max(60) }).strict();
export const listInput = z.object({ token: z.string().min(20).max(4000) }).strict();
export const setStatusInput = z.object({ token: z.string().min(20).max(4000), id: z.string().uuid(), status: z.enum(["approved", "written", "dismissed"]) }).strict();

export type SavedIdea = BlogIdea & { id: string; seed: string; status: "approved" | "written" | "dismissed"; createdAt: string };
