import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { closeNoticeInput, type CloseNotice } from "./predict-close-notices";
import { solanaAddressSchema } from "./solana-data";

export const saveCloseNotice = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => closeNoticeInput.parse(d))
  .handler(async ({ data, context }) => {
    const { saveVerifiedCloseNotice } = await import("./predict-close-notices.server");
    return saveVerifiedCloseNotice(context.privyUserId, data);
  });
export const getCloseNotices = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => z.object({ wallet: solanaAddressSchema }).strict().parse(d))
  .handler(async ({ data, context }): Promise<CloseNotice[]> => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await db.from("predict_auto_close_notices").select("signature,reason,title,cost_micro,estimate_micro,created_at,seen,dismissed").eq("privy_user_id", context.privyUserId).eq("wallet", data.wallet).eq("dismissed", false).order("created_at", { ascending: false }).order("signature").limit(50);
    if (error) throw new Error("No se pudieron cargar los avisos.");
    return rows as CloseNotice[];
  });
export const updateCloseNotices = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => z.object({ signatures: z.array(z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,100}$/)).min(1).max(50), dismiss: z.boolean() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { error } = await db.from("predict_auto_close_notices").update(data.dismiss ? { dismissed: true, seen: true } : { seen: true }).eq("privy_user_id", context.privyUserId).in("signature", data.signatures);
    if (error) throw new Error("No se pudo actualizar el aviso.");
    return { success: true };
  });
