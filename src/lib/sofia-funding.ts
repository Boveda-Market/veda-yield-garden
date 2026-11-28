import { INCOMING_SOURCES, SOURCE_STEPS, type IncomingSource } from "./incoming-deposit";
import { WITHDRAWAL_DESTINATIONS } from "./withdrawal-destinations";
export function fundingSource(messages: readonly string[]): IncomingSource | null {
  const text = messages.join(" ").toLowerCase();
  return INCOMING_SOURCES.find((id) => text.includes(id)) ?? null;
}
/** Official-web fallback only after a prior diagnostic exchange and an unresolved external-app issue. */
export function needsOfficialFundingSource(messages: readonly { role: string; text: string }[]): IncomingSource | null {
  const users = messages.filter((m) => m.role === "user");
  const latest = users.at(-1)?.text ?? "";
  if (users.length < 3 || messages.filter((m) => m.role === "assistant").length < 2 || !/no (aparece|encuentro|funciona|sale)|sigue|still|cannot find|doesn.t appear|changed|cambi[oó]|web|official|oficial/i.test(latest)) return null;
  return fundingSource(users.map((m) => m.text));
}
export const SOFIA_FUNDING_GUIDE = `DEPÓSITOS Y RETIROS: AGOTA OPCIONES ANTES DE LA WEB.
1. Pregunta si trae dólares a Bóveda o los retira, desde qué app, qué pantalla ve y el mensaje exacto. Comprueba saldo, cantidad, sesión y avisos de reserva. No pidas credenciales ni documentos.
2. Usa primero las guías internas: Billetera → Depositar dólares → Transferir desde otra app, o Billetera → Recibir. Elige la tarjeta del servicio. Si ya hay una recepción pendiente, se reabre la misma; nunca crear otra para repetir un envío pendiente.
3. Venmo/PayPal entrantes: envían PYUSD al proveedor usando la dirección temporal de Bóveda; el proveedor convierte a dólares disponibles en la billetera personal. Solo la moneda y red exactas de la guía. No envíes PYUSD a la dirección personal esperando conversión automática. Se muestra cantidad exacta, dólares esperados y plazo; el origen puede descontar costes del envío: comprobar lo que RECIBE el proveedor. Una dirección vencida no se reutiliza. El importe final no es necesariamente 1:1. No se necesita reserva en Bóveda para recibir; abrir una bóveda después mantiene su activación y reserva normales y requiere confirmar una cotización nueva.
4. Otros orígenes: transferencia directa de dólares compatibles; la app de origen debe permitir la moneda y red de la guía. La disponibilidad depende de cuenta, país y suspensiones. No confundir Enviar con Recibir: al traer fondos, en el origen se elige ENVIAR, y en Bóveda se copia la dirección de depósito.
5. Si falta una opción en la app externa: verificar moneda elegida, si permiten envíos externos y si su verificación está pendiente. Pregunta qué opciones aparecen; no asegurar rutas idénticas para todas las versiones. Luego revisa tiempos, comprobante y estado; no prometas llegada instantánea. Proveedor enviado no significa acreditado: Bóveda comprueba llegada antes de mostrar disponibles. Una devolución PYUSD no significa dólares convertidos.
6. Solo tras agotar esas alternativas consulta el extracto oficial proporcionado por el sistema si existe; identifica la fuente y sus límites. Si no existe, di que no has consultado la web y ofrece la guía y fuente oficial. Nunca aparentes haber entrado a su cuenta o consultado su operación.
7. Fallos reales de Bóveda: escala al equipo con el marcador establecido. Restricciones o revisiones del origen: explica cómo consultar su soporte oficial, sin prometer que Bóveda pueda cambiarlas.
RUTAS VERIFICADAS DE ENVÍO (adapta los términos al idioma; detalles de moneda/red se leen en la guía):
${INCOMING_SOURCES.map((id) => `${id}: ${SOURCE_STEPS[id].es}`).join("\n")}
Fuentes oficiales: ${WITHDRAWAL_DESTINATIONS.map((d) => `${d.name}: ${d.source}`).join("\n")}`;
