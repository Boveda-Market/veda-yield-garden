import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { paperSaveInput } from "./predict-paper-save";

export const savePaperPlay = createServerFn({ method: "POST" }).middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => paperSaveInput.parse(d))
  .handler(async ({ data, context }) => {
    const { saveOwnPaperPlay } = await import("./predict-paper.server");
    return saveOwnPaperPlay(context.privyUserId, data);
  });
