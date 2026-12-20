import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ verify: vi.fn(), owner: vi.fn(), simulate: vi.fn() }));
vi.mock("@/lib/account-profile.server", () => ({ verifiedPrivyId: mocks.verify }));
vi.mock("@/lib/trade-guard.server", () => ({ assertTradingWallet: mocks.owner }));
vi.mock("@/lib/deposit-simulation.server", () => ({ simulateDeposit: mocks.simulate }));
import { readFileSync, readdirSync } from "node:fs";
import { agentReadOnly } from "@/lib/agent-access";
import { agentOpenApi } from "@/lib/agent-openapi";
import { Route as compose } from "@/routes/api/public/agent/compose";
import { Route as manifest } from "@/routes/api/public/agent/manifest[.]json";

type Handler = (ctx: { request: Request }) => Response | Promise<Response>;
const handlers = (route: unknown) => (route as { options: { server: { handlers: Record<string, Handler> } } }).options.server.handlers;
const wallet = "So11111111111111111111111111111111111111112";
const request = (method: string) => new Request("https://bovedamarket.app/api/public/agent/compose", {
  method, headers: { "Content-Type": "application/json", Authorization: "Bearer test-access-token-not-a-real-session" },
  ...(method === "POST" ? { body: JSON.stringify({ wallet, vaultId: "btc", amount: "20" }) } : {}),
});

describe("agents are read-only", () => {
  it("refuses to prepare a deposit even for a signed-in owner, without consulting anything", async () => {
    for (const method of ["POST", "GET"]) {
      const response = await handlers(compose)[method]!({ request: request(method) });
      expect(response.status).toBe(410);
      expect(response.headers.get("cache-control")).toBe("no-store");
      const body = await response.json();
      expect(body.error).toBe("read_only");
      expect(body).not.toHaveProperty("transaction");
    }
    expect(mocks.verify).not.toHaveBeenCalled();
    expect(mocks.owner).not.toHaveBeenCalled();
    expect(mocks.simulate).not.toHaveBeenCalled();
    expect((await agentReadOnly().json()).error).toBe("read_only");
  });
  it("exposes only GET (and its preflight) on every agent route that still answers with data", () => {
    const dir = "src/routes/api/public/agent";
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts") && f !== "compose.ts")) {
      const source = readFileSync(`${dir}/${file}`, "utf8");
      expect(source, file).not.toMatch(/\b(POST|PUT|PATCH|DELETE)\s*:/);
      expect(source, file).not.toMatch(/deposit-simulation|trade-guard|account-profile/);
    }
  });
  it("publishes no operation, session scheme or deposit schema", async () => {
    expect(Object.keys(agentOpenApi.paths)).toEqual(["/api/public/agent/vaults"]);
    expect(Object.keys(agentOpenApi.paths["/api/public/agent/vaults"])).toEqual(["get"]);
    expect(agentOpenApi.security).toEqual([]);
    expect(agentOpenApi.components).not.toHaveProperty("securitySchemes");
    expect(Object.keys(agentOpenApi.components.schemas)).toEqual(["MarketCatalog", "VaultMarket"]);
    const doc = await (await handlers(manifest)["GET"]!({ request: request("GET") })).json();
    expect(doc.access).toBe("read-only");
    expect(doc).not.toHaveProperty("operations");
    expect(doc).not.toHaveProperty("authentication");
    expect(JSON.stringify(doc)).not.toMatch(/compose|Bearer/);
  });
  it("tells agents in every public document that operations are for people only", () => {
    for (const file of ["public/llms.txt", "public/agents/README.md"]) {
      const text = readFileSync(file, "utf8");
      expect(text, file).toMatch(/solo lectura/i);
      expect(text, file).not.toMatch(/agent\/compose|Bearer|preparar depósitos|Preparación protegida/i);
    }
  });
});
