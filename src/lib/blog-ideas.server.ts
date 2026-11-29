import { generateResponse } from "@lovable.dev/ai-gateway";
import { buildQueries, groupByIntent, ideaSchema, parseSuggest, type BlogIdea, type IdeaLang, type Intent } from "./blog-ideas";

async function suggest(q: string, lang: IdeaLang): Promise<string[]> {
  const g = `https://suggestqueries.google.com/complete/search?client=firefox&ie=utf-8&oe=utf-8&hl=${lang}&gl=us&q=${encodeURIComponent(q)}`;
  const b = `https://api.bing.com/osjson.aspx?mkt=${lang === "es" ? "es-US" : "en-US"}&query=${encodeURIComponent(q)}`;
  const get = async (u: string) => { const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (BovedaMarket ideas)" } }); return r.ok ? parseSuggest(await r.json().catch(() => null)) : []; };
  const [x, y] = await Promise.allSettled([get(g), get(b)]);
  return [...(x.status === "fulfilled" ? x.value : []), ...(y.status === "fulfilled" ? y.value : [])];
}

/** Real search questions for a topic, grouped by intent. */
export async function collectQuestions(seed: string, lang: IdeaLang): Promise<Record<Intent, string[]>> {
  const qs = buildQueries(seed, lang);
  const rows = await Promise.all(qs.map(async (x) => ({ ...x, list: await suggest(x.q, lang).catch(() => []) })));
  return groupByIntent(rows);
}

const PROMPT = `Eres la editora SEO del blog de Bóveda Market (columna de Sofía Holdd), una app para personas que saben poco de cripto y quieren ahorrar en dólares digitales y cobrar intereses con bóvedas.
Te paso preguntas REALES que la gente escribe en Google, agrupadas por intención. Elige las 3 mejores para un artículo que traiga visitas: alta intención de búsqueda, relacionadas con lo que ofrece la app (ahorro en dólares digitales, Bitcoin, intereses, seguridad, retiros), y que no repitan los artículos ya publicados.
Para cada una: titleEs (titular atractivo en español con tildes correctas, estilo historia cotidiana + explicación clara), titleEn (gemelo en inglés), query (la pregunta exacta de la lista, sin cambiarla), intent (dudas|miedos|comparativas), why (1-2 frases: por qué puede traer visitas y cómo conecta con la app), score (1-10, potencial de visitas).
Nunca menciones Solana ni Meteora; di "dólares digitales", no USDC. Sin promesas de ganancias.`;

const SCHEMA = {
  type: "object", additionalProperties: false, required: ["ideas"],
  properties: { ideas: { type: "array", items: { type: "object", additionalProperties: false, required: ["titleEs", "titleEn", "query", "intent", "why", "score"], properties: {
    titleEs: { type: "string" }, titleEn: { type: "string" }, query: { type: "string" },
    intent: { type: "string", enum: ["dudas", "miedos", "comparativas"] }, why: { type: "string" }, score: { type: "integer" },
  } } } },
} as const;

/** Top 3 article ideas picked by AI from the real questions; ideas whose query is not in the list are dropped. */
export async function rankIdeas(groups: Record<Intent, string[]>, existing: string[]): Promise<BlogIdea[]> {
  const all = new Set(Object.values(groups).flat().map((s) => s.toLowerCase()));
  if (!all.size) return [];
  const list = (Object.keys(groups) as Intent[]).map((k) => `## ${k}\n${groups[k].map((s) => `- ${s}`).join("\n")}`).join("\n\n");
  const out = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: PROMPT,
    input: `Artículos ya publicados:\n${existing.map((t) => `- ${t}`).join("\n") || "- (ninguno)"}\n\nPreguntas reales:\n${list}`,
    text: { format: { type: "json_schema", name: "blog_ideas", schema: SCHEMA, strict: true } },
  });
  const raw = (out.output ?? []).flatMap((o) => o.type === "message" ? o.content : []).map((c) => c.type === "output_text" ? c.text : "").join("");
  const d = JSON.parse(raw) as { ideas?: unknown[] };
  return (d.ideas ?? []).flatMap((i) => { const p = ideaSchema.safeParse({ ...(i as object), score: Math.min(10, Math.max(1, Math.round(Number((i as { score?: unknown }).score) || 1))) }); return p.success && all.has(p.data.query.toLowerCase()) ? [p.data] : []; }).sort((a, b) => b.score - a.score).slice(0, 3);
}
