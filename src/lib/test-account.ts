import type { BovedaSession } from "@/hooks/use-boveda-session";
import { depositFee, progressiveFee, withdrawFee } from "@/lib/fees";

/** Presentation-only sandbox eligibility, never an authorization for private data or real actions. */
export function isTestAccount(session: (Pick<BovedaSession, "authenticated" | "userId"> & { security?: { email: string | null } }) | null) {
  return !!session?.authenticated && !!session.userId && session.security?.email?.trim().toLowerCase() === "packratagent@gmail.com";
}

/** Keep the normal UI/session, but never return fabricated signatures or authorize a real operation. */
export function protectTestAccountSession(session: BovedaSession | null): BovedaSession | null {
  if (!session || !isTestAccount(session)) return session;
  const blocked = async (): Promise<never> => {
    throw new Error("Cuenta de prueba: no se firman ni se envían operaciones reales.");
  };
  return {
    ...session,
    signAndSend: blocked,
    signOnly: blocked,
    signAndSendAdmin: blocked,
    signMessage: blocked,
    buyUsdc: blocked,
    buySol: blocked,
    ...(session.autopilot ? { autopilot: { grant: blocked, revoke: session.autopilot.revoke } } : {}),
  };
}

export type TestStage = "idle" | "amount" | "funding" | "review" | "working" | "receipt";
export type TestOperation = "deposit" | "receive" | "send" | "withdraw" | "exit";
export type TestState = {
  stage: TestStage; operation: TestOperation; amount: bigint; available: bigint; invested: bigint;
  pilot: boolean; receiptAmount: bigint; history: { operation: TestOperation; amount: bigint }[];
};
export const initialTestAccount = (): TestState => ({ stage: "idle", operation: "deposit", amount: 20_000_000n, available: 0n, invested: 0n, pilot: false, receiptAmount: 0n, history: [] });
export function testAmounts(operation: TestOperation, gross: bigint) {
  const fee = operation === "deposit" ? depositFee(gross) : operation === "exit" ? progressiveFee(gross) : operation === "withdraw" ? withdrawFee(gross) : 0n;
  return { gross, fee, net: gross - fee };
}
export type TestAction = { type: "reset" | "close" | "accept" | "continue" | "fund" | "confirm" | "complete" } | { type: "open"; operation: TestOperation } | { type: "amount"; amount: bigint };
export function testAccountTransition(s: TestState, a: TestAction): TestState {
  if (a.type === "reset") return initialTestAccount();
  if (a.type === "close") return s.stage === "working" ? s : { ...s, stage: "idle" };
  if (a.type === "open") return s.stage === "idle" ? { ...s, operation: a.operation, stage: a.operation === "exit" ? "review" : "amount", amount: a.operation === "exit" ? s.invested : 20_000_000n } : s;
  if (a.type === "amount") return s.stage === "amount" && a.amount >= 20_000_000n && a.amount <= 5_000_000_000n ? { ...s, amount: a.amount } : s;
  if (a.type === "accept") return s.stage === "amount" ? { ...s, pilot: true } : s;
  if (a.type === "continue") {
    if (s.stage !== "amount" || (s.operation === "deposit" && !s.pilot)) return s;
    if ((s.operation === "send" || s.operation === "withdraw") && s.available < s.amount) return s;
    return { ...s, stage: s.operation === "receive" || (s.operation === "deposit" && s.available < s.amount) ? "funding" : "review" };
  }
  if (a.type === "fund") return s.stage === "funding" ? { ...s, available: s.available + s.amount, stage: s.operation === "receive" ? "working" : "review" } : s;
  if (a.type === "confirm") {
    if (s.stage !== "review" || s.amount <= 0n) return s;
    if (s.operation === "exit" ? s.invested < s.amount : s.available < s.amount) return s;
    return { ...s, stage: "working" };
  }
  if (a.type === "complete" && s.stage === "working") {
    const { net } = testAmounts(s.operation, s.amount);
    const available = s.operation === "receive" ? s.available : s.operation === "exit" ? s.available + net : s.available - s.amount;
    const invested = s.operation === "deposit" ? s.invested + net : s.operation === "exit" ? s.invested - s.amount : s.invested;
    return { ...s, available, invested, stage: "receipt", receiptAmount: net, history: [{ operation: s.operation, amount: net }, ...s.history].slice(0, 20) };
  }
  return s;
}

// In-memory only: refresh starts fresh; route changes retain this isolated state.
let identity: string | null = null;
let state = initialTestAccount();
const listeners = new Set<() => void>();
export const subscribeTestAccount = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const getTestAccount = () => state;
export function syncTestAccountSession(session: BovedaSession | null) {
  const next = isTestAccount(session) ? session?.userId ?? null : null;
  if (next === identity) return;
  identity = next; state = initialTestAccount(); listeners.forEach(l => l());
}
export function dispatchTestAccount(action: TestAction) {
  if (!identity) return;
  state = testAccountTransition(state, action); listeners.forEach(l => l());
}