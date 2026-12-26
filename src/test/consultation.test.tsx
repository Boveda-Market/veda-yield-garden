import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@react-email/render";
import { consultationSchema, consultationCoolingDown } from "@/lib/consultation";
import { template } from "@/lib/email-templates/consultation-request";
import { globalHomeHead } from "@/lib/global-home-head";
const mocks = vi.hoisted(() => ({ request: vi.fn(), session: vi.fn(), send: vi.fn(), update: vi.fn() }));
vi.mock("@tanstack/react-start/server", () => ({ getRequest: mocks.request, useSession: mocks.session }));
vi.mock("@/lib/email-templates/send-email", () => ({ sendTemplateEmail: mocks.send }));
import { sendConsultation } from "@/lib/consultation.server";
const valid = { name: "Nombre de prueba", email: "test@example.com", company: "Proyecto", message: "Evaluar pagos digitales en mi negocio.", siteUrl: "", goal: "" as const, consent: true as const, website: "" as const, submissionId: "6ef5aaf0-72f7-48ea-b558-7d691ab80102" };
beforeEach(() => {
  vi.stubEnv("LOVABLE_API_KEY", "a-test-key-at-least-thirty-two-characters-long");
  mocks.request.mockReturnValue(new Request("https://bovedamarket.app/test", { headers: { origin: "https://bovedamarket.app" } }));
  mocks.session.mockResolvedValue({ data: {}, update: mocks.update });
  mocks.send.mockResolvedValue({ sent: true });
});
afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs(); });
describe("solicitudes de consultoría", () => {
  it("requires consent", () => expect(consultationSchema.safeParse({ ...valid, consent: false }).success).toBe(false));
  it("rejects invalid contact emails", () => expect(consultationSchema.safeParse({ ...valid, email: "no-email" }).success).toBe(false));
  it("rejects email header injection", () => expect(consultationSchema.safeParse({ ...valid, email: "test@example.com\r\nBcc: other@example.com" }).success).toBe(false));
  it("rejects short messages", () => expect(consultationSchema.safeParse({ ...valid, message: "hola" }).success).toBe(false));
  it("bounds message length", () => expect(consultationSchema.safeParse({ ...valid, message: "x".repeat(2001) }).success).toBe(false));
  it("rejects honeypot submissions", () => expect(consultationSchema.safeParse({ ...valid, website: "spam" }).success).toBe(false));
  it("does not accept a browser-selected recipient", () => expect(consultationSchema.safeParse({ ...valid, to: "other@example.com" }).success).toBe(false));
  it("sends to the fixed owner with reply-to and per-request deduplication", async () => {
    expect(await sendConsultation(consultationSchema.parse(valid))).toEqual({ success: true });
    expect(mocks.send).toHaveBeenCalledWith("consultation-request", "solutions@bovedamarket.app", { templateData: { name: valid.name, email: valid.email, company: valid.company, message: valid.message, siteUrl: "", goal: "" }, replyTo: valid.email, idempotencyKey: `consultation-request-${valid.submissionId}` });
    expect(template.to).toBe("solutions@bovedamarket.app");
  });
  it.each(["tunegocio.com", "https://www.tunegocio.com/servicios", "panadería-ñ.com.pr", ""])("accepts the website address %j", (siteUrl) => expect(consultationSchema.safeParse({ ...valid, siteUrl }).success).toBe(true));
  it.each(["javascript:alert(1)", "mi pagina", "tunegocio", "tunegocio.com\nBcc: x@example.com", `${"a".repeat(200)}.com`])("rejects the website address %j", (siteUrl) => expect(consultationSchema.safeParse({ ...valid, siteUrl }).success).toBe(false));
  it("accepts only the listed goals", () => {
    expect(consultationSchema.safeParse({ ...valid, goal: "redesign" }).success).toBe(true);
    expect(consultationSchema.safeParse({ ...valid, goal: "anything" }).success).toBe(false);
  });
  it("includes the website and goal in the owner email", async () => {
    const data = consultationSchema.parse({ ...valid, siteUrl: " tunegocio.com ", goal: "search" });
    await sendConsultation(data);
    expect(mocks.send.mock.calls[0]?.[2]).toMatchObject({ templateData: { siteUrl: "tunegocio.com", goal: "search" } });
    const Component = template.component;
    const html = await render(<Component siteUrl={data.siteUrl} goal={data.goal} />);
    expect(html).toContain("tunegocio.com"); expect(html).toContain("Aparecer en Google");
  });
  it("blocks repeat submissions for one minute", async () => {
    mocks.session.mockResolvedValue({ data: { lastAttempt: Date.now() }, update: mocks.update });
    expect(await sendConsultation(valid)).toEqual({ success: false, reason: "wait" }); expect(mocks.send).not.toHaveBeenCalled();
    expect(consultationCoolingDown(1000, 60999)).toBe(true); expect(consultationCoolingDown(1000, 61000)).toBe(false);
  });
  it("does not report success on suppression", async () => {
    mocks.send.mockResolvedValue({ sent: false, reason: "recipient_suppressed" }); expect(await sendConsultation(valid)).toEqual({ success: false, reason: "unavailable" });
  });
  it("does not report success on domain failures", async () => {
    mocks.send.mockRejectedValue(new Error("domain_not_verified")); expect(await sendConsultation(valid)).toEqual({ success: false, reason: "unavailable" });
  });
  it("rejects cross-origin requests", async () => {
    mocks.request.mockReturnValue(new Request("https://bovedamarket.app/test", { headers: { origin: "https://other.example" } }));
    expect(await sendConsultation(valid)).toEqual({ success: false, reason: "unavailable" }); expect(mocks.send).not.toHaveBeenCalled();
  });
  it("escapes visitor content in the email", async () => {
    const Component = template.component;
    const html = await render(<Component message={'<script>alert("x")</script>'} />);
    expect(html).not.toContain("<script>"); expect(html).toContain("&lt;script&gt;");
  });
  it.each(["es", "en"] as const)("sets institutional metadata and language links in %s", (lang) => {
    const head = globalHomeHead(lang); expect(head.meta.some((m) => "title" in m && m.title?.includes("Web3"))).toBe(true);
    expect(head.links).toContainEqual({ rel: "canonical", href: `https://bovedamarket.app${lang === "en" ? "/en" : "/"}` });
    expect(head.links.some((l) => l.hrefLang === "es")).toBe(true); expect(head.links.some((l) => l.hrefLang === "en")).toBe(true);
  });
});
