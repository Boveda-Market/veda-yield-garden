// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("monitor progress access", () => {
  it("grants only the service access and locks out visitors and normal accounts", () => {
    const sql = readFileSync("drizzle/migrations/0038_monitor_job_progress.sql", "utf8");
    const grantRoles = [...sql.matchAll(/GRANT\s+ALL\s+ON\s+public\.monitor_job_progress\s+TO\s+([^;]+);/gi)].flatMap(match => (match[1] ?? "").split(",").map(role => role.trim()));
    const deniedRoles = [...sql.matchAll(/REVOKE\s+ALL\s+ON\s+public\.monitor_job_progress\s+FROM\s+([^;]+);/gi)].flatMap(match => (match[1] ?? "").split(",").map(role => role.trim()));
    expect(grantRoles).toEqual(["service_role"]);
    expect(deniedRoles.sort()).toEqual(["anon", "authenticated"]);
    expect(/ALTER\s+TABLE\s+public\.monitor_job_progress\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY/i.test(sql)).toBe(true);
    expect(/CREATE\s+POLICY/i.test(sql)).toBe(false);
  });
});