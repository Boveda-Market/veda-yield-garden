import { describe, it, expect } from "vitest";
import { exampleEarning, hookLink } from "@/lib/invite-hooks";
describe("invite hooks", () => {
  it("a free $100 vault exit has no fee to share", () => expect(exampleEarning(100)).toBe(0n));
  it("a free $50 vault exit has no fee to share", () => expect(exampleEarning(50)).toBe(0n));
  it("gta6 link lands on the GTA6 home", () => expect(hookLink("https://x/?ref=AB", "gta6")).toBe("https://x/gta6?ref=AB"));
  it("other hooks keep the plain link", () => expect(hookLink("https://x/?ref=AB", "duel")).toBe("https://x/?ref=AB"));
});
