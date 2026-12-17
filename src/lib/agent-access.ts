import { z } from "zod";
import { PILOT_VAULTS, pilotInput } from "@/lib/pilot-deposit";

/** Agents never choose destinations, programs, fees, slippage or migration exemptions. */
/** Public vaults only: operator pilot vaults are never reachable through the agents API. */
export const agentDepositInput = pilotInput.omit({ migrate: true }).extend({ vaultId: z.enum(PILOT_VAULTS) }).strict();
export const agentBearer = z.string().min(20).max(12000);
export const AGENT_COMPOSE_LIMIT = 4;
export const AGENT_WINDOW_MS = 60_000;

/** Per-Worker resource bound, not an authorization or a distributed abuse guarantee. */
export function createAgentLimiter() {
  const calls = new Map<string, { at: number; count: number; busy: boolean }>();
  return (subject: string, now = Date.now()): (() => void) | null => {
    const old = calls.get(subject);
    if (old?.busy) return null;
    if (!old || now - old.at >= AGENT_WINDOW_MS) {
      if (calls.size >= 2000) {
        for (const [key, row] of calls) if (!row.busy && now - row.at >= AGENT_WINDOW_MS) calls.delete(key);
        if (calls.size >= 2000 && !calls.has(subject)) return null;
      }
      calls.set(subject, { at: now, count: 0, busy: false });
    }
    const row = calls.get(subject);
    if (!row || row.count >= AGENT_COMPOSE_LIMIT) return null;
    row.count++; row.busy = true;
    return () => { row.busy = false; };
  };
}