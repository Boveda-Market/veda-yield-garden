import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
import { watchPaperAuto } from "./watch.server";
import { paperAutoV3 } from "./v3";

const result = z.object({ accounts: z.number(), opened: z.number(), closed: z.number() });

export const paperAuto = createWorkflow({
  id: "paper-auto", version: "v4",
  description: "Abre y vigila las pruebas sin dinero automáticas de Doble o Nada con la app cerrada, para reunir datos de la estrategia.",
  output: result,
}).previousVersions([paperAutoV3]).handler(async (ctx) => {
  const first = await ctx.step("watch-1", () => watchPaperAuto(), {
    retry: { maxAttempts: 1 },
    meta: { title: "Vigilar BTC, ETH y SOL", description: `Vigila durante cerca de un minuto las rondas reales de BTC, ETH y SOL de 15 minutos, leyendo los porcentajes cada 10 segundos.
- Solo actúa para la cuenta de prueba que encendió «Automático» en Prueba sin dinero.
- Abre una prueba ficticia de $5, una sola por ronda de cada moneda, en el lado que va perdiendo cuando está entre 28% y 35% y quedan entre 4 y 12 minutos de ronda.
- Solo entra si el presupuesto simulado compartido alcanza para la jugada y su comisión estimada.
- Cierra la prueba al tocar +40% o −35%, con el valor observado, y la guarda para análisis.
- Si el presupuesto simulado se agota, pausa las entradas y envía un único aviso por Telegram.
- Nunca firma, cotiza ni mueve dinero real.
- Si nadie tiene el modo automático encendido, termina de inmediato.` },
  });
  let opened = first.opened, closed = first.closed;
  if (first.accounts > 0) {
    const second = await ctx.step("watch-2", () => watchPaperAuto(), {
      retry: { maxAttempts: 1 },
      meta: { title: "Seguir vigilando (minuto 2)", description: "Repite la misma vigilancia de las rondas de BTC, ETH y SOL durante el segundo minuto, con las mismas reglas y sin dinero real.", branches: [{ id: "auto-on", description: "Hay una cuenta con el modo automático encendido o con pruebas abiertas" }] },
    });
    const third = await ctx.step("watch-3", () => watchPaperAuto(), {
      retry: { maxAttempts: 1 },
      meta: { title: "Seguir vigilando (minuto 3)", description: "Repite la misma vigilancia de las rondas de BTC, ETH y SOL durante el tercer minuto, con las mismas reglas y sin dinero real.", branches: [{ id: "auto-on", description: "Hay una cuenta con el modo automático encendido o con pruebas abiertas" }] },
    });
    const fourth = await ctx.step("watch-4", () => watchPaperAuto(), {
      retry: { maxAttempts: 1 },
      meta: { title: "Seguir vigilando (minuto 4)", description: "Repite la misma vigilancia de las rondas de BTC, ETH y SOL durante el cuarto minuto, con las mismas reglas y sin dinero real; la siguiente ejecución continúa el seguimiento.", branches: [{ id: "auto-on", description: "Hay una cuenta con el modo automático encendido o con pruebas abiertas" }] },
    });
    opened += second.opened + third.opened + fourth.opened;
    closed += second.closed + third.closed + fourth.closed;
  }
  return { accounts: first.accounts, opened, closed };
});
