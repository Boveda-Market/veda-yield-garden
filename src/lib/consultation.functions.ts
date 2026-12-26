import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { consultationSchema, type ConsultationRequest } from "./consultation";

type Fail = { success: false; error: string };
const DENIED = "Solo el operador verificado puede ver las solicitudes.";

export const submitConsultation = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => consultationSchema.parse(input))
  .handler(async ({ data }) => {
    const { sendConsultation } = await import("./consultation.server");
    return sendConsultation(data);
  });

/** Operator-only: stored consulting requests, newest first. */
export const listConsultations = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ token: z.string().min(1).max(4096) }).strict().parse(input))
  .handler(async ({ data }): Promise<{ success: true; items: ConsultationRequest[] } | Fail> => {
    try {
      const { db } = await (await import("./affiliate.functions")).payoutAdmin(data.token);
      const { data: rows, error } = await db.from("consultation_requests").select("id, name, email, company, site_url, goal, message, status, created_at").order("created_at", { ascending: false }).limit(200);
      if (error) return { success: false, error: "No se pudieron cargar las solicitudes." };
      return { success: true, items: (rows ?? []).map((r) => ({ id: r.id, name: r.name, email: r.email, company: r.company, siteUrl: r.site_url, goal: r.goal, message: r.message, status: r.status === "reviewed" ? "reviewed" : "unread", createdAt: r.created_at })) };
    } catch { return { success: false, error: DENIED }; }
  });

/** Operator-only: mark a request as new or reviewed. */
export const setConsultationStatus = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ token: z.string().min(1).max(4096), id: z.string().uuid(), status: z.enum(["unread", "reviewed"]) }).strict().parse(input))
  .handler(async ({ data }): Promise<{ success: true } | Fail> => {
    try {
      const { db } = await (await import("./affiliate.functions")).payoutAdmin(data.token);
      const { error } = await db.from("consultation_requests").update({ status: data.status }).eq("id", data.id);
      return error ? { success: false, error: "No se pudo actualizar." } : { success: true };
    } catch { return { success: false, error: "No se pudo actualizar." }; }
  });
