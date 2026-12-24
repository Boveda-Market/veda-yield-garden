import { describe, expect, it, vi } from "vitest";

// The tour only needs the router hook to exist; nothing navigates in these assertions.
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children: unknown }) => children }));

import { WALLET_STATIONS } from "@/components/wallet-journey";
import { en } from "@/i18n/en";

const step = WALLET_STATIONS[0]!;

describe("Sofía's single account introduction", () => {
  it("keeps one account introduction with its English twin", () => {
    expect(WALLET_STATIONS).toHaveLength(1);
    expect(step.area).toBe("Tu cuenta inteligente");
    expect(en[step.text]).toBeTruthy();
    expect(en[step.area]).toBeTruthy();
  });
});
