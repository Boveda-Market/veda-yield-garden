import { translate } from "@/lib/i18n";
import { langLinks, SITE_URL } from "@/lib/seo-lang";
import { shareMeta } from "@/lib/share-meta";
import shareVideo from "@/assets/share/og-preview-bitcoin.mp4.asset.json";

export const HOME_COPY = {
  es: {
    title: "Rendimiento en Bitcoin y USDC sin trading | Bóveda Market",
    description: "Crea tu reserva de Bitcoin con USDC desde $20. Genera rendimiento variable en pools de liquidez con Piloto Automático y autocustodia. Puedes perder capital.",
  },
  en: {
    title: "Bitcoin & USDC Yield Without Trading | Bóveda Market",
    description: "Build your Bitcoin reserve with USDC from $20. Earn variable liquidity pool yield with Autopilot and self-custody. Capital at risk.",
  },
} as const;

export const HOME_FAQS = [
  { q: "¿Qué rayos es Bóveda Market?", a: "Bóveda Market es una interfaz hecha con inteligencia artificial que conecta tu dinero con bóvedas (liquidity pools) públicas en la red Solana. Solo depositas dólares digitales y el sistema se encarga de comprar las monedas, armar una bóveda inteligente única para ti y mantenerla activa con el Piloto Automático. Cada vez que alguien intercambia monedas digitales en la bóveda se generan intereses y se reparten entre quienes aportan liquidez. Las tasas son estimaciones, cambian y existe riesgo de pérdida." },
  { q: "¿Qué es una reserva estratégica personal?", a: "Es una forma de acumular activos como Bitcoin y ponerlos a trabajar mediante una bóveda inteligente. Tu reserva aporta liquidez para que otras personas intercambien monedas digitales en mercados públicos como Meteora; parte de los cargos de esos intercambios genera tus intereses. Bóveda Market facilita la apertura y, si autorizas el Piloto Automático, mantiene la posición y reinvierte las ganancias en la misma bóveda. Tú conservas el control de tu posición: Bóveda Market no custodia tus fondos. Los intereses son variables y no están garantizados; el valor de tu reserva también puede bajar." },
  { q: "¿Cómo funciona el Piloto Automático?", a: "Es un bot que vigila tu bóveda las 24 horas. Si el precio sale de la zona donde tu dinero está produciendo y se queda fuera unos 5 minutos, la vuelve a centrar por ti, siempre que el movimiento valga la pena: si el costo sería alto, mejor te avisa. Suba o baje el precio, reinvierte tus ganancias en la misma bóveda. No firmas nada cada vez: das el permiso una sola vez y ese permiso solo sirve para mantener tu bóveda produciendo —no puede retirar tu dinero ni enviarlo a otra parte—. Cada movimiento te llega por Telegram y en la campanita." },
  { q: "¿Tengo que comprar Bitcoin, Trump u otras monedas para entrar?", a: "No es necesario. Si eres un usuario nuevo, te recomendamos empezar simplemente con dólares digitales (USDC): tú confirmas una sola vez y el sistema se encarga de comprar las monedas a precio de mercado y armar tu bóveda inteligente automáticamente. Si eres un usuario avanzado y ya tienes Bitcoin (cbBTC) o TRUMP, también puedes traerlos directamente desde Coinbase o tu billetera externa. Al retirar o liquidar, el sistema reconvierte tu posición y tus ganancias a dólares disponibles en tu cuenta, para que nunca tengas que gestionar ventas manualmente." },
  { q: "¿Qué son los dólares digitales?", a: "Son dólares que viven en internet en lugar de en un banco. En Bóveda Market se usa USDC, un dólar digital emitido por la empresa Circle y respaldado por efectivo y bonos del Tesoro de EE. UU.: 1 USDC vale lo mismo que 1 dólar, así que el saldo no sube ni baja como otras monedas. Se envía en segundos a cualquier hora, se recarga con tarjeta o Apple Pay y se puede retirar al banco o a Coinbase. No es un depósito bancario ni está asegurado por el gobierno." },
  { q: "¿Puedo retirar en cualquier momento?", a: "Sí. Puedes cosechar tus ganancias o cerrar tus posiciones en cualquier momento, sin plazos forzosos de permanencia. Una vez que tus dólares están disponibles en tu billetera, puedes transferirlos a tu cuenta de banco o retirarlos directamente a aplicaciones como Cash App (en Bitcoin), Venmo, PayPal, Robinhood o a tu propia billetera externa. Cada movimiento se revisa en pantalla y se autoriza con tu firma antes de enviarse." },
  { q: "¿Dónde puedo ver los recibos de cada transacción?", a: "Al terminar cada operación, la app te muestra un comprobante con el detalle y el resultado. Después los encuentras en «Actividad», dentro del menú: allí aparecen tus movimientos recientes con su estado y un enlace al comprobante público en la red. Son las 20 transacciones más recientes que incluyen tu dirección, así que no es un historial completo de todos tus tokens." },
];

