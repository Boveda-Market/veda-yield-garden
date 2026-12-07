import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({
  set: vi.fn(),
  token: vi.fn(),
  session: { userId: "did:privy:cmw7ztn3j01hd0glbzbcxjmpk", walletAddress: null as string | null, getAccessToken: () => mocks.token() },
}));

vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => mocks.session }));
vi.mock("@/lib/i18n", () => ({ useT: () => (text: string) => text }));
vi.mock("@/lib/wallet-policy.functions", () => ({ getWalletPolicy: async () => ({ blockExternal: false }), setWalletPolicy: vi.fn() }));
vi.mock("@/lib/migrate-policy.functions", () => ({ getMigratePolicy: async () => ({ enabled: false }), setMigratePolicy: vi.fn() }));
vi.mock("@/lib/autopilot-policy.functions", () => ({
  getAutopilotPolicy: async () => ({ enabled: true, reinvestFalling: true }),
  setAutopilotPolicy: vi.fn(),
  setAutopilotFallingReinvestPolicy: mocks.set,
}));

import { WalletPolicyAdmin } from "@/components/wallet-policy-admin";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.token.mockResolvedValue("operator-token");
  mocks.set.mockResolvedValue({ success: true });
});

describe("operator downward reinvestment control", () => {
  it("shows the BTC/TRUMP switch and submits the operator's choice", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={queryClient}><WalletPolicyAdmin /></QueryClientProvider>);
    await waitFor(() => {
      const switches = screen.getAllByRole("switch");
      expect(switches).toHaveLength(4);
      switches.forEach((control) => expect(control).toBeEnabled());
    });
    const control = screen.getByRole("switch", { name: "Reinvertir en caídas (Bitcoin y TRUMP)" });
    expect(control).toHaveAttribute("aria-checked", "true");
    const before = mocks.token.mock.calls.length;
    await act(async () => { fireEvent.click(control); });
    await waitFor(() => expect(mocks.token).toHaveBeenCalledTimes(before + 1));
    await waitFor(() => expect(mocks.set).toHaveBeenCalledWith({ data: { token: "operator-token", enabled: false } }));
    expect(await screen.findByText("Reinversión en caídas desactivada: Bitcoin y TRUMP volverán a dejar los intereses en dólares disponibles.")).toBeInTheDocument();
  });
});
