import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/acciones-tokenizadas-y-oro-digital";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) {
  const t = (es: string, english: string) => (en ? english : es);
  return <>
    <p>{t("Comprar una acción de NVIDIA o una onza de oro solía exigir una cuenta de corretaje, horario de bolsa y un mínimo alto. Hoy existen versiones digitales que se mueven a cualquier hora y se compran por fracciones.", "Buying a share of NVIDIA or an ounce of gold used to require a brokerage account, market hours and a high minimum. Today there are digital versions that move at any hour and can be bought in fractions.")}</p>
    <p><strong>{t("Suena simple, pero no es lo mismo que tener la acción o el lingote.", "It sounds simple, but it is not the same as holding the share or the bar.")}</strong>{t(" Antes de comprar conviene entender qué recibes y de quién dependes.", " Before buying, it helps to understand what you receive and who you depend on.")}</p>

    <h2>{t("Qué son las acciones tokenizadas y los xStocks", "What tokenized stocks and xStocks are")}</h2>
    <p>{t("Una acción tokenizada es una moneda digital que sigue el precio de una acción real. Un emisor compra la acción, la deja con un custodio y emite una moneda por cada una.", "A tokenized stock is a digital token that tracks the price of a real share. An issuer buys the share, leaves it with a custodian and issues one token for each.")}</p>
    <p>{t("Los xStocks son el ejemplo más conocido: NVDAx sigue a NVIDIA y SPYx sigue a un fondo del índice S&P 500. Los dividendos no llegan en efectivo: se reinvierten y aumentan tu saldo de la misma moneda.", "xStocks are the best-known example: NVDAx tracks NVIDIA and SPYx tracks an S&P 500 index fund. Dividends are not paid in cash: they are reinvested and increase your balance of the same token.")}</p>

    <h2>{t("Qué es el oro tokenizado u oro digital", "What tokenized gold is")}</h2>
    <p>{t("El oro tokenizado funciona de forma parecida, con dos variantes. En una, cada moneda representa oro guardado en una bóveda física. En la otra, como GLDx, la moneda sigue el precio de un fondo de oro que cotiza en bolsa, no el metal directamente.", "Tokenized gold works in a similar way, with two variants. In one, each token represents gold stored in a physical vault. In the other, such as GLDx, the token tracks the price of an exchange-traded gold fund rather than the metal itself.")}</p>
    <p>{t("En ambos casos, tú tienes la moneda y el emisor tiene el respaldo. Si quieres el contexto histórico, lee ", "In both cases, you hold the token and the issuer holds the backing. For the historical context, read ")}<Link to={en ? "/en/blog/from-gold-reserve-to-bitcoin-reserve" : "/blog/de-reserva-de-oro-a-reserva-de-bitcoin"}>{t("de la reserva de oro a la reserva de Bitcoin", "from gold reserves to a Bitcoin reserve")}</Link>.</p>

    <h2>{t("Diferencias entre el activo real y la versión tokenizada", "Real asset vs. tokenized version")}</h2>
    <CompareTable rowHeader="" highlight={1} cols={[t("Activo real", "Real asset"), t("Versión tokenizada", "Tokenized version")]} rows={[
      { label: t("Horario", "Hours"), cells: [t("Horario de bolsa", "Market hours"), t("A toda hora, con menos compradores de noche", "Around the clock, with fewer buyers at night")] },
      { label: t("Monto mínimo", "Minimum"), cells: [t("Una acción u onza completa", "A whole share or ounce"), t("Fracciones desde pocos dólares", "Fractions from a few dollars")] },
      { label: t("Derecho a voto", "Voting rights"), cells: [t("Sí, en acciones", "Yes, for shares"), t("No", "No")] },
      { label: t("Quién lo guarda", "Who holds it"), cells: [t("Tu corredor o tú", "Your broker or you"), t("Un emisor y su custodio", "An issuer and its custodian")] },
      { label: t("Dónde lo tienes", "Where you keep it"), cells: [t("Cuenta de corretaje", "Brokerage account"), t("Tu propia billetera", "Your own wallet")] },
    ]} />

    <h2>{t("Riesgos de las acciones y el oro tokenizados", "Risks of tokenized stocks and gold")}</h2>
    <ul>
      <li><strong>{t("Riesgo de emisor: ", "Issuer risk: ")}</strong>{t("dependes de que la empresa mantenga el respaldo completo.", "you depend on the company keeping the full backing.")}</li>
      <li><strong>{t("Pausa o congelación: ", "Pause or freeze: ")}</strong>{t("el emisor puede pausar o congelar la moneda.", "the issuer can pause or freeze the token.")}</li>
      <li><strong>{t("Precio fuera de horario: ", "Off-hours pricing: ")}</strong>{t("de noche y en fines de semana hay menos compradores y el precio puede desviarse.", "at night and on weekends there are fewer buyers and the price can drift.")}</li>
      <li><strong>{t("Disponibilidad por país: ", "Country availability: ")}</strong>{t("los xStocks no se ofrecen a residentes de Estados Unidos ni de algunos otros países.", "xStocks are not offered to residents of the United States and some other countries.")}</li>
      <li><strong>{t("Sin seguro: ", "No insurance: ")}</strong>{t("no tienen la protección de una cuenta bancaria o de corretaje.", "they do not have the protection of a bank or brokerage account.")}</li>
    </ul>
    <Callout>{t("Una acción tokenizada te da exposición al precio, no la condición de accionista: no votas ni figuras en el registro de la empresa.", "A tokenized stock gives you price exposure, not shareholder status: you do not vote and you are not on the company's register.")}</Callout>

    <h2>{t("Qué revisar antes de comprar", "What to check before buying")}</h2>
    <Checklist title={t("Tres comprobaciones rápidas", "Three quick checks")} items={[
      t("Quién emite la moneda y dónde publica su respaldo.", "Who issues the token and where it publishes its backing."),
      t("Si está disponible para residentes de tu país.", "Whether it is available to residents of your country."),
      t("Cuánto se puede vender sin mover el precio.", "How much can be sold without moving the price."),
    ]} />
    <p>{t("Guardarlas en tu propia billetera también te da una responsabilidad: repasa ", "Keeping them in your own wallet also gives you a responsibility: review ")}<Link to={en ? "/en/blog/what-is-self-custody-crypto" : "/blog/autocustodia-llave-inteligente"}>{t("qué es la autocustodia", "what self-custody means")}</Link>{t(" y, para un caso parecido con Bitcoin, ", " and, for a similar case with Bitcoin, ")}<Link to={en ? "/en/blog/bitcoin-vs-cbbtc-quantum-security" : "/blog/bitcoin-vs-cbbtc-seguridad-cuantica"}>{t("la diferencia entre Bitcoin y cbBTC", "the difference between Bitcoin and cbBTC")}</Link>.</p>

    <h2>{t("Dónde entra Bóveda Market", "Where Bóveda Market fits")}</h2>
    <p>{t("Hoy Bóveda Market trabaja con USDC y Bitcoin; puedes ver ", "Today Bóveda Market works with USDC and Bitcoin; you can see ")}<Link to={en ? "/en/blog/how-boveda-generates-usdc-yield" : "/blog/como-boveda-genera-rendimiento-usdc"}>{t("cómo Bóveda genera rendimiento con USDC", "how Bóveda generates yield with USDC")}</Link>{t(". Las bóvedas con NVDAx, GLDx, SPYx y SPCX están en la hoja de ruta, sujetas a validación técnica y legal y a su disponibilidad en cada país. No hay fecha de lanzamiento.", ". Vaults with NVDAx, GLDx, SPYx and SPCX are on the roadmap, subject to technical and legal validation and to availability in each country. There is no launch date.")}</p>
    <p className="text-sm text-muted-foreground">{t("Fuente del mecanismo: ", "Mechanism source: ")}<a href="https://docs.xstocks.fi/docs/frequently-asked-questions" target="_blank" rel="noopener noreferrer">{t("preguntas frecuentes oficiales de xStocks", "official xStocks FAQ")}</a>.</p>

    <h2>{t("Preguntas frecuentes", "Frequently asked questions")}</h2>
    <h3>{t("¿Una acción tokenizada me hace accionista?", "Does a tokenized stock make me a shareholder?")}</h3>
    <p>{t("No. Sigues el precio de la acción, pero no votas ni figuras en el registro de la empresa.", "No. You follow the share price, but you do not vote and you are not on the company's register.")}</p>
    <h3>{t("¿El oro tokenizado se puede cambiar por oro físico?", "Can tokenized gold be redeemed for physical gold?")}</h3>
    <p>{t("Depende del emisor. Algunos lo permiten con mínimos altos; otros solo permiten vender la moneda.", "It depends on the issuer. Some allow it with high minimums; others only let you sell the token.")}</p>
    <h3>{t("¿El oro tokenizado es más seguro que Bitcoin?", "Is tokenized gold safer than Bitcoin?")}</h3>
    <p>{t("Son riesgos distintos. El oro tokenizado depende de un emisor; Bitcoin no tiene emisor, pero su precio varía más.", "The risks are different. Tokenized gold depends on an issuer; Bitcoin has no issuer, but its price moves more.")}</p>
  </>;
}
