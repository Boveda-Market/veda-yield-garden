import { describe, expect, it } from "vitest";
import { trackInput, transientPreparation, unseenVerdict } from "@/lib/pilot-deposit";
import { forgetSent, rememberSent, sentProof, trustedStatus } from "@/lib/sent-transactions";

const SIG = "5".repeat(88);

describe("tracking a sent operation", () => {
  it("calls an unseen operation expired only when its blockhash is dead on both chains", () => {
    expect(unseenVerdict(true, true)).toBe("live");
    // Too new for the finalized chain but valid on the confirmed one: still able to land.
    expect(unseenVerdict(true, false)).toBe("live");
    expect(unseenVerdict(false, true)).toBe("live");
    expect(unseenVerdict(false, false)).toBe("expired");
  });
  it("retries on the server only upstream hiccups, never balance, range or existing-position answers", () => {
    expect(transientPreparation({ success: false, stage: "jupiter" })).toBe(true);
    expect(transientPreparation({ success: false, stage: "simulation" })).toBe(true);
    expect(transientPreparation({ success: true, stage: "simulation" })).toBe(false);
    expect(transientPreparation({ success: false, stage: "reserve" })).toBe(false);
    expect(transientPreparation({ success: false, stage: "simulation", outOfRange: true })).toBe(false);
    expect(transientPreparation({ success: false, stage: "simulation", existingPosition: "x" })).toBe(false);
    expect(transientPreparation({ success: false, stage: "simulation", availableMicro: "4990000" })).toBe(false);
  });
  it("retries the exact transient pool read but not ownership, locks or insufficient balance", () => {
    const pool = { success: false, stage: "pool", message: "No se pudo preparar el depósito en esta bóveda. No se firmó ni envió nada." };
    expect(transientPreparation(pool)).toBe(true);
    expect(transientPreparation({ success: false, stage: "pool", message: "No se pudo completar esta etapa de la simulación. No se firmó ni envió ninguna transacción." })).toBe(true);
    expect(transientPreparation({ ...pool, availableMicro: "1" })).toBe(false);
    expect(transientPreparation({ ...pool, outOfRange: true })).toBe(false);
    expect(transientPreparation({ ...pool, existingPosition: "other" })).toBe(false);
    expect(transientPreparation({ ...pool, message: "La posición no pertenece a esta wallet y bóveda." })).toBe(false);
    expect(transientPreparation({ ...pool, message: "Esta posición está bloqueada y no admite más depósitos." })).toBe(false);
  });
  it("offers the signed bytes only for operations this tab sent, after 15 s and at most every 6 s", () => {
    expect(sentProof(SIG, 1_000)).toBeUndefined();
    rememberSent(SIG, "AQID", 1_000);
    expect(sentProof(SIG, 10_000)).toBeUndefined();
    expect(sentProof(SIG, 16_000)).toBe("AQID");
    expect(sentProof(SIG, 18_000)).toBeUndefined();
    expect(sentProof(SIG, 22_000)).toBe("AQID");
    forgetSent(SIG);
    expect(sentProof(SIG, 60_000)).toBeUndefined();
  });
  it("believes expired only for an operation this tab sent at least 150 s ago", () => {
    expect(trustedStatus("unknown", "expired", 999_000)).toBe("pending");
    rememberSent("aged", "AQID", 0);
    expect(trustedStatus("aged", "expired", 149_000)).toBe("pending");
    expect(trustedStatus("aged", "expired", 150_000)).toBe("expired");
    expect(trustedStatus("aged", "confirmed", 1_000)).toBe("confirmed");
    expect(trustedStatus("aged", "failed", 1_000)).toBe("failed");
    forgetSent("aged");
  });
  it("keeps only the most recent operations in memory", () => {
    for (let i = 0; i < 20; i++) rememberSent(`sig-${i}`, "AQID", 0);
    expect(sentProof("sig-0", 60_000)).toBeUndefined();
    expect(sentProof("sig-19", 60_000)).toBe("AQID");
  });
  it("accepts only a signature and bounded base64 bytes", () => {
    expect(trackInput.safeParse({ signature: SIG }).success).toBe(true);
    expect(trackInput.safeParse({ signature: SIG, signed: "AQID" }).success).toBe(true);
    expect(trackInput.safeParse({ signature: SIG, signed: "no es base64!" }).success).toBe(false);
    expect(trackInput.safeParse({ signature: SIG, signed: "A".repeat(2401) }).success).toBe(false);
    expect(trackInput.safeParse({ signature: SIG, wallet: "x" }).success).toBe(false);
  });
});
