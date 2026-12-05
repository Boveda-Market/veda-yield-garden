import { describe, expect, it, vi } from "vitest";

// The tour only needs the router hook to exist; nothing navigates in these assertions.
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children: unknown }) => children }));

import { WALLET_STATIONS } from "@/components/wallet-journey";
import { en } from "@/i18n/en";

const step = WALLET_STATIONS.find((s) => s.area === "Consejo de manejo de riesgo");
if (!step) throw new Error("Missing the risk-advice wallet-tour station");

/** The step before the first deposit must teach risk sizing, not just name impermanent loss,
 *  and every Spanish string shown in the bubble needs its English twin. */
describe("Sofía's risk-management step in the wallet tour", () => {
  it("tells the person to risk only what they can afford to lose", () => {
    expect(step.text).toContain("dispuesto a arriesgar");
    expect(step.text).toContain("$20");
  });

  it("ships the English twin of the advice and its label", () => {
    expect(en[step.text]).toBeTruthy();
    expect(en[step.area]).toBeTruthy();
  });

  it("keeps the link to the safety and recovery guide", () => {
    expect(step.article?.es).toBe("/blog/seguridad-defi-perdida-impermanente-llaves");
    expect(step.article?.en).toBe("/en/blog/defi-safety-impermanent-loss-wallet-keys");
  });
});
