import { STRATEGY_VAULTS, type StrategyVault } from "@/lib/strategies";
import { unitsToDecimal } from "@/lib/onboarding";
import type { SimulationInput, SimulationResult } from "@/lib/deposit-simulation";

export type StrategyValidationLeg = { id: StrategyVault; passed: boolean; reason: "verified" | "reserve" | "position" | "simulation" };

/** Diagnostic only: deliberately has no signer, broadcaster or receipt writer. */
export async function validateStrategyLegs(
  wallet: string,
  amounts: Record<StrategyVault, bigint>,
  positions: readonly { vaultId: string; address: string; locked?: boolean; outOfRange?: boolean }[],
  simulate: (input: SimulationInput) => Promise<SimulationResult>,
): Promise<StrategyValidationLeg[]> {
  const results: StrategyValidationLeg[] = [];
  for (const id of STRATEGY_VAULTS) {
    const position = positions.find((p) => p.vaultId === id);
    if (position?.locked || position?.outOfRange) {
      results.push({ id, passed: false, reason: "position" });
      continue;
    }
    try {
      const r = await simulate({ wallet, vaultId: id, amount: unitsToDecimal(amounts[id], 6), ...(position ? { position: position.address } : {}) });
      const passed = r.success && r.sent === false && r.checks?.fee === true && r.checks.position === true && r.bytes != null && r.bytes > 0 && r.bytes <= 1232;
      results.push({ id, passed, reason: passed ? "verified" : r.stage === "reserve" ? "reserve" : r.outOfRange ? "position" : "simulation" });
    } catch {
      results.push({ id, passed: false, reason: "simulation" });
    }
  }
  return results;
}