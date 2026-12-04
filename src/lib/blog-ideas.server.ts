import { generateResponse } from "@lovable.dev/ai-gateway";
import { buildQueries, COUNTRIES, groupByIntent, ideaSchema, IDEA_WHY_MAX_LENGTH, INTENTS, normalizeIdeaQuery, parseSuggest, type BlogIdea, type Country, type IdeaLang, type Intent } from "./blog-ideas";

async function suggest(q: string, lang: IdeaLang, country: Country): Promise<string[]> {
  const g = `https://suggestqueries.google.com/complete/search?client=firefox&ie=utf-8&oe=utf-8&hl=${lang}&gl=${country}&q=${encodeURIComponent(q)}`;
  const b = `https://api.bing.com/osjson.aspx?mkt=${COUNTRIES[country].bing[lang]}&query=${encodeURIComponent(q)}`;
  const get = async (u: string) => { const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (BovedaMarket ideas)" } }); return r.ok ? parseSuggest(await r.json().catch(() => null)) : []; };
  const [x, y] = await Promise.allSettled([get(g), get(b)]);
  return [...(x.status === "fulfilled" ? x.value : []), ...(y.status === "fulfilled" ? y.value : [])];
}

/** Autocomplete about forums and reviews, not fetched posts or verified testimonials. */
export async function communityPhrases(topic: string, lang: IdeaLang, country: Country = "pr"): Promise<string[]> {
  const tails = [...INTENTS.foros[lang], ...(lang === "es" ? ["experiencia", "me pasó"] : ["experience", "happened to me"])];
  const lists = await Promise.all(tails.map((t) => suggest(`${topic} ${t}`, lang, country).catch(() => [])));
  const seen = new Set<string>();
  return lists.flat().map((x) => x.trim()).filter((x) => { const k = normalizeIdeaQuery(x); if (seen.has(k) || k === normalizeIdeaQuery(topic)) return false; seen.add(k); return true; }).slice(0, 15);
}

/** Real search questions for a topic, grouped by intent. */
export async function collectQuestions(seed: string, lang: IdeaLang, country: Country = "pr"): Promise<Record<Intent, string[]>> {
  const qs = buildQueries(seed, lang);
  const rows = await Promise.all(qs.map(async (x) => ({ ...x, list: await suggest(x.q, lang, country).catch(() => []) })));
  return groupByIntent(rows);
}

const PROMPT = `Eres la editora SEO del blog de Bóveda Market (columna de Sofía Holdd), una app para personas que saben poco de cripto y quieren ahorrar en dólares digitales y cobrar intereses con bóvedas.
Te paso preguntas REALES que la gente escribe en Google, agrupadas por intención. Elige las 3 mejores para un artículo que traiga visitas: alta intención de búsqueda, relacionadas con lo que ofrece la app (ahorro en dólares digitales, Bitcoin, intereses, seguridad, retiros), y que no repitan los artículos ya publicados.
Las 3 forman un mini grupo temático (cluster) sobre la búsqueda recibida para que Google vea autoridad, no temas al azar:
- Exactamente 1 de cada intención: 1 "comparativas" (frente a bancos, cooperativas, remesadoras, efectivo o apps locales), 1 "dudas" (barrera de entrada práctica: cómo empezar, cuánto es lo mínimo, cómo funciona) y 1 "miedos" (inflación, comisiones, seguridad, qué pasa si baja). Si una intención no tiene preguntas en la lista, elige otra pregunta distinta de otra intención. Si «foros» (búsquedas con reddit, opiniones o vale la pena) trae un dolor real y concreto, puede ocupar el lugar de la intención más débil.
- Las 3 se complementan y se pueden enlazar entre sí, sin repetir el mismo ángulo.
- Cada una debe conectarse con al menos un artículo ya publicado de la lista para el enlazado interno; descarta temas aislados.
- Titular concreto y cotidiano para el público del país indicado, respondible con una fuente oficial o dato verificable; nada vago ni especulativo.
Para cada una: titleEs (titular atractivo en español con tildes correctas, estilo historia cotidiana + explicación clara), titleEn (gemelo en inglés), query (la pregunta exacta de la lista, sin cambiarla), intent (dudas|miedos|comparativas|foros), why (2-3 frases, máximo ${IDEA_WHY_MAX_LENGTH} caracteres: por qué puede traer visitas, cómo conecta con la app, qué fuente oficial o dato real la resolverá, y «Enlaza a:» con 1-2 títulos exactos de los artículos ya publicados), score (1-10, potencial de visitas).
Conecta el enfoque y el motivo con el contexto local del público indicado (Puerto Rico por defecto), sin añadir palabras a la consulta real ni inventar instituciones, datos locales o volumen de búsqueda. La puntuación es una estimación editorial, no una métrica SEO medida.
Si recibes «Experiencias de foros», son sugerencias de búsqueda sobre Reddit, Quora, opiniones, quejas y experiencias, no publicaciones leídas ni testimonios verificados. Úsalas como pistas de dudas para investigar; nunca afirmes que consultaste esos foros ni cambies la consulta real por una de esas frases.
Nunca menciones Solana ni Meteora; di "dólares digitales", no USDC. Sin promesas de ganancias.`;

const SCHEMA = {
  type: "object", additionalProperties: false, required: ["ideas"],
  properties: { ideas: { type: "array", items: { type: "object", additionalProperties: false, required: ["titleEs", "titleEn", "query", "intent", "why", "score"], properties: {
    titleEs: { type: "string" }, titleEn: { type: "string" }, query: { type: "string" },
    intent: { type: "string", enum: ["dudas", "miedos", "comparativas", "foros"] }, why: { type: "string", maxLength: IDEA_WHY_MAX_LENGTH }, score: { type: "integer" },
  } } } },
} as const;

/** Top 3 article ideas picked by AI from the real questions as one mini cluster (one per intent first, then best score); ideas whose query is not in the list are dropped. */
export async function rankIdeas(groups: Record<Intent, string[]>, existing: string[], country: Country = "pr", voices: string[] = []): Promise<BlogIdea[]> {
  const all = new Map(Object.values(groups).flat().map((s) => [normalizeIdeaQuery(s), s]));
  if (!all.size) return [];
  const list = (Object.keys(groups) as Intent[]).map((k) => `## ${k}\n${groups[k].map((s) => `- ${s}`).join("\n")}`).join("\n\n");
  const out = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: PROMPT,
    input: `Público: lectores de ${COUNTRIES[country].label}.\n\nArtículos ya publicados:\n${existing.map((t) => `- ${t}`).join("\n") || "- (ninguno)"}\n\nPreguntas reales:\n${list}${voices.length ? `\n\nExperiencias de foros (búsquedas reales sobre Reddit y testimonios):\n${voices.map((v) => `- ${v}`).join("\n")}` : ""}`,
    text: { format: { type: "json_schema", name: "blog_ideas", schema: SCHEMA, strict: true } },
  });
  const raw = (out.output ?? []).flatMap((o) => o.type === "message" ? o.content : []).map((c) => c.type === "output_text" ? c.text : "").join("");
  const d = JSON.parse(raw) as { ideas?: unknown[] };
  return (d.ideas ?? []).flatMap((i) => {
    const p = ideaSchema.safeParse({ ...(i as object), score: Math.min(10, Math.max(1, Math.round(Number((i as { score?: unknown }).score) || 1))) });
    if (!p.success) return [];
    const query = all.get(normalizeIdeaQuery(p.data.query));
    return query ? [{ ...p.data, query }] : [];
  }).sort((a, b) => b.score - a.score).filter((x, _i, arr) => arr.findIndex((y) => normalizeIdeaQuery(y.query) === normalizeIdeaQuery(x.query)) === arr.indexOf(x)).reduce<BlogIdea[]>((acc, x, _i, arr) => { if (acc.length < 3 && !acc.some((y) => y.intent === x.intent)) acc.push(x); if (_i === arr.length - 1) for (const y of arr) if (acc.length < 3 && !acc.includes(y)) acc.push(y); return acc; }, []);
}

