import { z } from "zod";

/** Quick goals offered on the web-consulting form; "" means not chosen. */
export const CONSULTATION_GOALS = ["clients", "redesign", "new-site", "search", "other"] as const;
export type ConsultationGoal = (typeof CONSULTATION_GOALS)[number];
/** Plain web address, scheme optional. Shown as text in the owner email, never as a link. */
const SITE_URL = /^(https?:\/\/)?([\p{L}\p{N}-]+\.)+\p{L}{2,}(:\d{1,5})?(\/\S*)?$/u;

export const consultationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).refine((s) => !/[\r\n]/.test(s)),
  company: z.string().trim().max(120),
  message: z.string().trim().min(10).max(2000),
  siteUrl: z.string().trim().max(200).refine((s) => s === "" || SITE_URL.test(s)).default(""),
  goal: z.enum(["", ...CONSULTATION_GOALS]).default(""),
  consent: z.literal(true),
  website: z.string().max(200).refine((s) => s === ""),
  submissionId: z.string().uuid(),
}).strict();
export type ConsultationInput = z.infer<typeof consultationSchema>;
export type ConsultationResult = { success: true } | { success: false; reason: "unavailable" | "wait" };
export const CONSULTATION_COOLDOWN_MS = 60_000;
export function consultationCoolingDown(lastAttempt: number | undefined, now: number) {
  return lastAttempt !== undefined && now - lastAttempt < CONSULTATION_COOLDOWN_MS;
}
