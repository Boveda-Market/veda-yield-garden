import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
import { startPaperAutoWatch, watchPaperAuto } from "./watch.server";
import { paperAutoV4 } from "./v4";

const result = z.object({ accounts: z.number(), blocks: z.number() });

export const paperAuto = createWorkflow({
  id: "paper-auto", version: "v5",
  description: "Abre y vigila las pruebas sin dinero automáticas de Doble o Nada con la app cerrada, para reunir datos de la estrategia.",
  output: result,
}).previousVersions([paperAutoV4]).handler(async (ctx) => {
  const first = await ctx.step("watch-1", () => startPaperAutoWatch(), {
    timeout: 90000,
    retry: { maxAttempts: 4, backoff: "fixed", baseMs: 10000 },
    meta: { title: "Vigilar BTC, ETH y SOL", description: `Vigila durante cerca de un minuto las rondas reales de BTC, ETH y SOL de 15 minutos, leyendo los porcentajes cada 10 segundos.
- Solo actúa para la cuenta de prueba que encendió «Automático» en Prueba sin dinero.
- Abre una prueba ficticia de $5, una sola por ronda de cada moneda, en el lado que va perdiendo cuando está entre 28% y 35% y quedan entre 4 y 12 minutos de ronda.
- Solo entra si el presupuesto simulado compartido alcanza para la jugada y su comisión estimada.
- Cierra la prueba al tocar +40% o −35%, con el valor observado, y la guarda para análisis.
- Si el presupuesto simulado se agota, pausa las entradas y envía un único aviso por Telegram.
- Nunca firma, cotiza ni mueve dinero real.
- Si nadie tiene el modo automático encendido ni pruebas abiertas, termina de inmediato.
- Si falla, lo intenta de nuevo hasta 3 veces más, con 10 segundos de espera.` },
  });
  for (const block of first.blocks) await ctx.step(`watch-${block.id}`, () => watchPaperAuto(first.until), {
    timeout: 90000,
    retry: { maxAttempts: 4, backoff: "fixed", baseMs: 10000 },
    meta: { title: "Seguir vigilando", description: `Repite la misma vigilancia de las rondas de BTC, ETH y SOL durante el minuto siguiente, con las mismas reglas y sin dinero real.
- Se repite hasta cubrir unos 14 minutos desde el arranque; el siguiente arranque continúa el seguimiento.
- Solo ocurre si hay una cuenta con el modo automático encendido o con pruebas abiertas.
- Si falla, lo intenta de nuevo hasta 3 veces más, con 10 segundos de espera.`, group: { id: "watch-blocks", label: "Seguir vigilando" } },
  });
  return { accounts: first.accounts, blocks: first.blocks.length + 1 };
});
