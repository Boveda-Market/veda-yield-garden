import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// The home badges now open Bóveda's own articles, so the internal link must be a real in-app route.
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children?: import("react").ReactNode; to?: string }) => <a href={to}>{children}</a>,
}));

import { PoweredBy, brandArticleHref } from "./powered-by";

describe("PoweredBy", () => {
  it("is plain text by default", () => {
    render(<PoweredBy brand="meteora" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("Meteora")).toBeTruthy();
  });

  it("links to Meteora's main page in a new tab only when asked", () => {
    render(<PoweredBy brand="meteora" asLink />);
    const link = screen.getByRole("link", { name: /Powered by Meteora/i });
    expect(link.getAttribute("href")).toBe("https://meteora.ag");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("keeps brands without a site as plain text", () => {
    render(<PoweredBy brand="polymarket" asLink />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("Polymarket")).toBeTruthy();
  });

  it("sends each badge to its own article in the reader's language", () => {
    expect(brandArticleHref("meteora", "es")).toBe("/blog/meteora-historia-y-como-funciona");
    expect(brandArticleHref("meteora", "en")).toBe("/en/blog/meteora-history-and-how-it-works");
    expect(brandArticleHref("privy", "es")).toBe("/blog/camaras-privacidad-google-privy");
    expect(brandArticleHref("privy", "en")).toBe("/en/blog/cameras-privacy-google-privy");
    expect(brandArticleHref("jupiter", "es")).toBeUndefined();
  });

  it("opens the article inside the app instead of the provider's site", () => {
    render(<PoweredBy brand="privy" to="/blog/camaras-privacidad-google-privy" label="Secured by" />);
    const link = screen.getByRole("link", { name: /Secured by Privy/i });
    expect(link.getAttribute("href")).toBe("/blog/camaras-privacidad-google-privy");
    expect(link.getAttribute("target")).toBeNull();
  });
});
