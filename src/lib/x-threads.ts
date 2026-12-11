import { z } from "zod";

export const X_MAX = 280;
export const X_URL_LEN = 23;
const URL_RE = /https?:\/\/\S+|\b[a-z0-9-]+\.(?:app|com|org)\/\S*/gi;

/** X-style length: every link counts as 23 characters, everything else per character. */
export function xLength(s: string) {
  const links = s.match(URL_RE) ?? [];
  const rest = s.replace(URL_RE, "");
  return [...rest].length + links.length * X_URL_LEN;
}
export const hasLink = (s: string) => (s.match(URL_RE) ?? []).length > 0;

/** Problems that block sending a thread: post too long, link in the first post, or the closing post missing its link. */
export function threadProblems(posts: string[], link?: string): string[] {
  const out: string[] = [];
  if (posts.length < 2) out.push("El hilo necesita al menos 2 posts.");
  posts.forEach((p, i) => { if (!p.trim()) out.push(`El post ${i + 1} está vacío.`); else if (xLength(p) > X_MAX) out.push(`El post ${i + 1} pasa de ${X_MAX} caracteres.`); });
  if (posts[0] && hasLink(posts[0])) out.push("El primer post no debe llevar enlace (X le da menos alcance).");
  const last = posts[posts.length - 1];
  if (link && last && !last.includes(link)) out.push("El último post debe llevar el enlace al artículo.");
  return out;
}

const token = z.string().min(10).max(4000);
export const threadInput = z.object({
  token,
  lang: z.enum(["es", "en"]),
  path: z.string().regex(/^\/(en\/)?blog\/[a-z0-9-]+$/).optional(),
  title: z.string().min(3).max(300),
  desc: z.string().max(600),
  topic: z.string().max(300).optional(),
});
export const bufferInput = z.object({ token, posts: z.array(z.string().min(1).max(600)).min(2).max(10), link: z.string().max(300).optional(), title: z.string().max(300) });
