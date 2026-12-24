import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, ProsCons } from "@/components/blog-visuals";

const P = "/blog/holdear-o-proveer-liquidez";
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) {
  const t = (es: string, english: string) => en ? english : es;
  return <>
    <Callout>{t("Depende de tu objetivo. Holdear conserva la cantidad de activos mientras esperas. Proveer liquidez permite cobrar comisiones variables por intercambios dentro de tu rango, pero cambia el reparto de tus activos y puede rendir menos que guardarlos.", "It depends on your goal. Holding preserves your asset quantities while you wait. Providing liquidity lets you earn variable fees from trades within your range, but changes your asset mix and can underperform holding.")}</Callout>

    <h2>{t("Holdear Bitcoin en un mercado lateral", "Holding Bitcoin in a sideways market")}</h2>
    <p>{t("Compras Bitcoin y esperas. Pasan meses con el precio subiendo y bajando en el mismo sitio. Tu billetera conserva las monedas, pero guardarlas por sí solo no genera comisiones. El mercado se mueve; tú sientes que no avanzas.", "You buy Bitcoin and wait. Months pass with the price moving back and forth. Your wallet still holds the coins, but holding alone earns no trading fees. The market moves; you feel stuck.")}</p>

    <h2>{t("Trading por impulso: más costos y riesgo", "Impulse trading: more costs and risk")}</h2>
    <p>{t("La tentación es vender en una pequeña subida y recomprar por miedo a quedarte fuera. Cada decisión añade costos y riesgo. No necesitas convertir la impaciencia en una estrategia de trading.", "The temptation is to sell a small rally and buy back for fear of missing out. Each decision adds costs and risk. You do not need to turn impatience into a trading strategy.")}</p>

    <h2>{t("Proveer liquidez: comisiones y cambios de precio", "Providing liquidity: trading fees and price changes")}</h2>
    <p>{t("Cambias de papel: aportas activos para facilitar compras y ventas y recibes una parte de las comisiones de los intercambios que utilizan tu liquidez. No tienes que acertar cada movimiento, pero sí entender el riesgo. Lee ", "Your role changes: you provide assets to facilitate buying and selling and receive a share of fees from trades that use your liquidity. You do not have to predict every move, but you must understand the risk. Read ")}<Link to={en ? "/en/blog/crypto-liquidity-pool-explained" : "/blog/piscina-de-liquidez-explicada"}>{t("qué es una piscina de liquidez", "what a liquidity pool is")}</Link>.</p>
    <ul className="list-disc space-y-2 pl-5">
      <li><strong>{t("Mercado lateral:", "Sideways market:")}</strong> {t("puedes generar comisiones si hay volumen que utiliza tu liquidez dentro del rango. Moverse de lado no garantiza ganancias.", "you can earn fees if trading volume uses your liquidity within the range. Sideways prices do not guarantee profits.")}</li>
      <li><strong>{t("Subida fuerte:", "Strong rally:")}</strong> {t("puedes terminar con menos Bitcoin y más dólares digitales, perdiendo parte de la subida frente a holdear.", "you can end up with less Bitcoin and more digital dollars, missing part of the upside compared with holding.")}</li>
      <li><strong>{t("Caída fuerte:", "Sharp decline:")}</strong> {t("puedes acumular Bitcoin mientras el valor de la posición cae. Las comisiones podrían no compensar la pérdida.", "you can accumulate Bitcoin while the position’s value falls. Fees may not offset the loss.")}</li>
    </ul>

    <ProsCons prosTitle={t("Holdear", "Holding")} consTitle={t("Proveer liquidez", "Providing liquidity")} pros={[t("Mantienes tus cantidades originales.", "You keep your original quantities."), t("No cobras comisiones por guardarlas.", "Holding alone earns no trading fees.")]} cons={[t("Puedes cobrar comisiones variables.", "You can earn variable trading fees."), t("Tu mezcla de activos cambia con los intercambios.", "Your asset mix changes as trades occur.")]} />

    <h2>{t("Pérdida impermanente: ejemplo con $1,000", "Impermanent loss: a $1,000 example")}</h2>
    <p>{t("Imagina $1,000 repartidos entre Bitcoin y dólares digitales. Durante tres meses laterales, guardar mantiene tus cantidades; aportar liquidez puede generar comisiones, pero también cambiar esa mezcla. Para comparar, usa las mismas cantidades iniciales de ambos activos, valoradas al mismo precio final, y descuenta los costos. No basta con contar lo cobrado.", "Imagine $1,000 split between Bitcoin and digital dollars. Over three sideways months, holding keeps your quantities; providing liquidity can earn fees but also change the mix. Compare against the same initial quantities of both assets at the same final prices, and deduct costs. Counting fees alone is not enough.")}</p>
    <p className="text-sm text-muted-foreground">{t("Ejemplo ilustrativo, no una cotización. La diferencia frente a guardar los activos originales se conoce como pérdida impermanente; las comisiones pueden compensarla o no. ", "Illustrative example, not a quote. The difference versus holding the original assets is known as impermanent loss; fees may or may not offset it. ")}<Link to={en ? "/en/blog/defi-safety-impermanent-loss-wallet-keys" : "/blog/seguridad-defi-perdida-impermanente-llaves"}>{t("Pérdida impermanente y riesgos en DeFi", "Impermanent loss and DeFi risks")}</Link>.</p>

    <Checklist title={t("Cómo decidir en 3 pasos", "How to decide in 3 steps")} items={[
      t("Define si quieres conservar tus monedas o aceptar cambios en su reparto a cambio de posibles comisiones.", "Decide whether to keep your coins or accept a changing mix in exchange for possible trading fees."),
      t("Entiende el rango: fuera de él, tu posición deja de generar nuevas comisiones por intercambios hasta que regrese o se reajuste.", "Understand the range: outside it, your position stops earning new trading fees until the price returns or the range is adjusted."),
      t("Si decides probar, utiliza una parte pequeña que puedas permitirte perder, no tus gastos esenciales.", "If you decide to try, use a small amount you can afford to lose, not money for essential expenses."),
    ]} />

    <p>{t("En Bóveda Bitcoin se utiliza cbBTC, no Bitcoin nativo, junto con dólares digitales. El mantenimiento autorizado no elimina las pérdidas ni garantiza superar a holdear. Revisa ", "The Bitcoin Vault uses cbBTC, not native Bitcoin, alongside digital dollars. Authorized maintenance does not eliminate losses or guarantee outperforming holding. Review ")}<Link to={en ? "/en/blog/how-bitcoin-vault-works" : "/blog/como-funciona-boveda-bitcoin"}>{t("cómo funciona la Bóveda Bitcoin", "how the Bitcoin Vault works")}</Link>{t(" y ", " and ")}<Link to={en ? "/en/blog/earn-interest-on-bitcoin" : "/blog/generar-intereses-con-bitcoin"}>{t("de dónde vienen sus intereses", "where its income comes from")}</Link>.</p>
    <Callout>{t("No es una cuenta bancaria ni tiene seguro de depósitos. No hay una tasa fija ni garantía de acumular más activos: puedes perder capital.", "It is not a bank account and has no deposit insurance. There is no fixed rate or guarantee of accumulating more assets: you can lose capital.")}</Callout>
    <h2>{t("Preguntas frecuentes sobre Bitcoin y liquidez", "Bitcoin and liquidity FAQ")}</h2>
    <h3 className="font-semibold">{t("¿Se puede perder dinero al proveer liquidez?", "Can you lose money providing liquidity?")}</h3>
    <p>{t("Sí. Los cambios de precio, la pérdida impermanente y los riesgos del protocolo o de los activos pueden causar pérdidas. Las comisiones no garantizan compensarlas.", "Yes. Price changes, impermanent loss and protocol or asset risks can cause losses. Trading fees are not guaranteed to offset them.")}</p>
    <h3 className="font-semibold">{t("¿Qué pasa si sube el precio de Bitcoin?", "What happens if Bitcoin’s price rises?")}</h3>
    <p>{t("Tu posición puede quedar con menos Bitcoin y más dólares digitales. En una subida fuerte, podrías obtener menos valor que al guardar los activos iniciales.", "Your position may hold less Bitcoin and more digital dollars. In a strong rally, it may be worth less than holding your initial assets.")}</p>
    <h3 className="font-semibold">{t("¿Qué pasa si la liquidez queda fuera de rango?", "What happens when liquidity moves out of range?")}</h3>
    <p>{t("Deja de generar nuevas comisiones por intercambios hasta que el precio regrese o se reajuste el rango. Reajustarlo implica costos y no elimina el riesgo.", "It stops earning new trading fees until the price returns or the range is adjusted. Adjusting it involves costs and does not eliminate risk.")}</p>
    <p className="text-sm text-muted-foreground">{t("Fuente del mecanismo: ", "Mechanism source: ")}<a href="https://docs.meteora.ag/core-products/dlmm/strategies-and-use-cases" target="_blank" rel="noopener noreferrer">{t("documentación de estrategias DLMM de Meteora", "Meteora’s DLMM strategy documentation")}</a>.</p>
  </>;
}