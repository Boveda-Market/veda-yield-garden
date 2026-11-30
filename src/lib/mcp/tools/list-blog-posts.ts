import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { POSTS } from "@/components/blog-layout";

const SITE = "https://bovedamarket.app";

export default defineTool({
  name: "list_blog_posts",
  title: "List blog articles",
  description: "List Bóveda Market's published educational blog articles, newest first, in Spanish or English.",
  inputSchema: {
    lang: z.enum(["es", "en"]).default("es").describe("Language of titles and links."),
    query: z.string().max(100).optional().describe("Optional text to match in title, summary or category."),
    limit: z.number().int().min(1).max(50).default(20).describe("Maximum number of articles."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ lang, query, limit }) => {
    const q = query?.toLowerCase().trim();
    const posts = POSTS.map((p) => ({
      title: lang === "en" ? p.titleEn : p.title,
      summary: lang === "en" ? p.descEn : p.desc,
      category: lang === "en" ? p.categoryEn : p.category,
      date: p.date,
      minutes: p.minutes,
      url: SITE + (lang === "en" && p.toEn ? p.toEn : p.to),
    }))
      .filter((p) => !q || `${p.title} ${p.summary} ${p.category}`.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
    const text = posts.length ? posts.map((p) => `${p.date} — ${p.title}\n${p.url}`).join("\n\n") : "No articles found.";
    return { content: [{ type: "text", text }], structuredContent: { posts } };
  },
});
