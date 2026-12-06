import { describe, it, expect } from "vitest";
import { filterQuestions, questions } from "./faq";

describe("FAQ", () => {
  it("has 10 questions", () => {
    expect(questions.length).toBe(10);
  });
  it("recommends dollars for new users and lets advanced users bring their own coins", () => {
    const q = questions.find((x) => x.id === "vaults-buy-coins");
    expect(q?.cat).toBe("vaults");
    expect(q?.answer).toMatch(/No es necesario\./);
    expect(q?.answer).toMatch(/usuario nuevo, te recomendamos empezar simplemente con dólares digitales \(USDC\)/);
    expect(q?.answer).toMatch(/usuario avanzado/);
    expect(q?.answer).toMatch(/Bitcoin \(cbBTC\) o TRUMP/);
    expect(q?.answer).toMatch(/reconvierte tu posición y tus ganancias a dólares disponibles/);
    expect(q?.answer).toMatch(/nunca tengas que gestionar ventas manualmente/);
  });
  it("explains Autopilot in vault terms", () => {
    const q = questions.find((x) => x.id === "vaults-autopilot");
    expect(q?.cat).toBe("vaults");
    expect(q?.answer).toMatch(/magia/);
  });
  it("lists the withdrawal destinations and the signature review", () => {
    const q = questions.find((x) => x.id === "vaults-partial");
    expect(q?.answer).toMatch(/sin plazos de permanencia/);
    expect(q?.answer).toMatch(/tu banco/);
    for (const app of ["Cash App", "Venmo", "PayPal", "Robinhood"]) expect(q?.answer).toContain(app);
    expect(q?.answer).toMatch(/billetera externa/);
  });
  it("avoids crypto jargon", () => {
    const text = questions.map((q) => q.question + q.answer).join(" ");
    expect(text).not.toMatch(/\b(SOL|MET|JupUSD)\b/);
    expect(text).not.toMatch(/Solana|Meteora/i);
  });
  it("search ignores accents", () => {
    expect(filterQuestions(questions, "all", "algoritmico").map((q) => q.id)).toContain("vaults-earn");
  });
});
