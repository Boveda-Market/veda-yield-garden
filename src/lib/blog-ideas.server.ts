import { generateResponse } from "@lovable.dev/ai-gateway";
import { buildQueries, COUNTRIES, groupByIntent, ideaSchema, parseSuggest, type BlogIdea, type Country, type IdeaLang, type Intent } from "./blog-ideas";

async function suggest(q: string, lang: IdeaLang, country: Country): Promise<string[]> {
  const g = `https://suggestqueries.google.com/complete/search?client=firefox&ie=utf-8&oe=utf-8&hl=${lang}&gl=${country}&q=${encodeURIComponent(q)}`;
  const b = `https://api.bing.com/osjson.aspx?mkt=${COUNTRIES[country].bing[lang]}&query=${encodeURIComponent(q)}`;
  const get = async (u: string) => { const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (BovedaMarket ideas)" } }); return r.ok ? parseSuggest(await r.json().catch(() => null)) : []; };
  const [x, y] = await Promise.allSettled([get(g), get(b)]);
  return [...(x.status === "fulfilled" ? x.value : []), ...(y.status === "fulfilled" ? y.value : [])];
}

/** Real search questions for a topic, grouped by intent. */
export async function collectQuestions(seed: string, lang: IdeaLang, country: Country = "pr"): Promise<Record<Intent, string[]>> {
  const qs = buildQueries(seed, lang);
  const rows = await Promise.all(qs.map(async (x) => ({ ...x, list: await suggest(x.q, lang, country).catch(() => []) })));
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
export async function rankIdeas(groups: Record<Intent, string[]>, existing: string[], country: Country = "pr"): Promise<BlogIdea[]> {
  const all = new Set(Object.values(groups).flat().map((s) => s.toLowerCase()));
  if (!all.size) return [];
  const list = (Object.keys(groups) as Intent[]).map((k) => `## ${k}\n${groups[k].map((s) => `- ${s}`).join("\n")}`).join("\n\n");
  const out = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: PROMPT,
    input: `Público: lectores de ${COUNTRIES[country].label}.\n\nArtículos ya publicados:\n${existing.map((t) => `- ${t}`).join("\n") || "- (ninguno)"}\n\nPreguntas reales:\n${list}`,
    text: { format: { type: "json_schema", name: "blog_ideas", schema: SCHEMA, strict: true } },
  });
  const raw = (out.output ?? []).flatMap((o) => o.type === "message" ? o.content : []).map((c) => c.type === "output_text" ? c.text : "").join("");
  const d = JSON.parse(raw) as { ideas?: unknown[] };
  return (d.ideas ?? []).flatMap((i) => { const p = ideaSchema.safeParse({ ...(i as object), score: Math.min(10, Math.max(1, Math.round(Number((i as { score?: unknown }).score) || 1))) }); return p.success && all.has(p.data.query.toLowerCase()) ? [p.data] : []; }).sort((a, b) => b.score - a.score).slice(0, 3);
}

const DRAFT_PROMPT = `Eres Sofía Holdd, autora de «La columna de Sofía» en el blog de Bóveda Market: una app sin custodia para ahorrar en dólares digitales y Bitcoin y cobrar intereses con bóvedas inteligentes, con Piloto automático, cuenta con Google y retiros sencillos.
Escribe un BORRADOR de artículo para revisión humana, en Markdown, con esta estructura:
1. Abre con una historia cotidiana breve y realista (personas, lugar genérico, diálogo) que muestre el problema del lector. Usa lugares universales sin nombre («fui a la panadería», «en la fila del supermercado», «en un almuerzo familiar»).
2. Contraste de fuentes: lo que dicen los titulares de Yahoo Finanzas frente a lo que la gente busca en Google (Google Trends). No inventes cifras, titulares ni fechas; si haría falta un dato, escribe [DATO POR VERIFICAR: qué buscar].
3. Explicación clara con una analogía de la vida diaria, subtítulos ##, frases cortas y una tabla comparativa si ayuda.
4. Riesgos honestos: sin promesas de ganancias; rendimientos variables y no garantizados.
5. Cómo encaja Bóveda Market, sin tono de venta agresivo, con 2-3 enlaces internos sugeridos a artículos ya publicados escritos como [texto](RUTA) usando solo las rutas de la lista que te paso.
6. Cierre breve y amable.
Reglas: nunca nombres países, ciudades, municipios, barrios ni lugares reales (ni el del público), para que cualquier lector se identifique; 900-1300 palabras; tildes y mayúsculas correctas; di "dólares digitales", nunca USDC; nunca menciones Solana ni Meteora; puntos decimales en números. El primer renglón es el título con #.
Después escribe el gemelo en inglés (misma estructura, enlaces a las rutas /en equivalentes de la lista).`;

const DRAFT_SCHEMA = { type: "object", additionalProperties: false, required: ["draftEs", "draftEn"], properties: { draftEs: { type: "string" }, draftEn: { type: "string" } } } as const;

/** AI first draft (ES + EN Markdown) of an approved idea, for the operator to review before publishing. */
export async function draftArticle(idea: { titleEs: string; titleEn: string; query: string; why: string; country: Country }, posts: string[]): Promise<{ draftEs: string; draftEn: string }> {
  const out = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: DRAFT_PROMPT,
    input: `Título propuesto: ${idea.titleEs}\nEnglish title: ${idea.titleEn}\nBúsqueda real que responde: «${idea.query}»\nPúblico (solo para elegir el tono; no lo nombres en el texto): lectores de ${COUNTRIES[idea.country].label}\nPor qué: ${idea.why}\n\nArtículos publicados (título — ruta ES — ruta EN):\n${posts.map((p) => `- ${p}`).join("\n") || "- (ninguno)"}`,
    text: { format: { type: "json_schema", name: "blog_draft", schema: DRAFT_SCHEMA, strict: true } },
  });
  const raw = (out.output ?? []).flatMap((o) => o.type === "message" ? o.content : []).map((c) => c.type === "output_text" ? c.text : "").join("");
  const d = JSON.parse(raw) as { draftEs?: unknown; draftEn?: unknown };
  if (typeof d.draftEs !== "string" || typeof d.draftEn !== "string" || d.draftEs.length < 200 || d.draftEn.length < 200) throw new Error("empty draft");
  return { draftEs: d.draftEs.slice(0, 40_000), draftEn: d.draftEn.slice(0, 40_000) };
}
