/** Browser-only, display-only assistance. No account data or financial authority. */
export const SOFIA_GUIDE_START = "boveda:sofia-guide-start";
export const SOFIA_GUIDE_AVAILABLE = "boveda:sofia-guide-available";
export const SOFIA_GUIDE_OFFER_KEY = "boveda:sofia-guide-offered";
export const GUIDE_IDLE_MS = 40_000;
export const GUIDE_OFFER_MS = 8_000;
export type GuideStep = { target: string; es: string; en: string; portfolio?: true };
export const BITCOIN_CARD_STEPS: GuideStep[] = [
  { target: "[data-sofia='vault-stats']", es: "Estos son los datos actuales del mercado, no una promesa. Los intereses dependen de los intercambios y el valor de tu reserva puede bajar.", en: "These are current market figures, not a promise. Interest depends on trades and your reserve's value can fall." },
  { target: "[data-sofia='vault-deposit']", es: "Comienza con $20. Si todavía no tienes cuenta, crearás tu billetera con Google en segundos. Al terminar, te estaré esperando justo al otro lado para añadir tus dólares y revisar el depósito juntos.", en: "Start with $20. If you don't have an account yet, you'll create your wallet with Google in seconds. Once done, I'll be waiting right on the other side to add your dollars and review the deposit together." },
];
/** Signed-in accounts with no vault yet: Sofía checks real balances before choosing the next screen. */
export const BITCOIN_CARD_ACTIVE_STEPS: GuideStep[] = [
  { target: "[data-sofia='vault-stats']", es: "Estos son los datos actuales del mercado, no una promesa. Los intereses dependen de los intercambios y el valor de tu reserva puede bajar.", en: "These are current market figures, not a promise. Interest depends on trades and your reserve's value can fall." },
  { target: "[data-sofia='vault-deposit']", es: "Al tocar «Comenzar con $20» revisaré tus fondos: si ya tienes Bitcoin (cbBTC) lo usamos directo; si tienes dólares preparamos tu reserva de operaciones y el depósito; si tu billetera está vacía te ayudo a añadir tus primeros dólares.", en: "When you tap «Start with $20» I'll check your funds: if you already have Bitcoin (cbBTC) we use it directly; if you have dollars we prepare your operating reserve and the deposit; if your wallet is empty I'll help you add your first dollars." },
];
export const FIRST_FUND_STEPS: GuideStep[] = [
  { target: "[data-sofia='first-amount']", es: "¡Aquí estoy! Tu billetera ya está activa. Conservamos la cantidad que elegiste; puedes cambiarla aquí antes de continuar.", en: "Here I am! Your wallet is active now. We kept your chosen amount; you can change it here before continuing." },
  { target: "[data-sofia='first-total']", es: "Revisa el total necesario para comenzar. La activación y la reserva de operaciones se calculan con los datos actuales.", en: "Review the total needed to start. Activation and the operating reserve are calculated using current data." },
  { target: "[data-sofia='first-continue']", es: "Continúa para añadir dólares. Cuando lleguen, revisarás una cotización nueva y decidirás si autorizas el depósito.", en: "Continue to add dollars. When they arrive, review a fresh quote and decide whether to authorize the deposit." },
];
export const FIRST_FUND_METHOD_STEPS: GuideStep[] = [
  { target: "[data-sofia='first-funding']", es: "Aquí eliges cómo añadir dólares. Coinbase o una transferencia desde otra app; las opciones dependen de tu cuenta y país. Comprueba moneda, red e importe antes de enviar.", en: "Choose how to add dollars here. Use Coinbase or transfer from another app; options depend on your account and country. Check the currency, network and amount before sending." },
];
export const FIRST_FUND_BUY_STEPS: GuideStep[] = [
  { target: "[data-sofia='first-buy']", es: "Comprar dólares abre Coinbase. Revisa allí el importe y los costos antes de pagar; vuelve a Bóveda al terminar. Comprar no confirma tu depósito en la bóveda inteligente.", en: "Buy dollars opens Coinbase. Review the amount and costs there before paying, then return to Bóveda. Buying does not confirm your smart-vault deposit." },
];
export function shouldOfferGuide(input: { idleMs: number; explorations: number; blocked: boolean; hidden: boolean; offered: boolean; visible: boolean }) {
  return !input.blocked && !input.hidden && !input.offered && input.visible && (input.idleMs >= GUIDE_IDLE_MS || input.explorations >= 3);
}
export const INCOMING_PICK_STEPS: GuideStep[] = [
  { target: "[data-sofia='source']", es: "Elige la app desde donde traerás tus dólares. Te acompaño en los siguientes pasos.", en: "Choose the app you will send from. I'll guide you through the next steps." },
];
export const INCOMING_PREPARE_STEPS: GuideStep[] = [
  { target: "[data-sofia='guide']", es: "Abre la guía de tu app y comprueba que permite enviar la moneda y red indicadas. Si no aparecen, detente.", en: "Open your app's guide and check that it supports the listed currency and network. Stop if they aren't available." },
  { target: "[data-sofia='amount']", es: "Toca la cantidad para cambiarla. Revisa la estimación de dólares que recibirás.", en: "Tap the amount to change it. Review the estimated dollars you will receive." },
  { target: "[data-sofia='prepare']", es: "Aquí obtienes la dirección. Todavía no se envía dinero; revisa el importe y el plazo que aparecerán.", en: "Get your address here. No money is sent yet; review the amount and deadline that appear next." },
];
export const INCOMING_RECEIVE_STEPS: GuideStep[] = [
  { target: "[data-sofia='currency']", es: "Comprueba estas etiquetas en tu app de origen. Respeta también la cantidad y el plazo si aparecen.", en: "Match these labels in your sending app. Also follow the exact amount and deadline if shown." },
  { target: "[data-sofia='copy']", es: "Copia la dirección aquí y pégala en tu app. Compara los primeros y últimos caracteres antes de enviar.", en: "Copy the address here and paste it into your app. Compare the first and last characters before sending." },
  { target: "[data-sofia='open-app']", es: "Sigue estos pasos en tu app. Si aparece «Abrir», tócalo para ir directo a la pantalla de envío; luego pega la dirección y elige la red Solana.", en: "Follow these steps in your app. If «Open» appears, tap it to go straight to the send screen; then paste the address and choose the Solana network." },
  { target: "[data-sofia='status']", es: "Aquí comprobamos la llegada. Si ya enviaste, no repitas la transferencia. Recibir no abre una bóveda.", en: "We check for arrival here. If you've already sent, don't repeat the transfer. Receiving doesn't open a vault." },
  { target: "[data-sofia='cancel']", es: "¿Ya no vas a enviar? Toca «Cancelar cotización» para borrarla y elegir otro método. «Entendido» la deja activa hasta que venza.", en: "Not sending anymore? Tap «Cancel quote» to discard it and pick another method. «Got it» keeps it active until it expires." },
];
export const WITHDRAW_STEPS: GuideStep[] = [
  { target: "[data-sofia='destination']", es: "Elige dónde recibir tus dólares. Cada opción tiene su propia moneda y requisitos.", en: "Choose where to receive your dollars. Each option has its own currency and requirements." },
  { target: "[data-sofia='guide']", es: "La guía te indica dónde encontrar tu dirección en la otra app. Sofía no puede señalar botones fuera de Bóveda.", en: "The guide shows where to find your address in the other app. Sophia can't highlight buttons outside Bóveda." },
  { target: "[data-sofia='amount']", es: "Elige cuánto retirar y revisa cuánto recibirá el destino. Los importes se actualizan en esta pantalla.", en: "Choose how much to withdraw and review what the destination will receive. Amounts update on this screen." },
  { target: "[data-sofia='open-app']", es: "Sigue estos pasos en la otra app para copiar tu dirección de recepción. Si aparece «Abrir», tócalo para ir directo.", en: "Follow these steps in the other app to copy your receiving address. If «Open» appears, tap it to go straight there." },
  { target: "[data-sofia='address']", es: "Pega la dirección actual para recibir. No uses un correo ni un Cashtag; comprueba sus primeros y últimos caracteres.", en: "Paste the current receiving address. Don't use an email or Cashtag; check its first and last characters." },
  { target: "[data-sofia='check']", es: "Confirma que revisaste la dirección y la compatibilidad. Si falta alguna opción en la otra app, no continúes.", en: "Confirm that you checked the address and compatibility. Stop if a required option is missing in the other app." },
  { target: "[data-sofia='confirm']", es: "Este botón solicita tu autorización. Solo tú decides confirmar; Sofía no firma ni envía dinero por ti.", en: "This button asks for your authorization. Only you decide to confirm; Sophia never signs or sends money for you." },
];
export const DEPOSIT_STEPS: GuideStep[] = [
  { target: "[data-sofia='amount']", es: "Elige la cantidad que quieres depositar. No necesitas escribir si prefieres una de las cantidades sugeridas.", en: "Choose how much to deposit. Use a suggested amount if you prefer not to type." },
  { target: "[data-sofia='quote']", es: "Revisa cuánto sale de tu billetera y cuánto se estima que llega a la bóveda. Su valor puede cambiar.", en: "Review what leaves your wallet and the estimated amount reaching the vault. Its value can change." },
  { target: "[data-sofia='confirm']", es: "Aquí autorizas el depósito cuando estés listo. Tomar el tour no abre la bóveda ni confirma por ti.", en: "Authorize the deposit here when you're ready. Taking the tour doesn't open the vault or confirm for you." },
  { target: "[data-sofia='confirm']", portfolio: true, es: "Cuando se confirme, tu nueva bóveda aparecerá en Mi Portafolio. Ahí ves su valor, sus ganancias y la manejas.", en: "Once confirmed, your new vault will appear in My Portfolio. There you'll see its value and earnings, and manage it." },
];
export const STRATEGY_STEPS: GuideStep[] = [
  { target: "[data-sofia='amount']", es: "Elige una cantidad total en dólares digitales. Revisa el reparto antes de confirmar.", en: "Choose one total amount in digital dollars. Review the split before confirming." },
  { target: "[data-sofia='split']", es: "Elige el reparto: 50/50 de forma predeterminada, o 70/30, 30/70, 60/40 y 40/60. Sus valores pueden cambiar después.", en: "Pick the split: 50/50 by default, or 70/30, 30/70, 60/40 and 40/60. Their values can change afterward." },
  { target: "[data-sofia='quote']", es: "Aquí ves lo que sale de tu billetera y la activación y reserva aplicables. Si salen del mismo presupuesto, se descuentan antes de repartir.", en: "This shows what leaves your wallet and any activation and reserve costs. If they come from the same budget, they are deducted before splitting." },
  { target: "[data-sofia='pilot']", es: "La luz verde aparece cuando el piloto está verificado. Atiende cada bóveda, pero no mantiene iguales sus valores ni garantiza ganancias.", en: "The green light appears when Autopilot is verified. It manages each vault, but does not keep their values equal or guarantee earnings." },
  { target: "[data-sofia='confirm']", es: "Solo tú autorizas. Los depósitos se confirman en orden; si un paso queda pendiente, comprueba su estado sin repetir el anterior. Yo te guío, no muevo dinero.", en: "Only you authorize. Deposits are confirmed in order; if a step remains pending, check its status without repeating the previous one. I guide you, but never move money." },
  { target: "[data-sofia='result']", es: "Revisa cada comprobante. Si solo una bóveda se completó, ese depósito se conserva y puedes continuar con la otra.", en: "Review each receipt. If only one vault completed, that deposit is preserved and you can continue with the other." },
  { target: "[data-sofia='confirm']", portfolio: true, es: "Al confirmarse, tu estrategia aparecerá en Mi Portafolio como una sola tarjeta: ahí añades dólares, cosechas o cierras las dos bóvedas juntas.", en: "Once confirmed, your strategy will appear in My Portfolio as a single card: there you add dollars, harvest or close both vaults together." },
];
export const ARTICLE_STEPS: GuideStep[] = [
  { target: "[data-sofia='compatibility']", es: "Empieza por comprobar la moneda y la red. Si tu app no las ofrece, no hagas el envío.", en: "Start by checking the currency and network. Don't send if your app doesn't offer them." },
  { target: "[data-sofia='external']", es: "Sigue estas indicaciones en tu otra app. Los nombres pueden cambiar; nunca compartas contraseñas ni códigos.", en: "Follow these instructions in your other app. Names can change; never share passwords or codes." },
  { target: "[data-sofia='boveda']", es: "Estos son los pasos dentro de Bóveda. Allí también puedes tocar mis auriculares para que señale los botones.", en: "These are the steps inside Bóveda. You can tap my headset there to highlight the buttons too." },
  { target: "[data-sofia='after']", es: "Revisa cómo se comprueba el resultado. Un comprobante de envío no garantiza que el destino haya acreditado el saldo.", en: "Review how the outcome is checked. A sending receipt doesn't guarantee that the destination has credited the balance." },
];

export const BANK_STEPS: GuideStep[] = [
  { target: "[data-sofia='guide']", es: "Este botón abre Coinbase. Revisa allí las opciones disponibles para tu cuenta y vuelve a Bóveda al terminar.", en: "This button opens Coinbase. Review the options available for your account there and return to Bóveda when done." },
  { target: "[data-sofia='confirm']", es: "Revisa los datos del retiro. La autorización de tu billetera sigue siendo necesaria; Sofía no firma por ti.", en: "Review the withdrawal details. Your wallet authorization is still required; Sophia never signs for you." },
];
