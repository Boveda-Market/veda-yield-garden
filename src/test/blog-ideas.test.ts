import { afterEach, describe, expect, it, vi } from "vitest";
import { approveInput, ideaSchema, exploreInput, buildQueries, groupByIntent, parseSuggest, seedFor, WEEKLY_SEEDS } from "@/lib/blog-ideas";
import { collectQuestions, communityPhrases, rankIdeas, draftArticle } from "@/lib/blog-ideas.server";

const { generateResponse } = vi.hoisted(() => ({ generateResponse: vi.fn() }));
vi.mock("@lovable.dev/ai-gateway", () => ({ generateResponse }));
afterEach(() => vi.unstubAllGlobals());

function reply(value: unknown) {
  return { output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(value) }] }] };
}

describe("blog ideas", () => {
  it("builds question phrases for every intent", () => {
    const q = buildQueries("bitcoin", "es");
    expect(q).toContainEqual({ intent: "dudas", q: "qué es bitcoin" });
    expect(q).toContainEqual({ intent: "comparativas", q: "bitcoin vs" });
    expect(q).toContainEqual({ intent: "foros", q: "bitcoin reddit" });
    expect(q).toContainEqual({ intent: "foros", q: "bitcoin vale la pena" });
  });
  it("reads suggestion JSON and ignores bad shapes", () => {
    expect(parseSuggest(["x", ["a", "", 3, "b"]])).toEqual(["a", "b"]);
    expect(parseSuggest({})).toEqual([]);
  });
  it("drops accent/case duplicates and the bare query", () => {
    const g = groupByIntent([{ intent: "dudas", q: "qué es bitcoin", list: ["qué es bitcoin", "Que es Bitcoin cash", "qué es bitcoin cash"] }]);
    expect(g.dudas).toEqual(["Que es Bitcoin cash"]);
  });
  it("rotates the weekly topic", () => {
    const w = 7 * 86_400_000;
    expect(seedFor(0)).toBe(WEEKLY_SEEDS[0]);
    expect(seedFor(w)).toBe(WEEKLY_SEEDS[1]);
  });
  it("searches Puerto Rico by default and rejects unknown countries", () => {
    const base = { token: "x".repeat(30), seed: "bitcoin", lang: "es", existing: [] };
    expect(exploreInput.parse(base).country).toBe("pr");
    expect(exploreInput.parse({ ...base, country: "mx" }).country).toBe("mx");
    expect(() => exploreInput.parse({ ...base, country: "zz" })).toThrow();
  });
  it("keeps the actual query even when a local variant is suggested by the model", async () => {
    const idea = { titleEs: "Ahorro local", titleEn: "Local savings", query: "cómo ahorrar en una cooperativa", intent: "dudas", why: "Ahorro", score: 8 };
    generateResponse.mockResolvedValueOnce(reply({ ideas: [idea, { ...idea, query: `${idea.query} en Puerto Rico` }] }));
    const result = await rankIdeas({ dudas: [idea.query], miedos: [], comparativas: [], foros: [] }, [], "pr");
    expect(result.map((entry) => entry.query)).toEqual(["cómo ahorrar en una cooperativa"]);
  });
  it("keeps all three cluster ideas with longer justifications", async () => {
    const ideas = (["dudas", "miedos", "comparativas"] as const).map((intent, index) => ({
      titleEs: "Tema de ahorro", titleEn: "Savings topic", query: `bitcoin ${intent}`,
      intent, why: "x".repeat(600 + index * 20), score: 8,
    }));
    generateResponse.mockResolvedValueOnce(reply({ ideas }));
    const result = await rankIdeas({ dudas: ["bitcoin dudas"], miedos: ["bitcoin miedos"], comparativas: ["bitcoin comparativas"], foros: [] }, []);
    expect(result).toHaveLength(3);
    expect(new Set(result.map((idea) => idea.intent)).size).toBe(3);
    expect(result.map((idea) => idea.why.length)).toEqual([600, 620, 640]);
  });
  it("accepts 1000-character justifications for ranking and approval but rejects 1001", () => {
    const idea = { titleEs: "Tema de ahorro", titleEn: "Savings topic", query: "bitcoin", intent: "dudas", why: "x".repeat(1000), score: 8 };
    expect(ideaSchema.safeParse(idea).success).toBe(true);
    expect(approveInput.safeParse({ token: "x".repeat(30), seed: "bitcoin", idea }).success).toBe(true);
    expect(ideaSchema.safeParse({ ...idea, why: "x".repeat(1001) }).success).toBe(false);
  });
  it("matches accent and spacing variations while preserving the real query and rejecting invented ones", async () => {
    const idea = { titleEs: "Tema de ahorro", titleEn: "Savings topic", query: "  COMO   ahorrar dólares  ", intent: "dudas", why: "x".repeat(600), score: 8 };
    generateResponse.mockResolvedValueOnce(reply({ ideas: [idea, { ...idea, query: "cómo ahorrar dólares en Puerto Rico" }, { ...idea, query: "cómo ahorrar dólares" }] }));
    const result = await rankIdeas({ dudas: ["cómo ahorrar dólares"], miedos: [], comparativas: [], foros: [] }, []);
    expect(result.map((entry) => entry.query)).toEqual(["cómo ahorrar dólares"]);
  });
  it("returns both draft languages without changing the publication workflow", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("[]")));
    const drafts = { draftEs: "Contenido de revisión. ".repeat(20), draftEn: "Review content. ".repeat(20) };
    generateResponse.mockResolvedValueOnce(reply(drafts));
    expect(await draftArticle({ titleEs: "Ahorro", titleEn: "Savings", query: "ahorrar", why: "Ahorro local", country: "pr" }, [])).toEqual(drafts);
  });
});

describe("forum experiences", () => {
  it.each([
    ["es", "quora"], ["es", "quejas"], ["es", "experiencias"],
    ["en", "quora"], ["en", "complaints"], ["en", "experiences"],
  ] as const)("searches %s forum suffix %s in both idea collection and draft context", async (lang, suffix) => {
    const requests: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      const u = new URL(url);
      const query = u.searchParams.get("q") ?? u.searchParams.get("query") ?? "";
      requests.push(query);
      return new Response(JSON.stringify([query, query === `cash app ${suffix}` ? [`cash app ${suffix} cuenta bloqueada`] : []]));
    }));
    const groups = await collectQuestions("cash app", lang);
    expect(groups.foros).toContain(`cash app ${suffix} cuenta bloqueada`);
    requests.length = 0;
    const voices = await communityPhrases("cash app", lang);
    expect(requests).toContain(`cash app ${suffix}`);
    expect(voices).toContain(`cash app ${suffix} cuenta bloqueada`);
  });
  it("passes forum phrases to ranking without letting them replace the real query", async () => {
    const idea = { titleEs: "Ahorro local", titleEn: "Local savings", query: "cuenta de ahorro", intent: "dudas", why: "Ahorro", score: 8 };
    generateResponse.mockResolvedValueOnce(reply({ ideas: [idea, { ...idea, query: "cuenta de ahorro reddit" }] }));
    const result = await rankIdeas({ dudas: ["cuenta de ahorro"], miedos: [], comparativas: [], foros: [] }, [], "pr", ["cuenta de ahorro reddit"]);
    expect(String(generateResponse.mock.calls.at(-1)?.[0]?.input)).toContain("cuenta de ahorro reddit");
    expect(result.map((r) => r.query)).toEqual(["cuenta de ahorro"]);
  });
});
