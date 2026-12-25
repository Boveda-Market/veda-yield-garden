import { z } from "zod";
import { STRATEGY_MAX, STRATEGY_MIN_LEG } from "@/lib/strategies";
import { solanaAddressSchema } from "@/lib/solana-data";

const integer = z.string().regex(/^\d+$/);
/** The v1 record's step order, defined once: stored records are valid only in exactly this order. */
export const STRATEGY_STEP_ORDER = ["reserve", "btc-center", "btc", "trump-center", "trump"] as const;
export const strategyStepSchema = z.object({
  id: z.enum(STRATEGY_STEP_ORDER), state: z.enum(["ready", "signing", "pending", "confirmed"]),
  signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,88}$/).optional(), blockhash: solanaAddressSchema.optional(),
  position: solanaAddressSchema.optional(), amount: integer, lastValidBlockHeight: z.number().int().positive().optional(), lamports: integer.optional(),
});
export const strategyJournalSchema = z.object({ version: z.literal(1), wallet: solanaAddressSchema, at: z.number().finite(), half: integer.optional(), charge: integer, steps: z.array(strategyStepSchema).length(5) }).superRefine((r, ctx) => {
  const amount = (id: StrategyStepId) => BigInt(r.steps.find((s) => s.id === id)?.amount ?? "0");
  if (r.steps.map((s) => s.id).join(",") !== STRATEGY_STEP_ORDER.join(",") || amount("btc") < STRATEGY_MIN_LEG || amount("trump") < STRATEGY_MIN_LEG || amount("btc") + amount("trump") > STRATEGY_MAX || r.steps.find((s) => s.id === "reserve")?.amount !== r.charge || r.steps.some((s) => (s.state === "pending" || s.state === "confirmed") && s.amount !== "0" && (!s.signature || !s.blockhash))) ctx.addIssue({ code: "custom", message: "Invalid operation record" });
});
/** Dollars going into each vault, read from the record's own steps. */
export const strategyLegAmounts = (j: StrategyJournal) => ({ btc: BigInt(strategyStep(j, "btc")?.amount ?? "0"), trump: BigInt(strategyStep(j, "trump")?.amount ?? "0") });
export type StrategyStepId = (typeof STRATEGY_STEP_ORDER)[number];
export type StrategyStep = z.infer<typeof strategyStepSchema>;
export type StrategyJournal = z.infer<typeof strategyJournalSchema>;
/** Looks a step up by its name, never by its place in the list. */
export function strategyStep(j: Pick<StrategyJournal, "steps">, id: StrategyStepId): StrategyStep | undefined { return j.steps.find((s) => s.id === id); }
/** The two vault positions of a finished record, or null while either deposit has none. */
export function strategyPairPositions(j: Pick<StrategyJournal, "steps">): { btc: string; trump: string } | null {
  const btc = strategyStep(j, "btc")?.position, trump = strategyStep(j, "trump")?.position;
  return btc && trump ? { btc, trump } : null;
}
export type StrategyPrepared = { bytes: Uint8Array; blockhash: string; lastValidBlockHeight: number; position?: string; lamports?: string };
export type StrategyCheck = "pending" | "confirmed" | "failed" | "expired";
export type StrategyDeps = {
  save: (journal: StrategyJournal) => void;
  prepare: (step: StrategyStep, journal: StrategyJournal) => Promise<StrategyPrepared | null>;
  sign: (prepared: StrategyPrepared) => Promise<{ bytes: Uint8Array; signature: string }>;
  broadcast: (bytes: Uint8Array) => Promise<void>;
  check: (step: StrategyStep) => Promise<StrategyCheck>;
  /** Finds a deposit for this leg that already landed on-chain (e.g. confirmed after the screen timed out), so it is never repeated. */
  recover?: (step: StrategyStep, journal: StrategyJournal) => Promise<{ signature: string; blockhash: string; position: string } | null>;
};

/** Public signatures only, no signed bytes or reusable authorizations stored. Always called after a user's confirmation. */
export async function runStrategy(initial: StrategyJournal, deps: StrategyDeps, options: { checkOnly?: boolean } = {}) {
  const journal = structuredClone(initial);
  const update = () => deps.save(structuredClone(journal));
  for (const step of journal.steps) {
    // Re-read every signature, including previously confirmed browser records: storage never proves a deposit.
    if (step.signature) {
      const status = await deps.check(step);
      if (status === "pending") return { kind: "pending" as const, journal };
      if (status === "confirmed") { step.state = "confirmed"; update(); continue; }
      step.state = "ready"; delete step.signature; delete step.blockhash; delete step.position; delete step.lastValidBlockHeight; delete step.lamports; update();
    }
    if (step.id === "reserve" && step.amount === "0") { step.state = "confirmed"; update(); continue; }
    if (options.checkOnly) {
      if (step.state === "confirmed" && step.id.endsWith("-center")) continue;
      step.state = "ready"; update();
      return { kind: "ready" as const, journal };
    }
    step.state = "ready";
    if (deps.recover && (step.id === "btc" || step.id === "trump")) {
      const found = await deps.recover(step, journal);
      if (found) { step.signature = found.signature; step.blockhash = found.blockhash; step.position = found.position; step.state = "confirmed"; update(); continue; }
    }
    const prepared = await deps.prepare(step, journal);
    if (!prepared) { if (!step.id.endsWith("-center")) throw new Error("Missing verified transaction"); step.state = "confirmed"; update(); continue; }
    step.state = "signing"; update();
    let signed;
    try { signed = await deps.sign(prepared); }
    catch (e) { step.state = "ready"; update(); throw e; }
    step.signature = signed.signature; step.blockhash = prepared.blockhash;
    step.lastValidBlockHeight = prepared.lastValidBlockHeight;
    if (prepared.lamports != null) step.lamports = prepared.lamports;
    if (prepared.position) step.position = prepared.position;
    step.state = "pending";
    update(); // Must succeed BEFORE any network broadcast; storage failures cannot send money.
    try { await deps.broadcast(signed.bytes); } catch { /* ambiguous send: check original signature, never prepare again */ }
    const status = await deps.check(step);
    if (status === "pending") return { kind: "pending" as const, journal };
    if (status !== "confirmed") return { kind: "failed" as const, journal };
    step.state = "confirmed"; update();
  }
  return { kind: "done" as const, journal };
}

export const strategyJournalKey = (wallet: string) => `boveda:strategy-operation:v1:${wallet}`;
export function readStrategyJournal(wallet: string, store: Pick<Storage, "getItem">, now = Date.now()): StrategyJournal | null {
  try { const raw = store.getItem(strategyJournalKey(wallet)); const r = raw ? strategyJournalSchema.safeParse(JSON.parse(raw)) : null; return r?.success && r.data.wallet === wallet && r.data.at <= now ? r.data : null; } catch { return null; }
}
