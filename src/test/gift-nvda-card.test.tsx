import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { GiftClaimCard } from "@/components/gift-claim-card";

const noop = () => {};
const card = (vaultId: string) => (
  <GiftClaimCard
    gift={{ state: "pending", vaultId, amountMicro: "25000000", message: "", senderName: "Ana" }}
    authenticated ready claimed={false} claimSubmitted={false} depositSubmitted={false} canReceive canActivate={false}
    phase="idle" error={null} onGoogle={noop} onEmail={noop} onReceive={noop} onActivate={noop} onWallet={noop}
  />
);

describe("NVIDIA gift card for the recipient", () => {
  it("names the NVIDIA vault and warns that the issuer can pause or freeze the coin", () => {
    render(card("nvda"));
    expect(screen.getByText("Para tu Bóveda NVIDIA")).toBeTruthy();
    expect(screen.getByText("Un comienzo en NVIDIA.")).toBeTruthy();
    expect(screen.getByText(/su emisor puede pausar o congelar la moneda/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Recibir mi regalo" })).toBeTruthy();
  });
  it("shows the official logo of each gift vault", () => {
    const { container, unmount } = render(card("nvda"));
    expect(container.querySelector('img[src="/tokens/nvda.svg"]')).toBeTruthy();
    unmount();
    expect(render(card("btc")).container.querySelector('img[src="/tokens/btc.svg"]')).toBeTruthy();
  });
  it("keeps Bitcoin gifts free of the NVIDIA warning", () => {
    render(card("btc"));
    expect(screen.getByText("Para tu reserva de Bitcoin")).toBeTruthy();
    expect(screen.queryByText(/pausar o congelar/)).toBeNull();
  });
});
