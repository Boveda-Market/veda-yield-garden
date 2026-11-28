import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "./privy-auth.middleware";
import { solanaAddressSchema } from "./solana-data";
import { PYUSD_DESTINATIONS, decimalAmount, withdrawalAmounts, unitDollars } from "./stablecoin-withdraw";

export const quoteStablecoinWithdraw = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ wallet: solanaAddressSchema, destination: z.enum(PYUSD_DESTINATIONS), amount: decimalAmount }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { assertTradingWallet } = await import("./trade-guard.server");
    await assertTradingWallet(context.privyUserId, data.wallet);
    const { quotePyusd } = await import("./stablecoin-withdraw.server");
    return quotePyusd(context.privyUserId, data.wallet, data.destination, data.amount);
  });
export const createStablecoinWithdraw = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ quoteId: z.string().uuid(), address: solanaAddressSchema }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { createPyusd } = await import("./stablecoin-withdraw.server");
    return createPyusd(context.privyUserId, data.quoteId, data.address);
  });
export const stablecoinWithdrawStatus = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ shiftId: z.string().regex(/^[\w-]{4,64}$/), signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,90}$/).optional() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.signature) await supabaseAdmin.from("stablecoin_withdrawals").update({ signature: data.signature }).eq("shift_id", data.shiftId).eq("privy_user_id", context.privyUserId);
    const { followPyusd } = await import("./stablecoin-withdraw.server");
    return followPyusd(data.shiftId, context.privyUserId);
  });

/** Same checked transfer for direct withdrawals and the provider deposit, with the tier computed server-side. */
export const prepareDollarWithdraw = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d) => z.object({ wallet: solanaAddressSchema, address: solanaAddressSchema, amount: decimalAmount }).strict().refine((d) => d.wallet !== d.address).parse(d))
  .handler(async ({ data, context }) => {
    const { assertTradingWallet } = await import("./trade-guard.server");
    await assertTradingWallet(context.privyUserId, data.wallet);
    const key = process.env["HELIUS_API_KEY"];
    if (!key) throw new Error("No se pudo preparar el retiro. Inténtalo más tarde.");
    const amounts = withdrawalAmounts(data.amount);
    const { prepareCheckedTokenTransfer } = await import("./token-transfer.server");
    const { USDC_MINT } = await import("./solana-data");
    try {
      const transaction = await prepareCheckedTokenTransfer(key, { from: data.wallet, to: data.address, amount: amounts.net.toString() }, { symbol: "USDC", mint: USDC_MINT, decimals: 6, token2022: false }, amounts.fee);
      return { transaction: Array.from(transaction), depositAmount: unitDollars(amounts.net) };
    } catch { throw new Error("No se pudo verificar el retiro. Comprueba tu saldo y la reserva de operaciones. No se ha movido dinero."); }
  });