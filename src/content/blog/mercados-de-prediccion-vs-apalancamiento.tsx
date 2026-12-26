import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/mercados-de-prediccion-vs-apalancamiento";
const SOURCES = [
  [
    "CFTC: qué son los mercados de predicción y los contratos de eventos",
    "CFTC: understanding prediction markets and event contracts",
    "https://www.cftc.gov/LearnAndProtect/PredictionMarkets",
  ],
  [
    "Polymarket: cómo se forman los precios (de $0.00 a $1.00)",
    "Polymarket: how prices form ($0.00 to $1.00)",
    "https://docs.polymarket.com/concepts/prices-orderbook",
  ],
  [
    "CFTC: aviso sobre los riesgos de operar monedas virtuales con apalancamiento",
    "CFTC: customer advisory on the risks of virtual currency trading and leverage",
    "https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/understand_risks_of_virtual_currency.html",
  ],
  [
    "SEC (Investor.gov): qué es una llamada de margen",
    "SEC (Investor.gov): what a margin call is",
    "https://www.investor.gov/introduction-investing/investing-basics/glossary/margin-call",
  ],
  [
    "ESMA: medidas sobre CFD y opciones binarias para inversores minoristas, 27 de marzo de 2018",
    "ESMA: measures on CFDs and binary options for retail investors, March 27, 2018",
    "https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors",
  ],
] as const;
function Cite({ n }: { n: number }) {
  const source = SOURCES[n - 1];
  return source ? (
    <a href={source[2]} target="_blank" rel="noopener noreferrer">
      [{n}]
    </a>
  ) : null;
}
export function Page() {
  return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />;
}
function Body({ en }: { en: boolean }) {
  const bilingual = (es: ReactNode, english: ReactNode) => (en ? english : es);
  const guide = en ? "/en/guides/prediction-markets" : "/guias/mercados-de-prediccion";
  return (
    <>
      <p className="text-lg font-medium">
        {bilingual(
          "No: un mercado de predicción no es «más seguro» que operar con apalancamiento. En los dos puedes perder todo lo que pones. La diferencia está en cómo se pierde: en una ronda de predicción el resultado se decide al final; con apalancamiento, un movimiento breve en tu contra puede cerrar tu posición antes de que el precio te dé la razón.",
          "No: a prediction market is not “safer” than leveraged trading. In both you can lose everything you put in. The difference is how you lose it: in a prediction round the result is decided at the end; with leverage, a brief move against you can close your position before the price proves you right.",
        )}
      </p>
      <h2>
        {bilingual(
          "Dos formas de opinar sobre el precio sin comprar la moneda",
          "Two ways to take a view on price without buying the coin",
        )}
      </h2>
      <p>
        {bilingual(
          "En un mercado de predicción compras la respuesta a una pregunta con dos resultados posibles, por ejemplo: «¿Bitcoin terminará esta ronda por encima del precio de inicio?». Cada respuesta correcta se paga a $1.00 y cada respuesta incorrecta vale $0. El precio que pagas antes, entre $0.00 y $1.00, refleja lo que el conjunto de participantes cree probable. ",
          "In a prediction market you buy the answer to a question with two possible outcomes, for example: “Will Bitcoin end this round above its starting price?” Each correct answer pays $1.00 and each incorrect answer is worth $0. The price you pay beforehand, between $0.00 and $1.00, reflects what participants as a group consider likely. ",
        )}
        <Cite n={1} /> <Cite n={2} />
      </p>
      <p>
        {bilingual(
          "Con apalancamiento pones una parte del valor de la operación —el margen— y la plataforma te deja controlar una posición más grande. Eso multiplica las ganancias y también las pérdidas: un cambio pequeño en el precio pesa mucho más sobre tu dinero. ",
          "With leverage you put up a fraction of the trade’s value—the margin—and the platform lets you control a larger position. That multiplies gains and losses alike: a small price change weighs far more on your money. ",
        )}
        <Cite n={3} />
      </p>
      <p>
        {bilingual("Si el primer concepto es nuevo para ti, empieza por la ", "If the first concept is new to you, start with the ")}
        <Link to={guide}>
          {bilingual(
            "guía de mercados de predicción: qué son y cómo se calcula el premio",
            "prediction markets guide: what they are and how the prize is calculated",
          )}
        </Link>
        .
      </p>
      <h2>{bilingual("Los mismos $10, dos caminos", "The same $10, two paths")}</h2>
      <p>
        {bilingual(
          "Un ejemplo ilustrativo, sin comisiones ni otros costos, para ver la mecánica. No son precios en vivo.",
          "An illustrative example, excluding fees and other costs, to show the mechanics. These are not live prices.",
        )}
      </p>
      <div className="not-prose my-5">
        <CompareTable
          cols={en ? ["Prediction round", "10x leverage"] : ["Ronda de predicción", "Apalancamiento 10x"]}
          rows={
            en
              ? [
                  { label: "What $10 buys", cells: ["20 predictions at $0.50 each", "A $100 position"] },
                  { label: "If you are right", cells: ["You receive $20", "You gain $1 for every 1% the price moves your way"] },
                  { label: "If you are wrong", cells: ["You lose the $10", "You lose $1 for every 1% against you"] },
                  { label: "When it is decided", cells: ["When the round ends", "At any moment: a move of about 10% against you uses up the margin"] },
                  { label: "A sudden spike mid-way", cells: ["Does not close your round", "Can close your position"] },
                  { label: "Maximum gain", cells: ["Fixed: $1.00 per prediction", "No fixed limit"] },
                ]
              : [
                  { label: "Qué compran $10", cells: ["20 predicciones a $0.50 cada una", "Una posición de $100"] },
                  { label: "Si aciertas", cells: ["Recibes $20", "Ganas $1 por cada 1% que el precio se mueve a tu favor"] },
                  { label: "Si fallas", cells: ["Pierdes los $10", "Pierdes $1 por cada 1% en tu contra"] },
                  { label: "Cuándo se decide", cells: ["Al terminar la ronda", "En cualquier momento: un movimiento cercano al 10% en contra consume el margen"] },
                  { label: "Un salto brusco a mitad de camino", cells: ["No cierra tu ronda", "Puede cerrar tu posición"] },
                  { label: "Ganancia máxima", cells: ["Fija: $1.00 por predicción", "Sin tope fijo"] },
                ]
          }
        />
      </div>
      <p>
        {bilingual(
          "En la práctica, las plataformas de apalancamiento suelen cerrar la posición un poco antes de que el margen llegue a cero, y muchas cobran un costo periódico por mantenerla abierta. En las cuentas de margen tradicionales, la firma puede vender tus activos sin avisarte para cubrir el faltante. ",
          "In practice, leverage platforms usually close the position slightly before the margin reaches zero, and many charge a recurring cost to keep it open. In traditional margin accounts, the firm can sell your assets without advance notice to cover a shortfall. ",
        )}
        <Cite n={4} />
      </p>
      <h2>{bilingual("Dónde está realmente el riesgo", "Where the risk really is")}</h2>
      <p>
        {bilingual(
          "La ronda de predicción tiene dos ventajas de diseño: sabes desde el principio cuánto es lo máximo que puedes perder y un salto momentáneo del precio no te saca antes de tiempo. Solo importa dónde termina el precio.",
          "A prediction round has two design advantages: you know from the start the most you can lose, and a momentary price spike does not take you out early. Only where the price ends matters.",
        )}
      </p>
      <p>
        {bilingual(
          "Pero también tiene límites claros. Tu ganancia está topada, no hay segunda oportunidad cuando la ronda termina y, si eliges el lado favorito, pagas más y cobras menos. Con apalancamiento puedes tener razón sobre la dirección y aun así perder por el camino; en una ronda puedes tener razón durante cuatro minutos y perder en el último.",
          "It also has clear limits. Your gain is capped, there is no second chance once the round ends and, if you pick the favorite side, you pay more and collect less. With leverage you can be right about direction and still lose along the way; in a round you can be right for four minutes and lose in the last one.",
        )}
      </p>
      <Callout>
        {bilingual(
          "Conocer tu pérdida máxima no es lo mismo que correr poco riesgo. Una ronda de 5 minutos puede dejarte en cero en 5 minutos.",
          "Knowing your maximum loss is not the same as taking little risk. A 5-minute round can leave you at zero in 5 minutes.",
        )}
      </Callout>
      <h2>{bilingual("Lo que dicen los reguladores", "What regulators say")}</h2>
      <p>
        {bilingual(
          "Ninguno de los dos productos se considera de bajo riesgo. En 2018, el regulador europeo ESMA informó que entre 74% y 89% de las cuentas minoristas perdían dinero con contratos por diferencia (una forma común de operar con apalancamiento) y limitó el apalancamiento permitido. En la misma decisión prohibió vender opciones binarias a inversores minoristas en la Unión Europea, tras encontrar pérdidas consistentes en esas cuentas. ",
          "Neither product is considered low risk. In 2018, the European regulator ESMA reported that 74% to 89% of retail accounts lost money on contracts for difference (a common way to trade with leverage) and limited the leverage allowed. In the same decision it prohibited selling binary options to retail investors in the European Union, after finding consistent losses in those accounts. ",
        )}
        <Cite n={5} />
      </p>
      <p>
        {bilingual(
          "En Estados Unidos, la CFTC describe los contratos de eventos como instrumentos de sí o no con pago fijo y fecha de cierre, y distingue los mercados regulados de otras plataformas. Las reglas y la disponibilidad cambian según el lugar donde vives: revísalas antes de participar. ",
          "In the United States, the CFTC describes event contracts as yes-or-no instruments with a fixed payout and an expiration, and distinguishes regulated markets from other platforms. Rules and availability vary by where you live: check them before taking part. ",
        )}
        <Cite n={1} />
      </p>
      <h2>{bilingual("Tres preguntas antes de elegir", "Three questions before choosing")}</h2>
      <div className="not-prose my-5">
        <Checklist
          title={bilingual("Respóndelas con calma", "Answer them calmly") as string}
          items={
            en
              ? [
                  "Can I lose this full amount without touching rent, food or my emergency fund?",
                  "Do I understand exactly when and how the result is decided, and what it costs to enter and to collect?",
                  "Have I set a limit for the day before starting, and will I stop when I reach it?",
                ]
              : [
                  "¿Puedo perder este monto completo sin tocar la renta, la comida ni mi fondo de emergencia?",
                  "¿Entiendo exactamente cuándo y cómo se decide el resultado, y cuánto cuesta entrar y cobrar?",
                  "¿Fijé un límite para el día antes de empezar y voy a parar cuando lo alcance?",
                ]
          }
        />
      </div>
      <p>
        {bilingual(
          "Si alguna respuesta es «no», la mejor jugada es no jugar. Y si el precio de Bitcoin te quita el sueño, quizá te sirva más leer sobre ",
          "If any answer is “no,” the best move is not to play. And if Bitcoin’s price keeps you up at night, you may get more from reading about ",
        )}
        <Link to={en ? "/en/blog/bitcoin-fear-and-holding" : "/blog/miedo-caida-bitcoin-holdear"}>
          {bilingual("el miedo a las caídas y la paciencia", "fear of price drops and patience")}
        </Link>
        .
      </p>
      <h2>{bilingual("Cómo funciona en Doble o Nada", "How it works in Double or Nothing")}</h2>
      <p>
        {bilingual(
          "Doble o Nada, la sección de rondas de Bóveda Market, muestra rondas de Sube o Baja sobre Bitcoin, Ethereum y Solana de 5 minutos, 15 minutos y 4 horas. Las rondas vienen de Polymarket; Bóveda Market es la interfaz y nunca juega en tu contra. Participas en dólares, ves cuánto cobrarías antes de confirmar y, mientras la ronda está abierta, puedes salir al precio del momento.",
          "Double or Nothing, Bóveda Market’s rounds section, shows Up or Down rounds on Bitcoin, Ethereum and Solana lasting 5 minutes, 15 minutes and 4 hours. The rounds come from Polymarket; Bóveda Market is the interface and never plays against you. You take part in dollars, see how much you would collect before confirming and, while the round is open, can exit at the current price.",
        )}
      </p>
      <p>
        {bilingual(
          "Entrar y reclamar un premio no tienen comisión de Bóveda Market; pueden aplicar costos de red o proveedores externos. El paso a paso completo está en la ",
          "Entering and claiming a prize carry no Bóveda Market fee; network or third-party costs may apply. The full step-by-step is in the ",
        )}
        <Link to={guide}>{bilingual("guía para jugar Sube o Baja", "guide to playing Up or Down")}</Link>
        {bilingual(", y puedes ", ", and you can ")}
        <Link to="/mercados">{bilingual("ver las rondas en vivo sin registrarte", "watch the live rounds without signing up")}</Link>
        .
      </p>
      <SofiaTip kicker={bilingual("El consejo de Sofía", "Sofía’s tip") as string}>
        {bilingual(
          "Ni las rondas ni el apalancamiento son ahorro. Trátalos como entretenimiento con un presupuesto fijo y mantén aparte el dinero que quieres hacer crecer. Te ayudará repasar ",
          "Neither rounds nor leverage are savings. Treat them as entertainment with a fixed budget and keep the money you want to grow separate. It helps to review ",
        )}
        <Link to={en ? "/en/blog/saving-vs-investing" : "/blog/ahorrar-vs-invertir"}>
          {bilingual("la diferencia entre ahorrar e invertir", "the difference between saving and investing")}
        </Link>
        .
      </SofiaTip>
  <section>
    <h2>{en ? "Frequently asked questions" : "Preguntas frecuentes"}</h2>
    <h3>{en ? "What are prediction markets?" : "¿Qué son los mercados de predicción?"}</h3>
    <p>{en ? "They are markets for contracts on an event’s outcome. In Up or Down rounds, the payout depends on the correct answer under the round’s settlement rules." : "Son mercados de contratos sobre el resultado de un evento. En las rondas de Sube o Baja, el pago depende de la respuesta correcta según las reglas de cierre."}</p>
    <h3>{en ? "Can a prediction round be liquidated before it ends?" : "¿Una ronda de predicción puede liquidarse antes de terminar?"}</h3>
    <p>{en ? "In the rounds described here, a temporary price move does not liquidate your participation for insufficient margin. The outcome is settled at the close; an early exit depends on available prices and liquidity." : "En las rondas descritas aquí, un movimiento temporal del precio no liquida tu participación por falta de margen. El resultado se decide al cierre; salir antes depende del precio y la liquidez disponibles."}</p>
    <h3>{en ? "Can I lose everything I put in?" : "¿Puedo perder todo lo que pongo?"}</h3>
    <p>{en ? "Yes. An incorrect prediction can leave your contract worthless. With leverage, liquidation can also consume your margin; neither product is savings." : "Sí. Una predicción incorrecta puede dejar tu contrato sin valor. Con apalancamiento, la liquidación también puede consumir tu margen; ninguno de los dos es ahorro."}</p>
  </section>
      <h2>{bilingual("Fuentes y alcance", "Sources and scope")}</h2>
      <ol>
        {SOURCES.map(([es, english, href]) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {en ? english : es}
            </a>
          </li>
        ))}
      </ol>
      <p className="text-sm">
        {bilingual(
          "Contenido educativo con ejemplos ilustrativos; no son precios en vivo ni una recomendación. Puedes perder todo lo que juegas en una ronda. No es asesoría financiera, legal ni contributiva.",
          "Educational content with illustrative examples; these are not live prices or a recommendation. You can lose everything you play in a round. This is not financial, legal or tax advice.",
        )}
      </p>
    </>
  );
}
