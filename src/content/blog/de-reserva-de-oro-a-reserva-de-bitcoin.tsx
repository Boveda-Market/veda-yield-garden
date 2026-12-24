import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const P = "/blog/de-reserva-de-oro-a-reserva-de-bitcoin";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "For decades, nations backed their currencies with gold locked in reinforced vaults. Today, with groceries and the electricity bill costing more, the conversation has moved to a new reserve: Bitcoin." : "Durante décadas, los países respaldaban sus monedas con oro guardado en cámaras blindadas. Hoy, con la compra del supermercado y el recibo de la luz más caros, el debate se ha movido a una nueva reserva: Bitcoin."}</strong></p>
  <Button asChild variant="outline" className="min-h-11"><Link to="/app">{en ? "Explore the Bitcoin Vault" : "Explorar la Bóveda Bitcoin"}<ArrowRight aria-hidden /></Link></Button>

  <h2>{en ? "The day money lost its gold backing" : "El día en que el dinero dejó de estar respaldado por oro"}</h2>
  <p>{en ? "Until August 15, 1971, foreign governments could exchange U.S. dollars for gold at a fixed price. That day, President Richard Nixon suspended that convertibility. Since then, the dollar has been fiat money: its value rests on trust in the institutions that manage it, not on metal in a vault." : "Hasta el 15 de agosto de 1971, los gobiernos extranjeros podían cambiar dólares estadounidenses por oro a un precio fijo. Ese día, el presidente Richard Nixon suspendió esa convertibilidad. Desde entonces, el dólar es dinero fiduciario: su valor descansa en la confianza en las instituciones que lo administran, no en un metal guardado en una bóveda."} <a href="https://history.state.gov/milestones/1969-1976/nixon-shock" target="_blank" rel="noopener noreferrer">{en ? "U.S. Department of State, Office of the Historian" : "Oficina del Historiador del Departamento de Estado"}</a>.</p>
  <p>{en ? "The practical effect: over time, each dollar tends to buy a little less. You notice it when the same items at the colmado or the pharmacy cost more while your paycheck stays the same." : "¿El efecto práctico? Con el tiempo, cada dólar tiende a comprar un poco menos. Lo notas cuando lo mismo de siempre en el colmado o la farmacia cuesta más y el cheque de la quincena sigue igual."} <a href="https://www.bls.gov/cpi/" target="_blank" rel="noopener noreferrer">{en ? "BLS consumer price index" : "Índice de precios al consumidor (BLS)"}</a>.</p>

  <h2>{en ? "Why Bitcoin is compared to gold" : "¿Por qué se compara Bitcoin con el oro?"}</h2>
  <p>{en ? "Gold became a historical refuge because nature limits it: mining an ounce takes machinery, time and money. Bitcoin follows a similar logic, enforced by its code:" : "El oro se convirtió en refugio histórico porque la naturaleza lo limita: sacar una onza de la tierra cuesta maquinaria, tiempo y dinero. Bitcoin sigue una lógica parecida, impuesta por su código:"}</p>
  <ul>
    <li>{en ? "A maximum of 21 million bitcoins. Changing that limit would require broad agreement across the network, not a single company's or government's decision." : "Un máximo de 21 millones de bitcoins. Cambiar ese límite requeriría un acuerdo amplio de la red, no la decisión de una sola empresa o gobierno."}</li>
    <li>{en ? "Public records: anyone with internet access can check its transactions and issuance, while auditing a country's gold requires access to vaults ordinary citizens never see." : "Registros públicos: cualquiera con internet puede verificar sus transacciones y su emisión, mientras que auditar el oro de un país exige entrar a bóvedas que un ciudadano común nunca ve."}</li>
    <li>{en ? "Divisible: one bitcoin splits into 100 million satoshis, so you can start with $20." : "Divisible: un bitcoin se divide en 100 millones de satoshis, así que puedes empezar con $20."} <a href="https://bitcoin.org/en/faq" target="_blank" rel="noopener noreferrer">Bitcoin.org</a>.</li>
  </ul>
  <p>{en ? "Being compared to gold does not make Bitcoin stable: its price can drop sharply in days or weeks." : "Que se compare con el oro no lo hace estable: su precio puede caer con fuerza en días o semanas."}</p>

  <h2>{en ? "Physical gold, tokenized gold and Bitcoin: what changes?" : "Oro físico, oro digital y Bitcoin: ¿qué cambia?"}</h2>
  <p>{en ? "Digital gold can mean different products. Tokenized gold is a digital token that represents physical gold held by an issuer or custodian. For example, PAX Gold represents allocated gold; the backing and redemption terms depend on the product." : "Oro digital puede referirse a distintos productos. El oro tokenizado es un token digital que representa oro físico guardado por un emisor o custodio. Por ejemplo, PAX Gold representa oro asignado; el respaldo y las condiciones de canje dependen del producto."} <a href="https://www.paxos.com/assets/paxg" target="_blank" rel="noopener noreferrer">{en ? "PAX Gold documentation" : "Documentación de PAX Gold"}</a>.</p>
  <ul>
    <li>{en ? "Physical gold: you hold the metal or pay someone to store it; buying, selling and transport have costs." : "Oro físico: conservas el metal o pagas por almacenarlo; comprar, vender y transportarlo tiene costos."}</li>
    <li>{en ? "Tokenized gold: you can hold fractions digitally, but depend on the issuer, physical custody, proof of reserves and redemption rules, in addition to technical risks." : "Oro tokenizado: puedes conservar fracciones digitales, pero dependes del emisor, la custodia física, las pruebas de reservas y las reglas de canje, además de los riesgos técnicos."}</li>
    <li>{en ? "Bitcoin: it does not represent gold or a claim on stored metal. Its supply follows network rules and its market price can fluctuate sharply." : "Bitcoin: no representa oro ni un derecho sobre metal guardado. Su emisión sigue las reglas de la red y su precio de mercado puede fluctuar con fuerza."}</li>
  </ul>
  <p>{en ? "Holding any of these assets does not generate income by itself. Bóveda Market currently offers the Bitcoin Vault using cbBTC; tokenized assets such as gold are part of the roadmap, not an available gold vault." : "Guardar cualquiera de estos activos no genera rendimiento por sí solo. Bóveda Market ofrece actualmente la Bóveda Bitcoin con cbBTC; los activos tokenizados como el oro forman parte de la hoja de ruta, no de una bóveda de oro disponible."}</p>

  <h2>{en ? "Dollars, gold and Bitcoin side by side" : "Dólar, oro y Bitcoin lado a lado"}</h2>
  <CompareTable cols={en ? ["Dollar", "Physical gold", "Bitcoin"] : ["Dólar", "Oro físico", "Bitcoin"]} rows={en ? [
    { label: "Supply", cells: ["Set by monetary policy", "Physically scarce", "Capped at 21 million"] },
    { label: "Custody", cells: ["Bank, cooperative or cash", "Safe or paid storage", "Your own digital wallet"] },
    { label: "Divisibility", cells: ["Down to cents", "Hard to split", "Up to 8 decimals"] },
    { label: "Main risk", cells: ["Losing purchasing power", "Storage costs and dealer spreads", "Sharp price swings"] },
    { label: "Interest", cells: ["Depends on the account", "None while stored", "None while held; possible in a liquidity vault, with added risks"] },
  ] : [
    { label: "Emisión", cells: ["Según la política monetaria", "Físicamente escaso", "Límite de 21 millones"] },
    { label: "Custodia", cells: ["Banco, cooperativa o efectivo", "Caja fuerte o almacenaje pagado", "Tu propia billetera digital"] },
    { label: "Divisibilidad", cells: ["Hasta centavos", "Difícil de dividir", "Hasta 8 decimales"] },
    { label: "Riesgo principal", cells: ["Pérdida de poder de compra", "Costo de almacenaje y márgenes de compra/venta", "Cambios bruscos de precio"] },
    { label: "Intereses", cells: ["Depende de la cuenta", "Ninguno por estar guardado", "Ninguno por guardarlo; posibles en una bóveda de liquidez, con riesgos adicionales"] },
  ]} />
  <p>{en ? <>Compare your bank's rate with the <a href="https://www.fdic.gov/resources/bankers/national-rates/" target="_blank" rel="noopener noreferrer">FDIC national average rates</a>.</> : <>Compara la tasa de tu banco con las <a href="https://www.fdic.gov/resources/bankers/national-rates/" target="_blank" rel="noopener noreferrer">tasas promedio nacionales de la FDIC</a>.</>}</p>

  <h2>{en ? "Holding is not the same as putting it to work" : "Guardar no es lo mismo que poner a trabajar"}</h2>
  <p>{en ? "Gold in a drawer and Bitcoin in a cold wallet share one thing: they sit still. If the price rises you gain value; if it falls you lose it; but the amount you hold does not grow on its own." : "El oro en una gaveta y el Bitcoin en una billetera fría tienen algo en común: están quietos. Si el precio sube, ganas valor; si baja, pierdes; pero la cantidad que tienes no crece por sí sola."}</p>
  <p>{en ? "You can keep your reserve untouched. Or you can place part of it in the Bitcoin Vault, which facilitates exchanges between Bitcoin and digital dollars and receives a variable share of each exchange's fee, while your wallet keeps control of the position." : "Puedes dejar tu reserva intacta. O puedes poner una parte en la Bóveda Bitcoin, que facilita intercambios entre Bitcoin y dólares digitales y recibe una parte variable del cargo de cada intercambio, mientras tu billetera conserva el control de la posición."}</p>
  {en ? <p>Want to start without the tech headaches? Read <Link to="/en/blog/bitcoin-without-crypto-know-how-reserve-from-20">how to build your Bitcoin reserve from $20 without crypto know-how</Link>.</p> : <p>¿Quieres empezar sin enredos? Lee <Link to="/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20">cómo crear tu reserva de Bitcoin desde $20 sin saber de cripto</Link>.</p>}
  <Callout>{en ? "The Bitcoin Vault uses Coinbase Bitcoin (cbBTC), backed by BTC in Coinbase's custody, not native BTC. Your mix of Bitcoin and dollars changes with the price, earnings may be zero, and your vault can be worth less than simply holding. There is no FDIC or COSSEC insurance." : "La Bóveda Bitcoin usa Coinbase Bitcoin (cbBTC), respaldado por BTC bajo custodia de Coinbase, no BTC nativo. Tu mezcla de Bitcoin y dólares cambia con el precio, las ganancias pueden ser cero y tu bóveda puede valer menos que simplemente guardar. No tiene seguro de la FDIC ni de COSSEC."}</Callout>
  <SofiaTip kicker={en ? "Sofía's take" : "El consejo de Sofía"}>{en ? "Before any reserve, your emergency fund comes first. Rent, the weekly groceries and the car deductible belong in your bank, cooperative or ATH Móvil, ready to use. A strategic reserve is built with money you won't need tomorrow." : "Antes de cualquier reserva, primero tu fondo de emergencias. El alquiler, la compra de la semana y el deducible del carro van en tu banco, cooperativa o ATH Móvil, listos para usar. La reserva estratégica se construye con el dinero que no vas a necesitar mañana."}</SofiaTip>

  <h2>{en ? "Start your personal reserve in 3 steps" : "Empieza tu reserva personal en 3 pasos"}</h2>
  <Checklist title={en ? "Your reserve, your rules" : "Tu reserva, tus reglas"} items={en ? [
    "Set aside only money you won't need for this month's expenses.",
    "Start small: $20 is enough; you don't need a whole coin. The operations reserve reduces what is invested.",
    "Decide whether to just hold or put part of it to work in the Bitcoin Vault, and review the live quote before confirming.",
  ] : [
    "Separa solo dinero que no necesitas para los gastos del mes.",
    "Empieza en pequeño: con $20 basta; no necesitas una moneda entera. La reserva de operaciones reduce lo invertido.",
    "Decide si solo guardar o poner una parte a trabajar en la Bóveda Bitcoin, y revisa la cotización actual antes de confirmar.",
  ]} />
  <p>{en ? <>Your way in: <Link to="/en/guides/how-to-bring-bitcoin">how to bring Bitcoin</Link>. Your way out: <Link to="/en/guides/get-bitcoin-back">how to exit and recover Bitcoin</Link> or <Link to="/en/blog/withdraw-bitcoin-to-cash-app">withdraw to Cash App</Link>.</> : <>Tu entrada: <Link to="/guias/como-traer-bitcoin">cómo traer Bitcoin</Link>. Tu salida: <Link to="/guias/salir-y-recuperar-bitcoin">cómo salir y recuperar Bitcoin</Link> o <Link to="/blog/retirar-bitcoin-a-cash-app">retirar a Cash App</Link>.</>}</p>
  <p>{en ? <>Keep reading: <Link to="/en/blog/strategic-bitcoin-reserve-start-from-20">start your own strategic reserve from $20</Link>, <Link to="/en/blog/earn-interest-on-bitcoin">how to earn interest on your Bitcoin</Link> and <Link to="/en/blog/high-yield-savings-puerto-rico">high-yield savings in Puerto Rico</Link>.</> : <>Sigue leyendo: <Link to="/blog/reserva-estrategica-bitcoin-desde-20-dolares">crea tu propia reserva estratégica desde $20</Link>, <Link to="/blog/generar-intereses-con-bitcoin">cómo generar intereses con tus Bitcoin</Link> y <Link to="/blog/cuentas-alto-rendimiento-puerto-rico">cuentas de alto rendimiento en Puerto Rico</Link>.</>}</p>
  <p>{en ? <>To understand where liquidity income comes from, read <Link to="/en/blog/how-boveda-generates-usdc-yield">how Bóveda generates yield with USDC</Link>.</> : <>Para entender de dónde sale el rendimiento al aportar liquidez, lee <Link to="/blog/como-boveda-genera-rendimiento-usdc">cómo Bóveda genera rendimiento con USDC</Link>.</>}</p>

  <h2>{en ? "Gold and Bitcoin FAQ" : "Preguntas frecuentes sobre oro digital y Bitcoin"}</h2>
  <h3>{en ? "What is digital or tokenized gold?" : "¿Qué es el oro digital o tokenizado?"}</h3>
  <p>{en ? "Digital gold is a broad term. Tokenized gold represents physical gold through a digital token. Check who holds the metal, how backing is verified and what you need to redeem it." : "Oro digital es un término amplio. El oro tokenizado representa oro físico mediante un token digital. Revisa quién guarda el metal, cómo se verifica el respaldo y qué necesitas para canjearlo."}</p>
  <h3>{en ? "Is physical or digital gold better?" : "¿Es mejor comprar oro físico o digital?"}</h3>
  <p>{en ? "It depends on your goal. Physical gold requires storage and can have dealer spreads; tokenized gold makes fractional ownership easier but adds dependence on the issuer and technology. Compare total costs, custody and redemption before choosing." : "Depende de tu objetivo. El oro físico requiere almacenaje y puede tener márgenes de compra y venta; el tokenizado facilita conservar fracciones, pero añade dependencia del emisor y de la tecnología. Compara costos totales, custodia y canje antes de elegir."}</p>
  <h3>{en ? "How does tokenized gold differ from Bitcoin?" : "¿En qué se diferencia el oro tokenizado de Bitcoin?"}</h3>
  <p>{en ? "Tokenized gold relies on physical metal and its custodian. Native Bitcoin has no metal backing or gold issuer; its supply is governed by network rules. Both can lose market value. cbBTC, used in the Bitcoin Vault, is a separate token backed by BTC held by Coinbase." : "El oro tokenizado depende del metal físico y de su custodio. Bitcoin nativo no tiene respaldo en metal ni un emisor de oro; su emisión se rige por las reglas de la red. Ambos pueden perder valor de mercado. cbBTC, utilizado en la Bóveda Bitcoin, es otro token respaldado por BTC custodiado por Coinbase."}</p>
  <Button asChild variant="outline" className="min-h-11"><Link to="/portfolio">{en ? "Explore my personal reserve" : "Explorar mi reserva personal"}<ArrowRight aria-hidden /></Link></Button>
  <p className="text-sm text-muted-foreground">{en ? "Sources: U.S. Department of State Office of the Historian (1971), Bitcoin.org, U.S. Bureau of Labor Statistics, FDIC, Paxos PAX Gold and Coinbase's cbBTC documentation. Educational content, not investment advice." : "Fuentes: Oficina del Historiador del Departamento de Estado (1971), Bitcoin.org, Oficina de Estadísticas Laborales de EE. UU., FDIC, PAX Gold de Paxos y documentación de cbBTC de Coinbase. Contenido educativo, no recomendación de inversión."}</p>
</>; }
