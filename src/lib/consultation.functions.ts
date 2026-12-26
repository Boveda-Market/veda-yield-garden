import { createServerFn } from "@tanstack/react-start";
import { consultationSchema } from "./consultation";

export const submitConsultation = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => consultationSchema.parse(input))
  .handler(async ({ data }) => {
    const { sendConsultation } = await import("./consultation.server");
    return sendConsultation(data);
  });
