import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";
export const closeNoticeInput = z.object({ wallet: solanaAddressSchema, position: solanaAddressSchema, signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,100}$/), reason: z.enum(["trail", "stop"]), title: z.string().max(300), costMicro: z.string().regex(/^[0-9]{1,20}$/), estimateMicro: z.string().regex(/^[0-9]{1,20}$/) }).strict();
export type CloseNoticeInput = z.infer<typeof closeNoticeInput>;
export type CloseNotice = { signature: string; reason: "trail" | "stop"; title: string; cost_micro: string; estimate_micro: string; created_at: string; seen: boolean; dismissed: boolean };
export const closeNoticeTitle = (reason: CloseNotice["reason"]) => reason === "trail" ? "Ganancia protegida: cierre automático" : "Límite de pérdida: cierre automático";
