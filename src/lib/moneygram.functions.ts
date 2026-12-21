import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "./privy-auth.middleware";
import { solanaAddressSchema } from "./solana-data";
import { decimalAmount } from "./stablecoin-withdraw";
import { MONEYGRAM_FLOWS, moneygramSignSchema } from "./moneygram";

const rampsId = z.string().regex(/^[\w.:-]{4,100}$/);

/** Whether cash with MoneyGram is offered to this account, and its latest operation for reopening. */
export const getMoneygramAccess = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ wallet: solanaAddressSchema }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { moneygramAccess } = await import("./moneygram.server");
    return moneygramAccess(context.privyUserId, data.wallet);
  });

export const startMoneygramSession = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ wallet: solanaAddressSchema, flow: z.enum(MONEYGRAM_FLOWS), amount: decimalAmount.optional(), view: z.string().uuid().optional() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    // MoneyGram pays whatever wallet the session names, so it must be the caller's own.
    const { assertTradingWallet } = await import("./trade-guard.server");
    await assertTradingWallet(context.privyUserId, data.wallet);
    const { startMoneygram } = await import("./moneygram.server");
    return startMoneygram(context.privyUserId, data);
  });

export const saveMoneygramCreated = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), rampsId, mgiId: rampsId.nullable() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { recordMoneygramCreated } = await import("./moneygram.server");
    return recordMoneygramCreated(context.privyUserId, data.id, data.rampsId, data.mgiId);
  });

export const prepareMoneygramSend = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), sign: moneygramSignSchema }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { prepareMoneygramCashout } = await import("./moneygram.server");
    return prepareMoneygramCashout(context.privyUserId, data.id, data.sign);
  });

export const saveMoneygramSignature = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,90}$/) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { recordMoneygramSignature } = await import("./moneygram.server");
    return recordMoneygramSignature(context.privyUserId, data.id, data.signature);
  });
