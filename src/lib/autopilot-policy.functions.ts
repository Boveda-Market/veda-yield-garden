import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getAutopilotPolicy = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ token: z.string().min(1).max(4096) }).strict().parse(input))
  .handler(async ({ data }) => {
  try {
    const { payoutAdmin } = await import("./affiliate.functions");
    await payoutAdmin(data.token);
    const { autopilotGlobalOn, autopilotFallingReinvestOn } = await import("./autopilot-policy.server");
    const [enabled, reinvestFalling] = await Promise.all([autopilotGlobalOn(), autopilotFallingReinvestOn()]);
    return { enabled, reinvestFalling };
  } catch { return null; }
});

export const setAutopilotPolicy = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ token: z.string().min(1).max(4096), enabled: z.boolean() }).strict().parse(input))
  .handler(async ({ data }) => {
    try {
      const { payoutAdmin } = await import("./affiliate.functions");
      await payoutAdmin(data.token);
      const { setAutopilotGlobalOn } = await import("./autopilot-policy.server");
      await setAutopilotGlobalOn(data.enabled);
      return { success: true as const };
    } catch { return { success: false as const, error: "Solo la wallet de tesorería verificada puede cambiar este ajuste." }; }
  });

export const setAutopilotFallingReinvestPolicy = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ token: z.string().min(1).max(4096), enabled: z.boolean() }).strict().parse(input))
  .handler(async ({ data }) => {
    try {
      const { payoutAdmin } = await import("./affiliate.functions");
      await payoutAdmin(data.token);
      const { setAutopilotFallingReinvestOn } = await import("./autopilot-policy.server");
      await setAutopilotFallingReinvestOn(data.enabled);
      return { success: true as const };
    } catch { return { success: false as const, error: "Solo la wallet de tesorería verificada puede cambiar este ajuste." }; }
  });