export const HOME_STEPS: [string, string][] = [
  ["Crea una cuenta digital con tu email de Google", "La cuenta digital y sus llaves de seguridad se crean al instante."],
  ["Añade saldo a tu cuenta digital", "Recarga dólares digitales con Apple Pay, Tarjeta de Crédito o Coinbase."],
  ["Abre tu bóveda en un solo toque", "Eliges la bóveda y confirmas una vez: el sistema compra las monedas a precio de mercado, arma tu bóveda y empieza a generar intereses las 24 horas. También puedes jugar las rondas relámpago de Doble o Nada. Retira al banco o a Coinbase cuando quieras."],
  ["Sigue tus ganancias en vivo", "Abre Mi Portafolio para ver tu balance, tus ganancias y lo que tienes por cosechar. Sin hojas de cálculo ni cuentas complicadas."],
];

/** The same visible FAQs and steps supply both language versions' structured data. */
export function homeSeoHead(lang: "es" | "en") {
  const copy = HOME_COPY[lang];
  const t = (text: string) => translate(lang, text);
  const path = lang === "en" ? "/en" : "/";
  const url = SITE_URL + path;
  const graph = [
    { "@type": "Organization", "@id": SITE_URL + "/#organization", name: "Bóveda Market", url: SITE_URL + "/", logo: SITE_URL + "/favicon.png", email: "solutions@bovedamarket.app" },
    { "@type": "WebApplication", name: "Bóveda Market", url, applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: lang, description: copy.description },
    { "@type": "HowTo", name: t("Cómo abrir tu bóveda en 4 pasos"), inLanguage: lang, step: HOME_STEPS.map(([name, text], i) => ({ "@type": "HowToStep", position: i + 1, name: t(name), text: t(text) })) },
    { "@type": "FAQPage", "@id": url + "#faq", inLanguage: lang, mainEntity: HOME_FAQS.map(({ q, a }) => ({ "@type": "Question", name: t(q), acceptedAnswer: { "@type": "Answer", text: t(a) } })) },
  ];
  return {
    meta: [
      { title: copy.title }, { name: "description", content: copy.description },
      { property: "og:title", content: copy.title }, { property: "og:description", content: copy.description },
      { name: "twitter:title", content: copy.title }, { name: "twitter:description", content: copy.description },
      { property: "og:locale", content: lang === "en" ? "en_US" : "es_ES" },
      { property: "og:locale:alternate", content: lang === "en" ? "es_ES" : "en_US" },
      { property: "og:type", content: "website" }, ...shareMeta(lang),
      ...(lang === "es" ? [
        { property: "og:video", content: SITE_URL + shareVideo.url },
        { property: "og:video:secure_url", content: SITE_URL + shareVideo.url },
        { property: "og:video:type", content: "video/mp4" },
        { property: "og:video:width", content: "1200" }, { property: "og:video:height", content: "630" },
      ] : []),
      { property: "og:url", content: url },
    ],
    links: langLinks(lang, "/", "/en"),
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) }],
  };
}
