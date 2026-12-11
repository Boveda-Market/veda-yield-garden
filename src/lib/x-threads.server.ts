import { generateResponse } from "@lovable.dev/ai-gateway";
import { communityPhrases } from "./blog-ideas.server";
import { sendTelegram } from "./telegram.server";

export const SITE = "https://bovedamarket.app";

/** Visible article text from the published page (best effort; empty when unreachable). */
async function articleText(path: string) {
  try {
    const r = await fetch(`${SITE}${path}`, { headers: { "user-agent": "Mozilla/5.0 (BovedaMarket threads)" } });
    if (!r.ok) return "";
    const html = await r.text();
    const main = html.match(/<article[\s\S]*?<\/article>/i)?.[0] ?? html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? "";
    return main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 9000);
  } catch { return ""; }
}

const PROMPT = `Eres la community manager de Bóveda Market en X (@bovedamarket), una app para personas que saben poco de cripto y quieren ahorrar en dólares digitales y cobrar intereses variables con bóvedas.
En X la gente no busca guías: reacciona a coyuntura, datos sorprendentes, contrastes y opiniones. Escribe un hilo nativo de X de 5 o 6 posts:
1) Gancho: un dato o contraste que detenga el scroll. SIN enlaces ni hashtags.
2-4) Desglose rápido: 1 idea por post, frases cortas, datos tomados SOLO del artículo o de fuentes oficiales que el artículo cite.
5) La parte honesta: no es cuenta bancaria ni está asegurada por FDIC; los rendimientos son variables, nunca garantizados.
6) Cierre: invita a leer el análisis completo e incluye el ENLACE EXACTO recibido (si lo hay) y una pregunta para abrir conversación. Máximo 1-2 hashtags, solo aquí.
Cada post máximo 270 caracteres (un enlace cuenta como 23). Tono cercano, local de Puerto Rico con moderación. Tildes correctas. Di "dólares digitales", nunca USDC; nunca menciones Solana ni Meteora; sin promesas de ganancias; nunca invites a escribir por mensaje directo.
Si recibes «Pistas de conversación», son sugerencias de búsqueda sobre el tema en redes y foros, no posts leídos: úsalas solo para elegir el ángulo, nunca afirmes que las viste en X.
Escribe en el idioma pedido. Devuelve también "angle": una frase explicando el ángulo elegido y por qué encaja con X.`;

const SCHEMA = { type: "object", additionalProperties: false, required: ["angle", "posts"], properties: { angle: { type: "string" }, posts: { type: "array", items: { type: "string" } } } } as const;

export async function draftThread(a: { lang: "es" | "en"; path?: string | undefined; title: string; desc: string; topic?: string | undefined }) {
  const link = a.path ? `${SITE}${a.path}` : undefined;
  const [text, hints] = await Promise.all([a.path ? articleText(a.path) : Promise.resolve(""), communityPhrases(a.topic || a.title.split(":")[0]!.slice(0, 80), a.lang, "pr").catch(() => [] as string[])]);
  const out = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: PROMPT,
    input: `Idioma: ${a.lang === "es" ? "español" : "inglés"}\nTítulo: ${a.title}\nResumen: ${a.desc}${a.topic ? `\nTema o coyuntura: ${a.topic}` : ""}\nEnlace exacto para el último post: ${link ?? `(sin artículo: termina con ${SITE})`}\n\nTexto del artículo:\n${text || "(no disponible; usa solo el título y el resumen)"}${hints.length ? `\n\nPistas de conversación:\n${hints.map((h) => `- ${h}`).join("\n")}` : ""}`,
    text: { format: { type: "json_schema", name: "x_thread", schema: SCHEMA, strict: true } },
  });
  const raw = (out.output ?? []).flatMap((o) => o.type === "message" ? o.content : []).map((c) => c.type === "output_text" ? c.text : "").join("");
  const d = JSON.parse(raw) as { angle?: unknown; posts?: unknown };
  const posts = Array.isArray(d.posts) ? d.posts.filter((p): p is string => typeof p === "string" && p.trim().length > 0).slice(0, 8) : [];
  if (posts.length < 2) throw new Error("empty thread");
  return { angle: typeof d.angle === "string" ? d.angle : "", posts, link: link ?? SITE, hints };
}

async function buffer(query: string, variables?: Record<string, unknown>) {
  const key = process.env["BUFFER_ACCESS_TOKEN"];
  if (!key) throw new Error("BUFFER_ACCESS_TOKEN missing");
  const r = await fetch("https://api.buffer.com", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
  const body = await r.text();
  if (!r.ok) throw new Error(`Buffer ${r.status}: ${body.slice(0, 300)}`);
  const j = JSON.parse(body) as { data?: Record<string, unknown>; errors?: unknown };
  if (j.errors) throw new Error(`Buffer errors: ${JSON.stringify(j.errors).slice(0, 300)}`);
  return j.data ?? {};
}

/** The connected X channel in the first Buffer organization. */
async function xChannelId() {
  const a = await buffer("{ account { organizations { id } } }") as { account?: { organizations?: { id: string }[] } };
  const org = a.account?.organizations?.[0]?.id;
  if (!org) throw new Error("no Buffer organization");
  const c = await buffer(`{ channels(input: { organizationId: "${org.replace(/[^a-zA-Z0-9]/g, "")}" }) { id service } }`) as { channels?: { id: string; service: string }[] };
  const ch = c.channels?.find((x) => x.service === "twitter");
  if (!ch) throw new Error("no X channel in Buffer");
  return ch.id;
}

/** Saves the thread as a Buffer draft (never published automatically) and pings the operator on Telegram. */
export async function sendThreadToBuffer(posts: string[], title: string) {
  const channelId = await xChannelId();
  const d = await buffer(`mutation($input: CreatePostInput!) { createPost(input: $input) { __typename ... on PostActionSuccess { post { id } } ... on InvalidInputError { message } ... on UnexpectedError { message } } }`, {
    input: { channelId, text: posts[0], saveToDraft: true, mode: "addToQueue", schedulingType: "automatic", aiAssisted: true, assets: [], metadata: { twitter: { thread: posts.slice(1).map((text) => ({ text, assets: [] })) } } },
  }) as { createPost?: { __typename: string; message?: string } };
  if (d.createPost?.__typename !== "PostActionSuccess") throw new Error(`Buffer createPost: ${d.createPost?.__typename} ${d.createPost?.message ?? ""}`);
  const chat = process.env["TELEGRAM_ALERT_CHAT_ID"];
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  if (chat) await sendTelegram(chat, `🐦 <b>Hilo nuevo para X listo para aprobar</b>\n\n<b>${esc(title)}</b>\n\n${esc(posts[0] ?? "")}\n\n🟡 Borrador en Buffer · ${posts.length} posts`, { text: "🚀 Abrir y aprobar en Buffer", url: "https://publish.buffer.com" }).catch(() => false);
}
