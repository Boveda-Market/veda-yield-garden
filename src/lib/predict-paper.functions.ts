import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";
import { paperSaveInput } from "./predict-paper-save";

const walletInput = z.object({ wallet: solanaAddressSchema }).strict();

export const savePaperPlay = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => paperSaveInput.parse(d))
  .handler(async ({ data, context }) => {
    const { saveOwnPaperPlay } = await import("./predict-paper.server");
    return saveOwnPaperPlay(context.privyUserId, data);
  });

export const getPaperAuto = createServerFn({ method: "GET" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => walletInput.parse(d))
  .handler(async ({ data, context }) => {
    const { readPaperAuto } = await import("./predict-paper.server");
    return readPaperAuto(context.privyUserId, data.wallet);
  });

export const setPaperAuto = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => walletInput.extend({ enabled: z.boolean() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { setOwnPaperAuto } = await import("./predict-paper.server");
    return setOwnPaperAuto(context.privyUserId, data.wallet, data.enabled);
  });

export const resetPaperAuto = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => walletInput.parse(d))
  .handler(async ({ data, context }) => {
    const { resetOwnPaperAuto } = await import("./predict-paper.server");
    return resetOwnPaperAuto(context.privyUserId, data.wallet);
  });

export const setPaperBudget = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => walletInput.extend({ budgetUsd: z.number().int().min(5).max(10_000) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { setOwnPaperBudget } = await import("./predict-paper.server");
    return setOwnPaperBudget(context.privyUserId, data.wallet, BigInt(data.budgetUsd) * 1_000_000n);
  });

export const getPaperHistory = createServerFn({ method: "GET" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => walletInput.extend({ window: z.enum(["5m", "15m", "4h"]).nullable(), cursor: z.object({ at: z.iso.datetime({ offset: true }), id: z.string().min(1).max(200).regex(/^[a-zA-Z0-9:_.-]+$/) }).nullable() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { readOwnPaperHistory } = await import("./predict-paper.server");
    return readOwnPaperHistory(context.privyUserId, data.wallet, data.cursor, data.window);
  });

export const dismissPaperCard = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => walletInput.extend({ id: z.string().min(1).max(200) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { dismissOwnPaperCard } = await import("./predict-paper.server");
    return dismissOwnPaperCard(context.privyUserId, data.wallet, data.id);
  });

export const dismissAllPaperCards = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => walletInput.parse(d))
  .handler(async ({ data, context }) => {
    const { dismissAllOwnPaperCards } = await import("./predict-paper.server");
    return dismissAllOwnPaperCards(context.privyUserId, data.wallet);
  });
