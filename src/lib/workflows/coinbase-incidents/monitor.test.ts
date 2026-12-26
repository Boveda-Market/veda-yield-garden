import { describe, expect, it, vi } from "vitest";
import { incidentMessage, notifyIncident, parseIncidents, type IncidentStore } from "./monitor.server";
const incident = { id: "abc123", name: "Delayed Sends and Receives - Solana Network", status: "investigating" };
function store(): IncidentStore {
  const flags = new Map<string, { initial: boolean; resolved: boolean }>();
  return { claim: async (i, resolved) => {
    const row = flags.get(i.id) ?? { initial: false, resolved: false };
    if (resolved ? !row.initial || row.resolved : row.initial) return false;
    if (resolved) row.resolved = true; else row.initial = true;
    flags.set(i.id, row); return true;
  } };
}
describe("Coinbase channel announcements", () => {
  it("announces an incident only once despite overlapping checks", async () => {
    const s = store(), send = vi.fn().mockResolvedValue(true);
    await Promise.all([notifyIncident(incident, s, send), notifyIncident(incident, s, send)]);
    await notifyIncident({ ...incident, status: "monitoring" }, s, send);
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("announces explicit resolution once after the initial notice", async () => {
    const s = store(), send = vi.fn().mockResolvedValue(true);
    await notifyIncident(incident, s, send);
    await notifyIncident({ ...incident, status: "resolved" }, s, send);
    await notifyIncident({ ...incident, status: "resolved" }, s, send);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1]?.[0]).toContain("Coinbase confirmó la resolución");
  });
  it("does not interpret missing, unknown or monitoring state as resolved", async () => {
    const s = store(), send = vi.fn().mockResolvedValue(true);
    await notifyIncident(incident, s, send);
    await notifyIncident({ ...incident, status: "unknown" }, s, send);
    await notifyIncident({ ...incident, status: "monitoring" }, s, send);
    expect(send).toHaveBeenCalledTimes(1);
    expect(() => parseIncidents({})).toThrow();
  });
  it("does not announce unrelated incidents or unannounced resolutions", async () => {
    const s = store(), send = vi.fn().mockResolvedValue(true);
    await notifyIncident({ ...incident, name: "Delayed Sends - Base Network" }, s, send);
    await notifyIncident({ ...incident, status: "resolved" }, s, send);
    expect(send).not.toHaveBeenCalled();
  });
  it("keeps separate incidents independent", async () => {
    const s = store(), send = vi.fn().mockResolvedValue(true);
    await notifyIncident(incident, s, send);
    await notifyIncident({ ...incident, id: "def456" }, s, send);
    expect(send).toHaveBeenCalledTimes(2);
  });
  it("does not repeat ambiguous Telegram failures", async () => {
    const s = store(), send = vi.fn().mockResolvedValue(false);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(await notifyIncident(incident, s, send)).toBe(false);
      await notifyIncident(incident, s, send);
      expect(send).toHaveBeenCalledTimes(1);
    } finally { log.mockRestore(); }
  });
  it("escapes incident names and never promises an individual payment completed", () => {
    expect(incidentMessage({ ...incident, name: "<script>" }, true)).toContain("&lt;script&gt;");
    expect(incidentMessage(incident, true)).toContain("Si tu operación sigue pendiente");
    expect(parseIncidents({ incidents: [{ ...incident, id: "../fake" }] })).toEqual([]);
  });
});