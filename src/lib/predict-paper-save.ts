import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";
import type { PaperPlay } from "@/lib/predict-paper";

const micro = z.string().regex(/^[0-9]{1,15}$/);
const at = z.number().int().positive();
const event = z.object({ at, kind: z.enum(["start", "watch", "shield", "raise", "held", "closed", "pause", "ended"]), rule: z.enum(["trail", "stop", "take"]).optional(), valueMicro: micro, peakMicro: micro, floorMicro: micro.nullable() }).strict();
/** A finished «Prueba sin dinero» as kept for the operator's strategy analysis: pretend amounts only, never a real order. */
export const paperSaveInput = z.object({
  wallet: solanaAddressSchema,
  final: z.boolean(),
  play: z.object({
    id: z.string().min(1).max(200), asset: z.string().min(1).max(12), window: z.enum(["5m", "15m", "4h"]), seconds: z.union([z.literal(300), z.literal(900), z.literal(14400)]),
    side: z.enum(["up", "down"]), roundId: z.string().min(1).max(120), closeTime: at, armedAt: at,
    costMicro: micro, contractsMicro: micro, entryPrice: z.number().gt(0).lt(1), peakMicro: micro, shielded: z.boolean(),
    done: z.object({ kind: z.enum(["trail", "stop", "take", "ended"]), valueMicro: micro, at }).strict(),
    events: z.array(event).max(40),
    path: z.array(z.tuple([z.number().int().min(0).max(14400), z.number().min(0).max(1)])).max(400),
  }).strict(),
}).strict();
export type PaperSaveInput = z.infer<typeof paperSaveInput>;

/** 1 = saved at its simulated close, 2 = saved again with the odds observed until the round ended. */
export function paperSaveStage(p: PaperPlay, now: number): 0 | 1 | 2 {
  if (!p.done) return 0;
  return p.done.kind === "ended" || now >= p.closeTime * 1000 ? 2 : 1;
}

export function paperSavePlay(p: PaperPlay): PaperSaveInput["play"] | null {
  if (!p.done) return null;
  const r = paperSaveInput.shape.play.safeParse({
    id: p.id, asset: p.asset, window: p.window, seconds: p.seconds, side: p.side, roundId: p.roundId, closeTime: p.closeTime, armedAt: p.armedAt,
    costMicro: p.costMicro, contractsMicro: p.contractsMicro, entryPrice: p.entryPrice, peakMicro: p.peakMicro, shielded: p.shielded,
    done: p.done, events: p.events, path: p.path ?? [],
  });
  return r.success ? r.data : null;
}
