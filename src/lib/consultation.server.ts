import { getRequest, useSession } from "@tanstack/react-start/server";
import { sendTemplateEmail } from "./email-templates/send-email";
import { consultationCoolingDown } from "./consultation";
import type { ConsultationInput, ConsultationResult } from "./consultation";

/** Fixed owner recipient. No form data or visitor address is logged or used as a send destination. */
export async function sendConsultation(data: ConsultationInput): Promise<ConsultationResult> {
  const request = getRequest();
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return { success: false, reason: "unavailable" };
  const password = process.env["LOVABLE_API_KEY"];
  if (!password) return { success: false, reason: "unavailable" };
  try {
    // Signed per-browser repeat guard, not a distributed anti-bot limit. Managed email also
    // enforces workspace send limits. Clearing cookies cannot change the fixed recipient.
    const session = await useSession<{ lastAttempt?: number }>({
      password, name: "boveda-consultation-v1", maxAge: 3600,
      cookie: { httpOnly: true, secure: true, sameSite: "none", partitioned: true, path: "/" },
    });
    if (consultationCoolingDown(session.data.lastAttempt, Date.now())) return { success: false, reason: "wait" };
    await session.update({ lastAttempt: Date.now() });
    const result = await sendTemplateEmail("consultation-request", "solutions@bovedamarket.app", {
      templateData: { name: data.name, email: data.email, company: data.company, message: data.message, siteUrl: data.siteUrl, goal: data.goal },
      replyTo: data.email,
      idempotencyKey: `consultation-request-${data.submissionId}`,
    });
    return result.sent ? { success: true } : { success: false, reason: "unavailable" };
  } catch {
    // A domain/send failure must never show a success receipt or expose provider details.
    return { success: false, reason: "unavailable" };
  }
}
