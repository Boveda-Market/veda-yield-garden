import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GIFT_STATUSES_WITHOUT_REFUND, VAULT_GIFT_STATUSES } from "@/lib/vault-gifts";

const dir = "drizzle/migrations";
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const quoted = (list: string) => [...list.matchAll(/'([a-z_]+)'/g)].map((m) => m[1] ?? "").sort();
/** Newest migration statement matching the pattern: later files replace earlier definitions. */
function newest(pattern: RegExp): string {
  for (const file of [...files].reverse()) {
    const hit = pattern.exec(readFileSync(`${dir}/${file}`, "utf8"));
    if (hit?.[1]) return hit[1];
  }
  throw new Error(`not found: ${pattern}`);
}

describe("gift refund reserve lives in the database function", () => {
  const body = newest(/FUNCTION public\.vault_gift_protected_reserve_micro\(\)[\s\S]*?\$\$([\s\S]*?)\$\$/);
  const allowed = quoted(newest(/CONSTRAINT vault_gifts_status_valid CHECK \(status IN \(([^)]*)\)\)/));

  it("the app and the database accept exactly the same gift statuses", () => {
    expect(allowed).toEqual([...VAULT_GIFT_STATUSES].sort());
  });

  it("keeps every status that still owes a refund reserved, and nothing else", () => {
    const reserved = quoted(/WHERE status IN \(([^)]*)\)/.exec(body)?.[1] ?? "");
    const owed = allowed.filter((s) => !(GIFT_STATUSES_WITHOUT_REFUND as readonly string[]).includes(s));
    expect(reserved).toEqual(owed);
    expect(reserved).toEqual(["cancelling", "claiming", "funding", "pending", "review"]);
  });

  it("adds the full reserve charge of those gifts with no row limit", () => {
    expect(body).toMatch(/SUM\(reserve_charge_micro::numeric\)/);
    expect(body).not.toMatch(/LIMIT/i);
  });
});
