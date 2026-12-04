import { describe, expect, it } from "vitest";
import { parseTrendsRss, trendsUrl } from "@/lib/blog-ideas";

describe("Google Trends helpers", () => {
  it("builds the official chart link for the chosen country", () => {
    const u = new URL(trendsUrl("bitcoin vs oro", "pr"));
    expect(u.host).toBe("trends.google.com");
    expect(u.searchParams.get("q")).toBe("bitcoin vs oro");
    expect(u.searchParams.get("geo")).toBe("PR");
  });
  it("parses daily trends and drops non-https news links", () => {
    const xml = `<rss><channel><item><title>rusia &amp; ucrania</title><ht:approx_traffic>100+</ht:approx_traffic><ht:news_item><ht:news_item_title>Hola &quot;x&quot;</ht:news_item_title><ht:news_item_url>https://dw.com/a</ht:news_item_url><ht:news_item_source>DW</ht:news_item_source></ht:news_item></item><item><title>otro</title><ht:news_item><ht:news_item_url>javascript:alert(1)</ht:news_item_url></ht:news_item></item></channel></rss>`;
    const r = parseTrendsRss(xml);
    expect(r[0]).toEqual({ title: "rusia & ucrania", traffic: "100+", news: { title: 'Hola "x"', url: "https://dw.com/a", source: "DW" } });
    expect(r[1]!.news).toBeNull();
  });
});
