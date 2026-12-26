import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
import { listCoinbaseChecks, checkCoinbaseIncident } from "./monitor.server";

export const coinbaseIncidents = createWorkflow({
  id: "coinbase-incidents", version: "v1",
  description: "Avisa en @bovedamarket una vez por demora oficial de Coinbase y otra cuando se resuelve.",
  input: z.object({}), output: z.object({ checked: z.number() }),
}).handler(async (ctx) => {
  const incidents = await ctx.step("read-incidents", () => listCoinbaseChecks(), {
    retry: { maxAttempts: 2 },
    meta: { title: "Revisar estado de Coinbase", description: `Consulta los incidentes oficiales de Coinbase.
- Solo incluye demoras de envíos en Solana o compras generales relevantes.
- También revisa incidentes previamente anunciados que aún no están resueltos.
- Una consulta fallida nunca significa que se resolvió un incidente.
- Revisa hasta 50 incidentes por ejecución.` },
  });
  for (const incident of incidents) {
    await ctx.step(`check-${incident.id}`, () => checkCoinbaseIncident(incident), {
      retry: { maxAttempts: 1 },
      meta: { title: "Avisar cambio de estado", description: `Revisa un incidente y avisa en el canal @bovedamarket.
- Intenta enviar un solo aviso inicial y un solo aviso de resolución por incidente, incluso con ejecuciones simultáneas.
- Solo anuncia la resolución cuando Coinbase la confirma explícitamente.
- Incluye el enlace oficial; nunca envía datos de cuentas ni pagos.
- No repite un envío de resultado incierto, para evitar duplicados.`, group: { id: "coinbase-checks", label: "Incidentes de Coinbase" } },
    });
  }
  return { checked: incidents.length };
});