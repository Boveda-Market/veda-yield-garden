import { createServerFn } from "@tanstack/react-start";
import { approveInput, trendsInput, type DailyTrend, draftInput, exploreInput, listInput, saveDraftInput, setStatusInput, type BlogIdea, type Country, type Intent, type SavedIdea } from "./blog-ideas";

type Fail = { success: false; error: string };
const DENIED = "Solo la wallet de tesorería verificada puede usar las ideas del blog.";

/** Operator-only: real search questions for a topic plus the 3 best article ideas. */
export const exploreBlogIdeas = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => exploreInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true; groups: Record<Intent, string[]>; ideas: BlogIdea[] } | Fail> => {
    try { const { payoutAdmin } = await import("./affiliate.functions"); await payoutAdmin(data.token); } catch { return { success: false, error: DENIED }; }
    try {
      const s = await import("./blog-ideas.server");
      const groups = await s.collectQuestions(data.seed, data.lang, data.country);
      if (!Object.values(groups).some((g) => g.length)) return { success: false, error: "No encontramos preguntas para ese tema. Prueba otra palabra." };
      let ideas: BlogIdea[] = [];
      try { const voices = await s.communityPhrases(data.seed, data.lang, data.country).catch(() => []); ideas = await s.rankIdeas(groups, data.existing, data.country, voices); } catch (e) { console.error("blog ideas AI failed:", e); }
      return { success: true, groups, ideas };
    } catch (e) { console.error("blog ideas failed:", e); return { success: false, error: "No se pudieron buscar las preguntas. Inténtalo de nuevo." }; }
  });

export const approveBlogIdea = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => approveInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true } | Fail> => {
    try {
      const { payoutAdmin } = await import("./affiliate.functions");
      const { db } = await payoutAdmin(data.token);
      const i = data.idea;
      const { error } = await db.from("blog_topic_ideas").insert({ seed: data.seed, title_es: i.titleEs, title_en: i.titleEn, query: i.query, intent: i.intent, why: i.why, score: i.score, country: data.country });
      return error ? { success: false, error: "No se pudo guardar el tema." } : { success: true };
    } catch { return { success: false, error: DENIED }; }
  });

export const listBlogIdeas = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => listInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true; items: SavedIdea[] } | Fail> => {
    try {
      const { payoutAdmin } = await import("./affiliate.functions");
      const { db } = await payoutAdmin(data.token);
      const { data: rows, error } = await db.from("blog_topic_ideas").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) return { success: false, error: "No se pudieron cargar los temas." };
      return { success: true, items: (rows ?? []).map((r) => ({ id: r.id, seed: r.seed, titleEs: r.title_es, titleEn: r.title_en, query: r.query, intent: r.intent as Intent, why: r.why, score: r.score, status: r.status as SavedIdea["status"], createdAt: r.created_at, country: r.country as Country, draftEs: r.draft_es, draftEn: r.draft_en, draftedAt: r.drafted_at })) };
    } catch { return { success: false, error: DENIED }; }
  });

export const setBlogIdeaStatus = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => setStatusInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true } | Fail> => {
    try {
      const { payoutAdmin } = await import("./affiliate.functions");
      const { db } = await payoutAdmin(data.token);
      const { error } = await db.from("blog_topic_ideas").update({ status: data.status }).eq("id", data.id);
      return error ? { success: false, error: "No se pudo actualizar." } : { success: true };
    } catch { return { success: false, error: DENIED }; }
  });

/** Operator-only: AI writes a first ES/EN draft of an approved idea and stores it for review. */
export const draftBlogIdea = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => draftInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true; draftEs: string; draftEn: string } | Fail> => {
    let db;
    try { ({ db } = await (await import("./affiliate.functions")).payoutAdmin(data.token)); } catch { return { success: false, error: DENIED }; }
    const { data: r, error } = await db.from("blog_topic_ideas").select("*").eq("id", data.id).maybeSingle();
    if (error || !r) return { success: false, error: "No encontramos ese tema." };
    try {
      const s = await import("./blog-ideas.server");
      const d = await s.draftArticle({ titleEs: r.title_es, titleEn: r.title_en, query: r.query, why: r.why, country: r.country as Country }, data.existing);
      const { error: e2 } = await db.from("blog_topic_ideas").update({ draft_es: d.draftEs, draft_en: d.draftEn, drafted_at: new Date().toISOString(), status: "drafted" }).eq("id", data.id);
      if (e2) return { success: false, error: "Se redactó, pero no se pudo guardar. Inténtalo de nuevo." };
      return { success: true, ...d };
    } catch (e) { console.error("blog draft failed:", e); return { success: false, error: "No se pudo redactar el borrador. Inténtalo de nuevo en un momento." }; }
  });

/** Operator-only: saves the operator's edits to a draft. */
export const saveBlogDraft = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => saveDraftInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true } | Fail> => {
    try {
      const { db } = await (await import("./affiliate.functions")).payoutAdmin(data.token);
      const { error } = await db.from("blog_topic_ideas").update({ draft_es: data.draftEs, draft_en: data.draftEn }).eq("id", data.id);
      return error ? { success: false, error: "No se pudo guardar el borrador." } : { success: true };
    } catch { return { success: false, error: DENIED }; }
  });

/** Operator-only: today's Google Trends daily searches for a country. */
export const dailyBlogTrends = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => trendsInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true; items: DailyTrend[] } | Fail> => {
    try { const { payoutAdmin } = await import("./affiliate.functions"); await payoutAdmin(data.token); } catch { return { success: false, error: DENIED }; }
    try { const s = await import("./blog-ideas.server"); return { success: true, items: await s.dailyTrends(data.country) }; }
    catch (e) { console.error("blog trends failed:", e); return { success: false, error: "No se pudieron cargar las tendencias de hoy. Inténtalo de nuevo." }; }
  });
