import { describe, expect, it } from "vitest";
import { ANNOUNCEMENTS, PUBLISHED_IDS, announcementSections, latestAnnouncementId } from "@/lib/announcements";
import { PORTFOLIO_BUTTON, announcementButton, announcementPost } from "@/lib/telegram.server";

describe("Telegram channel posts", () => {
  it("keeps the November 28 funding announcement latest and already published", () => {
    expect(latestAnnouncementId()).toBe("2026-11-28-entradas-salidas");
    expect(PUBLISHED_IDS).toContain("2026-11-28-entradas-salidas");
  });
  it("every announcement fits Telegram's 4096-character message limit", () => {
    for (const a of ANNOUNCEMENTS) expect(announcementPost(a).length).toBeLessThanOrEqual(4096);
  });
  it("splits emoji-led lines into highlights with their own title", () => {
    const s = announcementSections("Intro.\n🎯 Rebalanceo en 1 toque: si tu bóveda sale de rango…");
    expect(s.lead).toBe("Intro.");
    expect(s.items[0]).toEqual({ icon: "🎯", title: "Rebalanceo en 1 toque", text: "Si tu bóveda sale de rango…" });
  });
  it("only links the call to action to the official domain", () => {
    for (const a of ANNOUNCEMENTS) { const b = announcementButton(a); if (b) expect(b.url.startsWith("https://bovedamarket.app")).toBe(true); }
  });
  it("sends personal alerts to the portfolio, not a block explorer", () => {
    expect(PORTFOLIO_BUTTON.text).toBe("📊 Ver Portafolio");
    expect(PORTFOLIO_BUTTON.url).toBe("https://bovedamarket.app/portfolio");
  });
});
