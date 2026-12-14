import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/reservas-bitcoin-gobiernos-empresas-personal";
const SOURCES = [
  [
    "Casa Blanca: orden ejecutiva de la reserva, 6 de marzo de 2025",
    "White House: reserve executive order, March 6, 2025",
    "https://www.whitehouse.gov/presidential-actions/2025/03/establishment-of-the-strategic-bitcoin-reserve-and-united-states-digital-asset-stockpile/",
  ],
  [
    "Congress.gov: acciones del BITCOIN Act (S.954)",
    "Congress.gov: BITCOIN Act (S.954) actions",
    "https://www.congress.gov/bill/119th-congress/senate-bill/954/all-actions",
  ],
  [
    "Casa Blanca: firma del GENIUS Act, 18 de julio de 2025",
    "White House: GENIUS Act signing, July 18, 2025",
    "https://www.whitehouse.gov/briefings-statements/2025/07/the-president-signed-into-law-s-1582/",
  ],
  [
    "FMI: preguntas sobre el programa de El Salvador",
    "IMF: El Salvador program questions",
    "https://www.imf.org/en/countries/slv/faq-eff",
  ],
  [
    "Bitdeer y DHI: alianza de minería en Bután, 3 de mayo de 2023",
    "Bitdeer and DHI: Bhutan mining partnership, May 3, 2023",
    "https://ir.bitdeer.com/news-releases/news-release-details/bitdeer-and-druk-holding-investments-jointly-develop-green",
  ],
  [
    "Gelephu: anuncio de reservas de activos digitales, 8 de enero de 2025",
    "Gelephu: digital asset reserves announcement, January 8, 2025",
    "https://gmc.bt/news/gmc-pioneers-adoption-of-bitcoin-and-other-digital-assets-as-sars-strategic-reserves_7jyzt",
  ],
  [
    "Strategy: registro de Bitcoin y reportes fechados",
    "Strategy: Bitcoin ledger and dated reports",
    "https://www.strategy.com/ledger",
  ],
  [
    "Metaplanet: plan de tesorería 2025–2027",
    "Metaplanet: 2025–2027 treasury plan",
    "https://metaplanet.jp/media-resources/en/34f1c60d-801a-4005-8ef9-6bc20955f295/2025-2027-bitcoin-plan-20250610T144043295Z.pdf",
  ],
  [
    "SEC: anuncio de tenencias de Bitmine, 28 de septiembre de 2026",
    "SEC: Bitmine holdings announcement, September 28, 2026",
    "https://www.sec.gov/Archives/edgar/data/1829311/000149315226044459/ex99-1.htm",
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
  const t = (es: ReactNode, english: ReactNode) => (en ? english : es);
  return (
    <>
      <p className="text-lg font-medium">
        {t(
          "Sí, hay gobiernos y empresas que mantienen Bitcoin como reserva. Pero eso no significa que debas copiar su balance ni que tu dinero esté protegido de las caídas. La lección útil es otra: definir qué dinero necesitas hoy, qué puedes reservar a largo plazo y qué riesgos estás dispuesto a asumir.",
          "Yes, some governments and companies hold Bitcoin as a reserve. That does not mean you should copy their balance sheets or that your money is protected from price drops. The useful lesson is different: decide what money you need today, what you can set aside for the long term and which risks you can tolerate.",
        )}
      </p>
      <p className="text-sm text-muted-foreground">
        {t(
          "Verificación editorial: 14 de diciembre de 2026. Los ejemplos tienen fechas y fuentes; no son un ranking en tiempo real. Fórmula editorial: PAS (problema, agitación y solución).",
          "Editorial verification: December 14, 2026. Examples have dates and sources; this is not a live ranking. Editorial framework: PAS (problem, agitation and solution).",
        )}
      </p>
      <h2>
        {t(
          "El problema: confundir un titular político con un plan de ahorro",
          "The problem: confusing political headlines with a savings plan",
        )}
      </h2>
      <p>
        {t(
          "Cuando un presidente habla de una reserva estratégica o una empresa compra miles de monedas, es fácil sentir que llegaste tarde. Sin embargo, la atención institucional no elimina la volatilidad. Bitcoin puede caer con fuerza, incluso mientras una entidad importante lo acumula. Su límite de emisión de 21 millones no garantiza su precio ni su poder adquisitivo.",
          "When a president talks about a strategic reserve or a company buys thousands of coins, it is easy to feel late. Institutional attention does not remove volatility, however. Bitcoin can fall sharply even while a major institution accumulates it. Its 21-million issuance limit does not guarantee its price or purchasing power.",
        )}
      </p>
      <p>
        {t(
          "Una reserva personal no empieza con una predicción. Empieza con una decisión sobre tu tiempo y tu acceso al dinero. Si estás empezando, lee ",
          "A personal reserve starts with a decision about time and access to money, not a prediction. If you are beginning, read ",
        )}
        <Link
          to={
            en
              ? "/en/blog/bitcoin-without-crypto-know-how-reserve-from-20"
              : "/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20"
          }
        >
          {t("cómo pensar una reserva desde $20", "how to consider a reserve from $20")}
        </Link>
        .
      </p>
      <h2>
        {t(
          "Estados Unidos: qué existe y qué sigue siendo propuesta",
          "United States: what exists and what remains a proposal",
        )}
      </h2>
      <Checklist
        title={
          t(
            "Tres noticias que no significan lo mismo",
            "Three developments that do not mean the same thing",
          ) as string
        }
        items={
          en
            ? [
                "Executive order, March 6, 2025: establishes a Strategic Bitcoin Reserve and a separate stockpile for other digital assets.",
                "BITCOIN Act of 2025 (S.954): the congressional record consulted still lists it as introduced and referred to committee, not enacted.",
                "GENIUS Act, signed July 18, 2025: a law regulating payment stablecoins, not a mandate to buy Bitcoin for every citizen.",
              ]
            : [
                "Orden ejecutiva del 6 de marzo de 2025: establece una Reserva Estratégica de Bitcoin y un inventario separado para otros activos digitales.",
                "BITCOIN Act de 2025 (S.954): el registro del Congreso consultado lo mantiene presentado y referido a comité; no aprobado como ley.",
                "GENIUS Act, firmado el 18 de julio de 2025: ley que regula stablecoins de pago, no un mandato para comprar Bitcoin para cada ciudadano.",
              ]
        }
      />
      <p>
        {t(
          "La orden de Donald Trump capitaliza la reserva inicialmente con Bitcoin decomisado de forma definitiva. Indica que el Bitcoin depositado en ella no se venda y permite desarrollar estrategias de adquisición adicionales sin costo incremental para los contribuyentes. Eso no equivale a confirmar compras nuevas ni a prometer una cantidad específica. El inventario de otros activos tiene reglas distintas, incluida la posibilidad de ventas. ",
          "Donald Trump’s order initially capitalizes the reserve with finally forfeited Bitcoin. It says Bitcoin deposited into it should not be sold and allows development of additional acquisition strategies without incremental taxpayer costs. That does not confirm new purchases or promise a specific quantity. The other-asset stockpile has different rules, including possible sales. ",
        )}
        <Cite n={1} />
      </p>
      <p>
        {t(
          "La propuesta de Cynthia Lummis pertenece a otro proceso: el legislativo. No debe anunciarse como una compra ya ejecutada. Y la firma del GENIUS Act no convierte a Bitcoin, las stablecoins o una bóveda inteligente en productos garantizados por el gobierno. ",
          "Cynthia Lummis’s proposal belongs to a different process: legislation. It should not be described as an executed purchase. Nor does the GENIUS Act signing make Bitcoin, stablecoins or a smart vault government-guaranteed products. ",
        )}
        <Cite n={2} /> <Cite n={3} />
      </p>
      <h2>
        {t(
          "Países y entidades públicas: tres modelos diferentes",
          "Countries and public entities: three different models",
        )}
      </h2>
      <div className="not-prose my-5 grid gap-3 sm:grid-cols-3">
        {[
          [
            t("Estados Unidos", "United States"),
            t("Reserva por orden ejecutiva", "Reserve by executive order"),
            t(
              "Parte de activos decomisados; no todas las tenencias públicas son compras de inversión.",
              "Starts with forfeited assets; not every public holding is an investment purchase.",
            ),
          ],
          [
            t("El Salvador", "El Salvador"),
            t("Tenencias públicas y cambios legales", "Public holdings and legal changes"),
            t(
              "La adopción de 2021 no debe confundirse con las condiciones vigentes del programa del FMI.",
              "The 2021 adoption should not be confused with current IMF program conditions.",
            ),
          ],
          [
            t("Bután / Gelephu", "Bhutan / Gelephu"),
            t("Minería y anuncio regional", "Mining and regional announcement"),
            t(
              "La actividad estatal de minería y la propuesta regional de varios activos son casos distintos.",
              "State mining activity and a regional multi-asset proposal are distinct cases.",
            ),
          ],
        ].map(([name, label, detail], i) => (
          <section key={i} className="rounded-2xl border border-border bg-card p-4 text-foreground">
            <h3 className="text-base font-bold">{name}</h3>
            <p className="mt-2 text-sm font-semibold text-primary">{label}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{detail}</p>
          </section>
        ))}
      </div>
      <p>
        {t(
          "El Salvador es un referente de adopción pública de Bitcoin, pero el FMI documenta cambios en su marco legal y restricciones para reducir riesgos del sector público. No damos por confirmada una compra diaria con dinero público ni repetimos una cifra antigua de monedas como si fuera actual. ",
          "El Salvador is a reference point for public Bitcoin adoption, but the IMF documents changes to its legal framework and restrictions intended to reduce public-sector risks. We do not assume daily purchases with public money or present an old coin count as current. ",
        )}
        <Cite n={4} />
      </p>
      <p>
        {t(
          "En Bután, DHI —el brazo comercial del gobierno— y Bitdeer anunciaron en 2023 una alianza de minería. Por separado, Gelephu Mindfulness City anunció en enero de 2025 la intención de reconocer Bitcoin, Ether y BNB en sus reservas estratégicas. Un anuncio regional no demuestra cuánto se compró ni constituye automáticamente una política idéntica para todo el país. ",
          "In Bhutan, DHI—the government’s commercial arm—and Bitdeer announced a mining partnership in 2023. Separately, Gelephu Mindfulness City announced in January 2025 its intention to recognize Bitcoin, Ether and BNB in strategic reserves. A regional announcement does not prove how much was purchased or automatically establish an identical nationwide policy. ",
        )}
        <Cite n={5} /> <Cite n={6} />
      </p>
      <Callout>
        {t(
          "Tener activos incautados, minar monedas, aprobar una reserva y comprar para invertir son cuatro cosas diferentes. Tampoco un fondo cotizado equivale a que su gestora conserve todas esas monedas como reserva propia.",
          "Holding seized assets, mining coins, approving a reserve and buying as an investment are four different things. An exchange-traded fund also does not mean its manager holds all those coins as its own corporate reserve.",
        )}
      </Callout>
      <h2>
        {t(
          "Empresas privadas: Bitcoin no es el único activo",
          "Private companies: Bitcoin is not the only asset",
        )}
      </h2>
      <p>
        {t(
          "Aquí hablamos de empresas del sector privado, incluidas compañías cotizadas en bolsa; no exclusivamente empresas de capital cerrado.",
          "Here, private-sector companies include publicly traded companies, not only privately held businesses.",
        )}
      </p>
      <ul>
        <li>
          <strong>Strategy.</strong>{" "}
          {t(
            "La compañía antes llamada MicroStrategy, asociada a Michael Saylor, publica un registro de compras y ventas de Bitcoin. Su registro reporta 853,000 BTC al 7 de diciembre de 2026: una fotografía fechada, no una cifra que se actualice dentro de este artículo. Su financiación empresarial no es un modelo para endeudar a una familia. ",
            "The company formerly called MicroStrategy, associated with Michael Saylor, publishes a ledger of Bitcoin purchases and sales. It reports 853,000 BTC as of December 7, 2026: a dated snapshot, not a number updated inside this article. Its corporate financing is not a model for putting a household into debt. ",
          )}
          <Cite n={7} />
        </li>
        <li>
          <strong>Metaplanet.</strong>{" "}
          {t(
            "La empresa japonesa presenta Bitcoin como estrategia de tesorería. Su plan 2025–2027 utiliza los mercados de capitales para aumentar sus tenencias. Sus objetivos son proyecciones, no monedas ya adquiridas ni garantías de rentabilidad. ",
            "The Japanese company presents Bitcoin as a treasury strategy. Its 2025–2027 plan uses capital markets to increase holdings. Targets are projections, not coins already acquired or guaranteed returns. ",
          )}
          <Cite n={8} />
        </li>
        <li>
          <strong>Bitmine.</strong>{" "}
          {t(
            "Su comunicado presentado ante la SEC el 28 de septiembre de 2026 reportó 6,001,302 ETH y 213 BTC al día anterior. Es un ejemplo de tesorería centrada en Ether, con riesgos distintos de Bitcoin. El comunicado empresarial no equivale a un aval de la SEC. ",
            "Its announcement filed with the SEC on September 28, 2026 reported 6,001,302 ETH and 213 BTC as of the previous day. It illustrates an Ether-focused treasury, with risks different from Bitcoin. A company announcement is not SEC endorsement. ",
          )}
          <Cite n={9} />
        </li>
      </ul>
      <p>
        {t(
          "Las declaraciones de presidentes, legisladores y empresarios ayudan a entender sus prioridades, no a predecir tu resultado. Saylor defiende una estrategia empresarial; Lummis propone legislación; Trump firma una orden. Ninguno de esos actos reemplaza tu presupuesto, tu horizonte o tu tolerancia a pérdidas.",
          "Statements by presidents, lawmakers and business leaders help explain their priorities, not predict your outcome. Saylor advocates a corporate strategy; Lummis proposes legislation; Trump signs an order. None replaces your budget, time horizon or loss tolerance.",
        )}
      </p>
      <h2>
        {t(
          "La agitación: tu reserva tiene que servirte a ti",
          "The agitation: your reserve needs to serve you",
        )}
      </h2>
      <p>
        {t(
          "Un gobierno tiene fuentes de ingresos y obligaciones distintas de las tuyas. Una empresa puede emitir acciones o deuda. Tú necesitas pagar vivienda, comida y emergencias. Copiar su concentración en un activo puede dejarte obligado a vender justo después de una caída.",
          "A government has income sources and obligations different from yours. A company can issue shares or debt. You need to pay for housing, food and emergencies. Copying their concentration in one asset could force you to sell immediately after a price drop.",
        )}
      </p>
      <p>
        {t(
          "Por eso, una reserva de Bitcoin es una posible parte del ahorro a largo plazo, no un sustituto automático del fondo de emergencia. Compara también ",
          "That is why a Bitcoin reserve is a possible part of long-term savings, not an automatic substitute for an emergency fund. Also compare ",
        )}
        <Link
          to={
            en
              ? "/en/blog/401k-blackout-retirement-savings"
              : "/blog/plan-401k-bloqueado-retiro-puerto-rico"
          }
        >
          {t("los riesgos de acceso al dinero de retiro", "retirement money access risks")}
        </Link>
        {t(" y ", " and ")}
        <Link
          to={
            en
              ? "/en/blog/save-in-bitcoin-or-digital-dollars"
              : "/blog/ahorrar-en-bitcoin-o-dolares-digitales"
          }
        >
          {t("ahorrar en Bitcoin o en dólares digitales", "saving in Bitcoin or digital dollars")}
        </Link>
        .
      </p>
      <h2>
        {t(
          "La solución: tres decisiones antes de empezar",
          "The solution: three decisions before starting",
        )}
      </h2>
      <Checklist
        title={t("Tu plan, no el de Wall Street", "Your plan, not Wall Street’s") as string}
        items={
          en
            ? [
                "Separate essential spending and emergency cash. Do not commit money you will need soon, and assess expensive debt first.",
                "Set a modest amount and a time horizon. Regular contributions can spread entry prices, but do not prevent losses or guarantee a better average.",
                "Choose custody and an exit plan. Understand recovery, fees, tax obligations and how you would regain access if an app disappeared.",
              ]
            : [
                "Separa gastos esenciales y dinero de emergencia. No comprometas dinero que necesitarás pronto y evalúa primero las deudas costosas.",
                "Define una cantidad moderada y un horizonte. Las aportaciones periódicas pueden repartir precios de entrada, pero no evitan pérdidas ni garantizan un mejor promedio.",
                "Escoge custodia y un plan de salida. Entiende recuperación, costos, obligaciones contributivas y cómo recuperarías el acceso si desapareciera una aplicación.",
              ]
        }
      />
      <p>
        {t(
          "No existe un porcentaje de Bitcoin apropiado para todo el mundo. En Puerto Rico, como en cualquier lugar, tu situación contributiva y tus gastos cuentan más que una frase viral. Para seguridad, revisa ",
          "There is no Bitcoin allocation suitable for everyone. In Puerto Rico, as anywhere else, your tax situation and expenses matter more than a viral phrase. For security, review ",
        )}
        <Link
          to={
            en
              ? "/en/blog/can-bitcoin-be-confiscated-seized-jewelry-quantum-computers"
              : "/blog/pueden-confiscar-tu-bitcoin-prendas-computadoras-cuanticas"
          }
        >
          {t(
            "qué significa realmente la autocustodia frente a una incautación",
            "what self-custody actually means in relation to seizure",
          )}
        </Link>
        .
      </p>
      <h2>
        {t(
          "Tener Bitcoin y abrir una bóveda inteligente no son lo mismo",
          "Holding Bitcoin and opening a smart vault are not the same",
        )}
      </h2>
      <p>
        {t(
          "Bitcoin por sí solo no paga intereses. En Bóveda Market, la Bóveda Bitcoin conecta con un pool de liquidez que utiliza cbBTC —una representación de Bitcoin emitida por Coinbase— y dólares digitales. Los intercambios del pool pueden generar intereses variables; la composición de tu posición cambia y no replica simplemente guardar Bitcoin nativo.",
          "Bitcoin itself does not pay interest. In Bóveda Market, the Bitcoin Vault connects to a liquidity pool using cbBTC—a Bitcoin representation issued by Coinbase—and digital dollars. Pool trades can generate variable interest; your position’s composition changes and does not simply replicate holding native Bitcoin.",
        )}
      </p>
      <p>
        {t(
          "Bóveda Market es la interfaz, no el dueño del pool ni una garantía del capital. A la caída del precio se suman riesgos de contratos, liquidez, pérdida impermanente y del emisor de cbBTC. El mantenimiento autorizado no elimina esos riesgos. Antes de decidir, lee ",
          "Bóveda Market is the interface, not the pool’s owner or a capital guarantee. In addition to price drops, risks include smart contracts, liquidity, impermanent loss and the cbBTC issuer. Authorized maintenance does not eliminate these risks. Before deciding, read ",
        )}
        <Link to={en ? "/en/blog/how-bitcoin-vault-works" : "/blog/como-funciona-boveda-bitcoin"}>
          {t("cómo funciona la Bóveda Bitcoin por dentro", "how the Bitcoin Vault works")}
        </Link>
        .
      </p>
      <SofiaTip kicker={t("El consejo de Sofía", "Sofía’s tip") as string}>
        {t(
          "No necesitas competir con un país ni una empresa. Una buena reserva es la que entiendes, puedes sostener y no te obliga a sacrificar tus necesidades. La decisión de no invertir también merece respeto.",
          "You do not need to compete with a country or company. A sound reserve is one you understand, can maintain and that does not force you to sacrifice your needs. Choosing not to invest also deserves respect.",
        )}
      </SofiaTip>
      <p>
        {t(
          "Si este enfoque encaja contigo, explora ",
          "If this approach fits your needs, explore ",
        )}
        <Link to={en ? "/en/bitcoin-savings" : "/ahorro-bitcoin"}>
          {t("el plan de ahorro en Bitcoin", "the Bitcoin savings plan")}
        </Link>
        {t(
          " y revisa los riesgos antes de autorizar cualquier movimiento.",
          " and review the risks before authorizing any transaction.",
        )}
      </p>
      <h2>{t("Fuentes y alcance", "Sources and scope")}</h2>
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
        {t(
          "Selección educativa, no lista exhaustiva de países o empresas. Los anuncios, las normas y las tenencias pueden cambiar. No es asesoría financiera, legal ni contributiva, y no promete protección contra inflación, confiscación o pérdidas.",
          "Educational selection, not an exhaustive list of countries or companies. Announcements, rules and holdings can change. This is not financial, legal or tax advice and does not promise protection against inflation, seizure or losses.",
        )}
      </p>
    </>
  );
}
