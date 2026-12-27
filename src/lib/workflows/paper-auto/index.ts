import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
import { startPaperAutoWatch, watchPaperAuto } from "./watch.server";
import { paperAutoV9 } from "./v9";

const result = z.object({ accounts: z.number(), blocks: z.number() });

export const paperAuto = createWorkflow({
  id: "paper-auto", version: "v10",
  description: "Abre y vigila las pruebas sin dinero automáticas de Doble o Nada con la app cerrada, para reunir datos de la estrategia.",
  output: result,
}).previousVersions([paperAutoV9]).handler(async (ctx) => {
  const first = await ctx.step("watch-1", () => startPaperAutoWatch(), {
    timeout: 90000,
    retry: { maxAttempts: 4, backoff: "fixed", baseMs: 10000 },
    meta: { title: "Vigilar Bitcoin", description: `Vigila durante cerca de un minuto las rondas reales de Bitcoin de 5 y 15 minutos y de 4 horas, leyendo los porcentajes cada 10 segundos.
- Solo actúa para la cuenta de prueba que encendió «Automático» en Prueba sin dinero.
- Abre una prueba ficticia de $5, en el lado que va perdiendo; una por ronda de 5 minutos y hasta tres por ronda de 15 minutos o 4 horas.
- Rondas de 5 minutos: entra entre 25% y 26.9% cuando quedan entre 2 y 4 minutos, con meta fija de +50%.
- Rondas de 15 minutos: entra entre 28% y 35% cuando quedan entre 4 y 12 minutos, sin meta fija.
- Rondas de 4 horas: prueba provisional entre 28% y 35% con 1 h 4 min a 3 h 12 min restantes; sin meta fija.
- En 15 minutos y 4 horas, reentra solo tras cierre con ganancia neta protegida, al lado opuesto y después de 60 segundos; tras pérdida no reentra.
- Solo entra si el presupuesto simulado compartido alcanza para la jugada y su comisión estimada.
- En 15 minutos y 4 horas, al alcanzar +20% fija el piso en +10%; desde +40%, protege el 80% de la mayor ganancia y deja correr la ganadora sin meta fija.
- En nuevas pruebas de 15 minutos, activa el límite −35% solo cuando faltan 4 minutos; conserva la pausa de los últimos 2 minutos. Antes, solo actúa el piso de ganancia.
- En 5 minutos mantiene el límite −35% y la pausa de los últimos 30 segundos; en 4 horas conserva su límite y pausa anteriores. Las pruebas ya abiertas conservan sus reglas; cierra con el valor observado y guarda la prueba para análisis.
- Si el presupuesto simulado se agota, pausa las entradas y envía un único aviso por Telegram.
- En 4 horas, pausa cierres anticipados durante los últimos 2 minutos y mantiene el seguimiento entre arranques.
- Nunca firma, cotiza ni mueve dinero real.
- Si nadie tiene el modo automático encendido ni pruebas abiertas, termina de inmediato.
- Si falla, lo intenta de nuevo hasta 3 veces más, con 10 segundos de espera.` },
  });
  for (const block of first.blocks) await ctx.step(`watch-${block.id}`, () => watchPaperAuto(first.until), {
    timeout: 90000,
    retry: { maxAttempts: 4, backoff: "fixed", baseMs: 10000 },
    meta: { title: "Seguir vigilando", description: `Repite la misma vigilancia de las rondas de Bitcoin de 5 y 15 minutos y de 4 horas durante el minuto siguiente, con las mismas reglas y sin dinero real.
- Se repite hasta cubrir unos 14 minutos desde el arranque; el siguiente arranque continúa el seguimiento.
- Solo ocurre si hay una cuenta con el modo automático encendido o con pruebas abiertas.
- Si falla, lo intenta de nuevo hasta 3 veces más, con 10 segundos de espera.`, group: { id: "watch-blocks", label: "Seguir vigilando" } },
  });
  return { accounts: first.accounts, blocks: first.blocks.length + 1 };
});
