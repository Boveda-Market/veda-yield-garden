/** IndexNow: tells Bing, Yandex and partner engines about public pages. The key is public by design (served at /<key>.txt). */
export const INDEXNOW_KEY = "6d72986ae3328a8e9f6defa86d6381ea";
const HOST = "bovedamarket.app";

export async function submitSitemapToIndexNow(): Promise<{ submitted: number; status: number }> {
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap ${res.status}`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!).filter((u) => u.startsWith(`https://${HOST}/`)).slice(0, 10000);
  if (!urls.length) return { submitted: 0, status: 0 };
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: INDEXNOW_KEY, keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`, urlList: urls }),
  });
  if (!r.ok && r.status !== 202) console.error("IndexNow failed", r.status, await r.text());
  return { submitted: urls.length, status: r.status };
}