const DRAFT_PROMPT = `Eres Sofía Holdd, autora de «La columna de Sofía» en el blog de Bóveda Market: una app sin custodia para ahorrar en dólares digitales y Bitcoin y cobrar intereses con bóvedas inteligentes, con Piloto automático, cuenta con Google y retiros sencillos.
Escribe un BORRADOR de artículo para revisión humana, en Markdown, con esta estructura:
1. Si recibes «Experiencias de foros», son sugerencias de búsqueda sobre Reddit, Quora, opiniones, quejas y experiencias, no publicaciones leídas ni testimonios verificados. Inspira la historia en las dudas que sugieren, sin copiar citas, usuarios ni detalles identificables, ni afirmar que consultaste esos foros o que es un caso real. Abre con una historia cotidiana breve y realista que muestre el problema del lector e incluya siempre contexto local del país indicado (Puerto Rico por defecto). Puedes nombrar pueblos, barrios y lugares reales; presenta la escena como ilustrativa, no como un testimonio o noticia real. No atribuyas sucesos, declaraciones o malas prácticas inventadas a negocios o personas reales.
2. Usa una fórmula híbrida de contraste según el tema, sin forzar las mismas fuentes en todos los artículos:
   - Bitcoin o mercados globales: titulares de Yahoo Finanzas o CNBC frente a preguntas reales de Google/Bing; usa Google Trends solo con datos comprobados.
   - Ahorro, bancos y cooperativas: información oficial de las entidades o prensa local (El Nuevo Día, Primera Hora, NotiCel, según corresponda) frente a dudas cotidianas de búsqueda. Para tasas, seguros y regulaciones, prioriza la fuente oficial competente sobre la prensa.
   - Ayudas, leyes o rumores: la afirmación o mito frente a la fuente oficial competente (COSSEC, FDIC, agencia pública o legislación según el caso). No presentes un rumor como hecho ni lo inventes como tendencia real.
   Mantén la búsqueda recibida como eje y explica su relación con la vida local. Las sugerencias de autocompletado no prueban volumen de búsqueda ni picos de Google Trends. Esta llamada no consulta noticias ni verifica fuentes en tiempo real: no inventes cifras, titulares, tasas, inflación, fechas, enlaces o garantías. Si falta evidencia, escribe [DATO POR VERIFICAR: fuente oficial, dato y fecha que comprobar], sin afirmar que ya fue verificada.
3. Explicación clara con una analogía de la vida diaria, subtítulos ##, frases cortas y una tabla comparativa si ayuda.
4. Riesgos honestos: sin promesas de ganancias; rendimientos variables y no garantizados.
5. Cómo encaja Bóveda Market, sin tono de venta agresivo, con 2-3 enlaces internos sugeridos a artículos ya publicados escritos como [texto](RUTA) usando solo las rutas de la lista que te paso.
6. Cierre breve y amable.
Voz: escribe como Sofía, cercana y con sabor local. Usa con moderación jerga y modismos del país indicado (en Puerto Rico: «chavitos», «estirar el peso», «quedarse pelao», «tirarse de pecho», «ojo al pillo», «en arroz y habichuelas», «el revolú de fin de mes»), sobre todo en la historia inicial, subtítulos y cierre: como máximo uno o dos por sección y nunca en el título principal, que conserva la búsqueda real. Las cifras, seguros, plazos, comisiones y advertencias se explican siempre en lenguaje claro y preciso, sin jerga. Si el país no es Puerto Rico, usa solo modismos propios de ese país y nunca mezcles los de otro. En el gemelo en inglés traduce el sentido con naturalidad y, si encaja, conserva alguna frase local con su explicación (por ejemplo: as we say in Puerto Rico, "en arroz y habichuelas", plain and simple).

Reglas: incluye siempre contexto local e instituciones pertinentes al tema y al país indicado; en Puerto Rico, considera cooperativas, COSSEC y banca local cuando correspondan, sin forzar menciones irrelevantes. No traslades seguros ni reglas de un país a otro, ni equipares bóvedas con depósitos bancarios asegurados. 900-1300 palabras; tildes y mayúsculas correctas; di "dólares digitales", nunca USDC; nunca menciones Solana ni Meteora; puntos decimales en números. El primer renglón es el título con #. El resultado sigue siendo un borrador para revisión en el chat, nunca una publicación automática.
Después escribe el gemelo en inglés (mismo contexto local, fuentes, advertencias y estructura, enlaces a las rutas /en equivalentes de la lista).`;

