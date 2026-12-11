import { createServerFn } from "@tanstack/react-start";
import { bufferInput, threadInput, threadProblems } from "./x-threads";

type Fail = { success: false; error: string };
const DENIED = "Solo la wallet de tesorería verificada puede crear hilos para X.";

/** Operator-only: AI drafts an X thread from a blog article (or a topic), linking the article in the last post. */
export const draftXThread = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => threadInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true; angle: string; posts: string[]; link: string; hints: string[] } | Fail> => {
    try { await (await import("./affiliate.functions")).payoutAdmin(data.token); } catch { return { success: false, error: DENIED }; }
    try { const s = await import("./x-threads.server"); return { success: true, ...(await s.draftThread(data)) }; }
    catch (e) { console.error("x thread draft failed:", e); return { success: false, error: "No se pudo redactar el hilo. Inténtalo de nuevo en un momento." }; }
  });

/** Operator-only: sends a reviewed thread to Buffer as a draft and alerts Telegram. */
export const sendXThreadToBuffer = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => bufferInput.parse(d))
  .handler(async ({ data }): Promise<{ success: true } | Fail> => {
    try { await (await import("./affiliate.functions")).payoutAdmin(data.token); } catch { return { success: false, error: DENIED }; }
    const problems = threadProblems(data.posts, data.link);
    if (problems.length) return { success: false, error: problems[0]! };
    try { await (await import("./x-threads.server")).sendThreadToBuffer(data.posts, data.title); return { success: true }; }
    catch (e) { console.error("buffer send failed:", e); return { success: false, error: "Buffer no aceptó el borrador. Revisa que la cuenta de X siga conectada en Buffer." }; }
  });
