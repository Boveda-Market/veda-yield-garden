import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "./privy-auth.middleware";
import { solanaAddressSchema } from "./solana-data";
import { incomingAmount, INCOMING_SOURCES } from "./incoming-deposit";
const walletInput = z.object({ wallet: solanaAddressSchema }).strict();
export const incomingDepositQuote = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ wallet: solanaAddressSchema, source: z.enum(INCOMING_SOURCES), amount: incomingAmount }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { assertTradingWallet } = await import("./trade-guard.server");
    await assertTradingWallet(context.privyUserId, data.wallet);
    const { quoteIncoming } = await import("./incoming-deposit.server");
    return quoteIncoming(data.source, data.amount);
  });
export const startIncomingDeposit = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ wallet: solanaAddressSchema, source: z.enum(INCOMING_SOURCES), amount: incomingAmount.optional() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { assertTradingWallet } = await import("./trade-guard.server");
    await assertTradingWallet(context.privyUserId, data.wallet);
    const { beginIncoming } = await import("./incoming-deposit.server");
    return beginIncoming(context.privyUserId, data.wallet, data.source, data.amount);
  });
export const resumeIncomingDeposit = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => walletInput.parse(d)).handler(async ({ data, context }) => {
    const { assertTradingWallet } = await import("./trade-guard.server");
    await assertTradingWallet(context.privyUserId, data.wallet);
    const { activeIncomingList } = await import("./incoming-deposit.server");
    const rows = await activeIncomingList(context.privyUserId, data.wallet);
    return rows.map((row) => ({ ...row, deposit_min: null as string | null }));
  });
export const incomingDepositStatus = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).strict().parse(d)).handler(async ({ data, context }) => {
    const { followIncoming } = await import("./incoming-deposit.server");
    return followIncoming(data.id, context.privyUserId);
  });
export const cancelIncomingDeposit = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), notSent: z.literal(true) }).strict().parse(d)).handler(async ({ data, context }) => {
    const { cancelIncoming } = await import("./incoming-deposit.server");
    return cancelIncoming(data.id, context.privyUserId);
  });
