import { getRequest, useSession } from "@tanstack/react-start/server";
import { sendTemplateEmail } from "./email-templates/send-email";
import { consultationCoolingDown, GOAL_LABEL } from "./consultation";
import type { ConsultationInput, ConsultationResult } from "./consultation";
import { tgCard, tgEsc } from "./telegram-format";

/** Private operator alert for a stored request; visitor text is escaped and an oversized card falls back to a short one. */
export function consultationAlert(data: Pick<ConsultationInput, "name" | "email" | "company" | "siteUrl" | "goal" | "message">) {
  const rows = [`👤 <b>${tgEsc(data.name)}</b>`, `✉️ ${tgEsc(data.email)}`, data.company && `🏢 ${tgEsc(data.company)}`, data.siteUrl && `🌐 ${tgEsc(data.siteUrl)}`, data.goal && `🎯 ${GOAL_LABEL[data.goal] ?? "Otro"}`];
  const full = tgCard("📩", "NUEVA SOLICITUD DE CONSULTORÍA", [...rows, "", `<i>${tgEsc(data.message)}</i>`]);
  return full.length <= 3800 ? full : tgCard("📩", "NUEVA SOLICITUD DE CONSULTORÍA", [...rows.slice(0, 2), "", "Mensaje largo: léelo completo en el panel."]);
}

/**
 * The stored row is the receipt: success means the request is saved for the operator panel.
 * The Telegram alert and the owner email are best-effort and never decide the answer.
 * No form data or visitor address is logged or used as a send destination.
 */
export async function sendConsultation(data: ConsultationInput): Promise<ConsultationResult> {
  const request = getRequest();
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return { success: false, reason: "unavailable" };
  const password = process.env["LOVABLE_API_KEY"];
  if (!password) return { success: false, reason: "unavailable" };
  try {
    // Signed per-browser repeat guard, not a distributed anti-bot limit.
    const session = await useSession<{ lastAttempt?: number }>({
      password, name: "boveda-consultation-v1", maxAge: 3600,
      cookie: { httpOnly: true, secure: true, sameSite: "none", partitioned: true, path: "/" },
    });
    if (consultationCoolingDown(session.data.lastAttempt, Date.now())) return { success: false, reason: "wait" };
    await session.update({ lastAttempt: Date.now() });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("consultation_requests").upsert(
      { id: data.submissionId, name: data.name, email: data.email, company: data.company, site_url: data.siteUrl, goal: data.goal, message: data.message },
      { onConflict: "id", ignoreDuplicates: true });
    if (error) return { success: false, reason: "unavailable" };
  } catch {
    return { success: false, reason: "unavailable" };
  }
  await Promise.allSettled([
    (async () => {
      const chat = process.env["TELEGRAM_ALERT_CHAT_ID"];
      if (!chat) return;
      const { sendTelegram } = await import("./telegram.server");
      await sendTelegram(chat, consultationAlert(data), { text: "📋 Ver solicitudes", url: "https://bovedamarket.app/admin" });
    })(),
    sendTemplateEmail("consultation-request", "solutions@bovedamarket.app", {
      templateData: { name: data.name, email: data.email, company: data.company, message: data.message, siteUrl: data.siteUrl, goal: data.goal },
      replyTo: data.email,
      idempotencyKey: `consultation-request-${data.submissionId}`,
    }),
  ]);
  return { success: true };
}