const DRAFT_SCHEMA = { type: "object", additionalProperties: false, required: ["draftEs", "draftEn"], properties: { draftEs: { type: "string" }, draftEn: { type: "string" } } } as const;

/** AI first draft (ES + EN Markdown) of an approved idea, for the operator to review before publishing. */
export async function draftArticle(idea: { titleEs: string; titleEn: string; query: string; why: string; country: Country }, posts: string[]): Promise<{ draftEs: string; draftEn: string }> {
  const voices = await communityPhrases(idea.query, "es", idea.country).catch(() => []);
  const out = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: DRAFT_PROMPT,
    input: `Título propuesto: ${idea.titleEs}\nEnglish title: ${idea.titleEn}\nBúsqueda real que responde: «${idea.query}»\nContexto local obligatorio y público: lectores de ${COUNTRIES[idea.country].label}. Nombra el país y conecta la historia y la explicación con su realidad local.\nPor qué: ${idea.why}${voices.length ? `\n\nExperiencias de foros (búsquedas reales sobre Reddit y testimonios):\n${voices.map((v) => `- ${v}`).join("\n")}` : ""}\n\nArtículos publicados (título — ruta ES — ruta EN):\n${posts.map((p) => `- ${p}`).join("\n") || "- (ninguno)"}`,
    text: { format: { type: "json_schema", name: "blog_draft", schema: DRAFT_SCHEMA, strict: true } },
  });
  const raw = (out.output ?? []).flatMap((o) => o.type === "message" ? o.content : []).map((c) => c.type === "output_text" ? c.text : "").join("");
  const d = JSON.parse(raw) as { draftEs?: unknown; draftEn?: unknown };
  if (typeof d.draftEs !== "string" || typeof d.draftEn !== "string" || d.draftEs.length < 200 || d.draftEn.length < 200) throw new Error("empty draft");
  return { draftEs: d.draftEs.slice(0, 40_000), draftEn: d.draftEn.slice(0, 40_000) };
}

/** Today's trending searches from Google Trends' public RSS for one country. */
export async function dailyTrends(country: Country = "pr") {
  const { parseTrendsRss, trendsGeo } = await import("./blog-ideas");
  const r = await fetch(`https://trends.google.com/trending/rss?geo=${trendsGeo(country)}`, { headers: { "user-agent": "Mozilla/5.0 (BovedaMarket ideas)" } });
  if (!r.ok) throw new Error(`trends ${r.status}`);
  return parseTrendsRss(await r.text());
}
