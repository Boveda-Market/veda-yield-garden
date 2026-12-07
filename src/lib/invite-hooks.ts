import { tieredFee } from "./fees";
import { AFFILIATE_SHARE_BPS, affiliateCommission } from "./affiliate";

export type InviteHook = "yield" | "gta6" | "duel" | "btc";
/** Share messages per hook; gta6 links land on /gta6, btc links on Mi Portafolio (/portfolio) where Sofía welcomes visitors. */
export const HOOK_TEXT: Record<InviteHook, string> = {
  yield: "Mira la app de la que te hablé para poner a trabajar tus dólares desde el cel. Te recibe Sofía y puedes empezar con $20 para ver cómo es:",
  gta6: "Mira esta bóveda de GTA6, está pagando un rendimiento brutal en dólares. Échale un ojo:",
  btc: "Mira cómo empezar tu propia reserva estratégica de Bitcoin desde $20 en el celular. Te recibe Sofía y tus dólares generan intereses mientras ahorras:",
  duel: "Chequea Doble o Nada: rondas de 5 minutos, ¿sube o baja? Pruébalo aquí:",
};
export function hookLink(link: string, hook: InviteHook) {
  const path = hook === "gta6" ? "/gta6" : hook === "btc" ? "/portfolio" : null;
  return path && link ? link.replace(/\/(\?|$)/, `${path}$1`) : link;
}
/** What the inviter earns (micro-USDC) when a guest exits a vault with `usd` dollars: tiered exit fee × affiliate share. */
export function exampleEarning(usd: number) { return affiliateCommission(tieredFee(BigInt(Math.round(usd * 1e6)), "exit"), AFFILIATE_SHARE_BPS); }
