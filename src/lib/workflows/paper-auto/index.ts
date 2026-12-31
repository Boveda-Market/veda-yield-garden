import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
import { startPaperAutoWatch, watchPaperAuto } from "./watch.server";
import { paperAutoV21 } from "./v21";

const result = z.object({ accounts: z.number(), blocks: z.number() });

export const paperAuto = createWorkflow({
  id: "paper-auto", version: "v22",
  description: "Abre y vigila las pruebas sin dinero automáticas de Doble o Nada con la app cerrada, para reunir datos de la estrategia.",
  output: result,
}).previousVersions([paperAutoV21]).handler(async (ctx) => {
  const first = await ctx.step("watch-1", () => startPaperAutoWatch(), {
    timeout: 90000,
    retry: { maxAttempts: 4, backoff: "fixed", baseMs: 10000 },
    meta: { title: "Vigilar Bitcoin", description: `Vigila durante cerca de un minuto las rondas reales de Bitcoin de 5 y 15 minutos y de 4 horas, leyendo los porcentajes cada 5 segundos.
- Solo actúa para la cuenta de prueba que encendió «Automático» en Prueba sin dinero.
- Abre una prueba ficticia de $5, en el lado que va perdiendo; una por ronda de 5 minutos y una inicial más una reentrada opuesta por ronda de 15 minutos.
- Rondas de 5 minutos: entra entre 45% y 49% cuando quedan entre 1 y 2 minutos; una prueba de $5 por ronda, sin venta anticipada ni reentrada. Al cierre, estima el resultado con la última lectura: 50% o más paga $1 por contrato; si no, $0.
- Rondas de 15 minutos: entra entre 33% y 36% cuando quedan entre 4 y 10 minutos. Desde +60% de ganancia activa un piso que retiene el 80% de la mayor ganancia observada; sin meta fija ni límite de pérdida. Cierra al cruzar el piso con el valor observado, nunca garantizado; no vende en el último minuto. Tras un cierre por piso móvil de una nueva prueba, permite una única reentrada de $5 al lado opuesto desde 60%, esperando 60 segundos, fuera del último minuto y solo con margen máximo positivo después de la comisión. La reentrada usa su propio perfil y se deja hasta el cierre estimado sin ventas; no extiende pruebas anteriores.
- Al terminar una ronda de 15 minutos, estima el resultado con la última lectura: si el lado iba por encima de 50% cuenta $1 por contrato; si no, $0.
- Rondas de 4 horas: en pausa, no abre pruebas nuevas; las que ya estaban abiertas terminan con sus reglas.
- Antes de toda entrada nueva exige al menos un cruce observado del 50% en su propia ronda y evita abrir el mismo lado si ya hay una prueba BTC abierta de la otra duración (5/15 min). Aplica también a la reentrada. No hay pausa por rachas de pérdidas.
- Solo entra si el presupuesto simulado compartido alcanza para la jugada y su comisión estimada.
- Las pruebas ya abiertas conservan sus reglas; cierra con el valor observado y guarda la prueba para análisis.
- Si el presupuesto simulado se agota, pausa las entradas y envía un único aviso por Telegram.
- En 4 horas, pausa cierres anticipados durante los últimos 2 minutos y mantiene el seguimiento entre arranques.
- Mientras el modo automático esté encendido, guarda en silencio el recorrido de los porcentajes de Sube y Baja de cada ronda de Bitcoin de 5 y 15 minutos y de 4 horas, sin abrir jugadas, para analizar su comportamiento; sigue guardando aunque el presupuesto simulado se agote.
- Añade una referencia de precio BTC-USD de Coinbase por bloque de vigilancia usando solo minutos terminados; guarda cambios de 5 y 15 minutos, amplitud y dirección provisional lateral/subida/bajada. Estas etiquetas no cambian ninguna jugada ni el presupuesto. Si falta la referencia, continúa sin inventarla.
- Al final de cada bloque añade flujo BTC-USD de Coinbase: compras y ventas agresivas de 60 segundos y desbalance de los primeros 20 niveles del libro. No son métricas de Polymarket ni de future.news y no cambian entradas. Si la ventana está incompleta, omite sus porcentajes y flujo; si falla la fuente, continúa con las pruebas.
- Añade también el volumen de 24 horas de BTC-USD en Coinbase y su cambio frente a las 24 horas anteriores, guardado una sola vez por ronda. Frena solo nuevas entradas principales de 15 minutos cuando el cambio llega a +75% o más, y reanuda al bajar a +60% o menos. Entre ambos valores, o si falta el dato, conserva el estado. No afecta 5 minutos, la reentrada opuesta, jugadas abiertas ni presupuesto.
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
- Añade las lecturas nuevas al registro de comportamiento de cada ronda.
- Si falla, lo intenta de nuevo hasta 3 veces más, con 10 segundos de espera.`, group: { id: "watch-blocks", label: "Seguir vigilando" } },
  });
  return { accounts: first.accounts, blocks: first.blocks.length + 1 };
});
