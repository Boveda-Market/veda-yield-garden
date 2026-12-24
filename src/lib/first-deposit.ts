/** First deposit for a wallet with no dollars: suggested $10, and the person buys the deposit plus the operations reserve still missing. */
export const FIRST_DEPOSIT_DEFAULT = "10";
export const FIRST_DEPOSIT_PRESETS = ["10", "20", "50", "100"] as const;
export const firstDepositTotal = (depositMicro: bigint, feeMicro: bigint) => depositMicro + (feeMicro > 0n ? feeMicro : 0n);
