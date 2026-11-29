import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, StatCards } from "@/components/blog-visuals";

const P = "/blog/comprar-casa-puerto-rico";
export const Route = createFileRoute("/blog/comprar-casa-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});

const PPC = "https://www.afv.pr.gov/pronto-pa-tu-casa/";
const PPC_FUNDS = "https://recuperacion.pr.gov/pronto-pa-tu-casa/";
const HBA = "https://www.afv.pr.gov/programa-asistencia-directa-al-comprador-hba/";
const HBA_STATUS = "https://recuperacion.pr.gov/programa-de-asistencia-directa-al-comprador/";
const HOME = "https://www.afv.pr.gov/asistencia-directa-al-comprador/";
const LOANS = "https://www.afv.pr.gov/programa-de-prestamos-afv/";
const HUD = "https://www.hud.gov/hud-clients/Housing-Counseling-Directory";
const VOCERO = "https://www.elvocero.com/actualidad/buscas-comprar-tu-primera-casa-vivienda-ofrece-hasta-60-000-de-ayuda/article_282d8f8b-3b2e-4c53-bf92-8a2499b633c4.html";
const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";
const TRENDS = "https://trends.google.com/trends/explore?geo=PR&q=ayuda%20para%20comprar%20casa";
const S = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Son las nueve de la noche en una cocina de Aguadilla. Una pareja revisa anuncios de casas después de cenar. Ya separaron algunos chavitos, pero entre el alquiler, la compra y el carro, el ahorro avanza despacio. Una casa parece alcanzable hasta que suman el pronto, los gastos de cierre y la mudanza.</p>
  <p>Entonces alguien coge el celular y busca: «ayuda para comprar casa en Puerto Rico». No buscan una lección de inversiones. Quieren saber dónde preguntar, si podrían cualificar y cuánto dinero necesitan tener disponible. La escena es ilustrativa, pero la pregunta es bien real.</p>

  <section><h2>Los titulares hablan de mercados; tu búsqueda habla del pronto</h2>
    <p>En la <S href={YAHOO}>sección de finanzas personales de Yahoo Finanzas</S> abundan las noticias de tasas e inversiones. En <S href={TRENDS}>Google Trends para Puerto Rico</S>, en cambio, la gente escribe cosas como «ayuda para comprar casa». Ese es el contraste: el titular pregunta cuánto puede crecer el dinero; quien busca una casa pregunta cuánto tiene que tener en la mano y dónde puede pedir una mano.</p>
  </section>

  <section><h2>En arroz y habichuelas: buscar ayuda no es tenerla aprobada</h2>
    <p>Hay cuatro cosas distintas, y una página informativa no confirma las cuatro: que un programa <strong>exista</strong>, que <strong>acepte solicitudes</strong>, que <strong>tenga fondos</strong> y que <strong>apruebe tu caso</strong>.</p>
    <p>Un ejemplo real sirve de advertencia: el <S href={HBA}>Programa de Asistencia Directa al Comprador (HBA)</S>, que reparte fondos CDBG-DR, <S href={HBA_STATUS}>cerró su periodo de solicitudes</S>. Quien llega hoy leyendo una publicación antigua puede armar un presupuesto con dinero que ya no se está entregando. El estatus de una solicitud ya hecha se consulta en la página oficial del programa.</p>
    <p>Lo mismo aplica al <S href={PPC}>Pronto Pa&apos; Tu Casa</S>, que se financia con fondos CDBG-MIT: su existencia está documentada, pero la solicitud se mueve por una institución financiera participante y depende de que haya fondos disponibles cuando tú llegues.</p>
  </section>

  <section><h2>Lo que dicen las cifras oficiales</h2>
    <StatCards items={[
      { value: "$45,000", label: "Ayuda máxima para un hogar elegible de ingresos bajos o moderados" },
      { value: "$55,000", label: "Si un miembro del hogar es Personal Esencial de Recuperación" },
      { value: "$5,000", label: "Incentivo extra por comprar en un centro urbano designado" },
      { value: "5 años", label: "Tiempo que debes ocupar la vivienda como residencia principal" },
    ]} />
    <p>Esos números salen de la <S href={PPC}>página del programa Pronto Pa&apos; Tu Casa</S> de la Autoridad para el Financiamiento de la Vivienda (AFV), que administra los fondos CDBG-MIT con una <S href={PPC_FUNDS}>asignación de $100,000,000</S>. El precio de compra no puede exceder los límites actuales de las hipotecas FHA ni el valor de la tasación, y quien acepta la subvención se compromete a ocupar la casa cinco años.</p>
    <p>Para dar contexto del tamaño real: según <S href={VOCERO}>una cobertura de EL VOCERO de agosto de 2026</S>, más de 1,000 familias se habían beneficiado del programa en lo que iba de año, con alrededor de 750 casos aprobados. Son cifras periodísticas, no una promesa de que a ti te vaya a tocar.</p>
  </section>

  <section><h2>Cuatro puertas oficiales para empezar</h2>
    <CompareTable cols={["Qué aporta", "Cómo se pide", "Qué revisar"]} rows={[
      { label: "Pronto Pa&apos; Tu Casa (CDBG-MIT)", cells: ["Hasta $45,000; $55,000 con personal esencial; $5,000 extra en centro urbano", "A través de una institución financiera participante", "Límites de ingreso, curso obligatorio para compradores y ocupación por cinco años"] },
      { label: "Asistencia Directa al Comprador (HBA, CDBG-DR)", cells: ["Hasta $45,000 o $55,000 según el hogar", "Convocatoria cerrada; el estatus se consulta en la página oficial", "Condiciones restrictivas sobre la propiedad por cinco años"] },
      { label: "Asistencia Directa al Comprador (HOME)", cells: ["Subsidio según la necesidad, con un mínimo de $1,000", "Con la institución financiera que escojas", "Ingreso por debajo del 80% del ingreso medio, no tener propiedad a tu nombre y tomar la capacitación de asesoría"] },
      { label: "Vivienda Joven", cells: ["Préstamo garantizado, no una subvención", "Con las instituciones que participan en el programa", "Edad entre 21 y 35, graduación reciente y taller obligatorio para compradores"] },
    ]} />
    <p>La página de <S href={HOME}>Asistencia Directa al Comprador (HOME)</S> agrega condiciones concretas: la familia no puede exceder el 80% del ingreso medio por región y composición familiar, no puede tener propiedad a su nombre dentro o fuera de Puerto Rico, y la vivienda debe cumplir estándares de calidad y una evaluación ambiental. Además, cada año hay una monitoría en la que piden un formulario, una factura de la AAA o de LUMA y una copia de la identificación.</p>
    <p>Y ojo con una confusión frecuente: <S href={LOANS}>Vivienda Joven no regala dinero</S>. La AFV lo dice claro: facilita un préstamo a jóvenes de entre 21 y 35 años que se hayan graduado de una institución acreditada en los últimos cinco años, para la compra de su residencia principal.</p>
    <p>Antes de todo eso, el <S href={HUD}>directorio oficial de asesoría de vivienda del HUD</S> deja buscar agencias aprobadas que atiendan Puerto Rico. La orientación no es una subvención ni garantiza aprobación, pero te ayuda a llegar con las preguntas hechas. Tu municipio también puede tener iniciativas propias: pregunta en la oficina correspondiente de tu pueblo.</p>
  </section>
  <Callout>Ojo al pillo: nadie legítimo te va a pedir contraseñas, códigos de verificación ni un «cargo por adelantado» para aprobarte una ayuda. Verifica siempre el contacto por la página oficial que busques tú.</Callout>

  <section><h2>Qué preguntar antes de hacer planes</h2>
    <Checklist title="Las preguntas de Sofía" items={[
      "¿Quién puede solicitar: límites de ingreso, composición del hogar y definición de comprador elegible?",
      "¿Qué viviendas aceptan: ubicación, precio permitido, condición y uso como residencia principal?",
      "¿Qué cubre exactamente: pronto, gastos de cierre u otros conceptos?",
      "¿Qué tengo que aportar yo: dinero propio, curso, orientación y documentos?",
      "¿Hay obligaciones después: ocupación, venta, refinanciamiento o devolución?",
      "¿Cuándo se desembolsa: una aprobación condicionada no es dinero disponible para cualquier fecha?",
    ]} />
    <p>Son asuntos que revisar, no requisitos universales: cada programa tiene sus reglas. Y no envíes documentos sensibles ni pagues por una supuesta aprobación garantizada sin confirmar la identidad del gestor por canales oficiales.</p>
  </section>

  <section><h2>El pronto no es todo el dinero que necesitas</h2>
    <p>Pide al banco o a la cooperativa una explicación escrita del efectivo estimado necesario para cerrar. Separa tu aportación inicial de los gastos del préstamo, la tasación, las inspecciones, los seguros y otros conceptos aplicables. Después añade la mudanza, las reparaciones iniciales y un fondo de emergencia que no desaparezca al recibir las llaves.</p>
    <p>No todos los costos se pagan al mismo tiempo ni los cubre necesariamente una ayuda. Y distingue entre <strong>cualificar para la asistencia y cualificar para la hipoteca</strong>: son dos evaluaciones distintas. Pregunta qué aprobación tienes realmente, qué condiciones faltan y qué fechas debes cumplir.</p>
  </section>

  <section><h2>Dónde guardar el ahorro mientras buscas</h2>
    <p>El dinero del pronto tiene una tarea: estar disponible cuando toque pagar. Si comprarás pronto, proteger el principal y poder retirarlo suele importar más que buscar rendimiento.</p>
    <CompareTable cols={["Disponibilidad que debes revisar", "Protección y riesgos"]} rows={[
      { label: "Cuenta de depósito en un banco asegurado por la FDIC", cells: ["Transferencias, límites y retenciones", "Confirma que el depósito esté cubierto y cuáles son los límites aplicables"] },
      { label: "Cuenta en una cooperativa", cells: ["Reglas de retiro y tipo de cuenta", "Verifica si corresponde COSSEC u otro asegurador; no supongas que todos los productos tienen la misma cobertura"] },
      { label: "Depósito a plazo", cells: ["Vencimiento y condiciones de cancelación", "Puede dificultar el acceso anticipado; revisa penalidades y seguro aplicable"] },
      { label: "Dólares digitales o bóvedas inteligentes", cells: ["Conversión a dólares bancarios, costos y posibles demoras", "No equivalen a un depósito bancario asegurado; existe riesgo de pérdida"] },
    ]} />
    <p>En Puerto Rico, verifica el banco y el producto con información oficial de la FDIC. En una cooperativa, confirma su asegurador con COSSEC. Y no confundas las aportaciones de capital con los depósitos: si quieres entender esa diferencia, lee <Link to="/blog/ahorrar-en-cooperativa">cómo funciona ahorrar en una cooperativa</Link>.</p>
  </section>

  <section><h2>Dólares digitales: la disponibilidad también importa</h2>
    <p>Los dólares digitales buscan mantener la referencia al dólar, pero pueden perderla. Además cargan riesgos del emisor, tecnológicos, de contratos inteligentes y de liquidez. Los rendimientos de las bóvedas son <strong>variables y no garantizados</strong>: puedes perder parte o todo lo aportado. El Bitcoin añade fluctuaciones de precio importantes, así que no lo trataría como el dinero que necesitas íntegro para un cierre cercano.</p>
    <p>Hay otra pregunta práctica: <strong>¿cómo demostrarás el origen de los fondos?</strong> Antes de mover el ahorro, pídele al prestamista su lista de documentos y consulta cómo evalúa los fondos que vienen de activos digitales. Guarda estados, comprobantes y registros. No supongas que una conversión de última hora va a ser aceptada o va a llegar a tiempo.</p>
  </section>

  <section><h2>Dónde encaja Bóveda Market, sin poner la casa en juego</h2>
    <p>Bóveda Market es una app sin custodia para manejar dólares digitales y Bitcoin y acceder a bóvedas inteligentes, con acceso con cuenta de Google y Piloto automático. Esa comodidad no elimina riesgos ni garantiza que el dinero llegue de inmediato a una cuenta bancaria.</p>
    <p>Para una meta como comprar casa, yo separaría el ahorro esencial del cierre de cualquier cantidad destinada a experimentar con activos digitales. <strong>No trasladaría el pronto a una bóveda solamente por un rendimiento anunciado.</strong></p>
    <p>Antes de decidir, puedes leer <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link>, comparar con <Link to="/blog/dolares-o-plazo-fijo">dólares o plazo fijo</Link>, revisar <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link> y, si recibes beneficios, consultar <Link to="/blog/ahorrar-y-recibir-ayudas">qué revisar al ahorrar y recibir ayudas</Link>. Las reglas de cada beneficio se confirman con su agencia.</p>
  </section>

  <section><h2>Primero las condiciones; después, las llaves</h2>
    <p>Empieza con una consulta oficial, una lista de documentos y un presupuesto que funcione sin una ayuda todavía incierta. Comprar casa en Puerto Rico requiere paciencia, y cuidar el pronto también es avanzar, aunque ese mes no produzca un rendimiento llamativo.</p>
    <p>Cógelo con calma: una cita con una agencia de asesoría aprobada, una llamada a la institución financiera donde pedirías la hipoteca y una carpeta con tus documentos valen más que veinte anuncios de casas. Paso a paso también se llega a las llaves.</p>
  </section>
</>;

const EN = <>
  <p>It's nine at night in a kitchen in Aguadilla. A couple goes through house listings after dinner. They've put some money aside, but rent, groceries and the car payment keep slowing them down. A home looks within reach until they add up the down payment, the closing costs and the move.</p>
  <p>Then someone picks up the phone and searches: "help buying a house in Puerto Rico." They aren't looking for an investing lesson. They want to know where to ask, whether they might qualify, and how much cash they need on hand. The scene is illustrative, but the question is very real.</p>

  <section><h2>Headlines talk markets; your search is about the down payment</h2>
    <p>The <S href={YAHOO}>Yahoo Finance personal finance section</S> is full of rates and investing news. On <S href={TRENDS}>Google Trends for Puerto Rico</S>, people type things like "help buying a house." That's the contrast: the headline asks how much money can grow; someone house hunting asks how much they need in hand and where they can get a hand.</p>
  </section>

  <section><h2>Plain and simple: finding help is not the same as being approved</h2>
    <p>There are four different things, and an informational page confirms none of them by itself: that a program <strong>exists</strong>, that it <strong>is accepting applications</strong>, that it <strong>has funds</strong>, and that it <strong>approves your case</strong>.</p>
    <p>A real example works as a warning: the <S href={HBA}>Homebuyer Assistance Program (HBA)</S>, which distributes CDBG-DR funds, <S href={HBA_STATUS}>has closed its application period</S>. Someone arriving today after reading an old post can build a budget around money that is no longer being handed out. The status of an application already filed is checked on the program's official page.</p>
    <p>The same applies to <S href={PPC}>Pronto Pa&apos; Tu Casa</S>, funded with CDBG-MIT money: its existence is documented, but the application moves through a participating financial institution and depends on funds being available when you arrive.</p>
  </section>

  <section><h2>What the official numbers say</h2>
    <StatCards items={[
      { value: "$45,000", label: "Maximum assistance for an eligible low- or moderate-income household" },
      { value: "$55,000", label: "If a household member is Essential Recovery Personnel" },
      { value: "$5,000", label: "Extra incentive for buying in a designated urban center" },
      { value: "5 years", label: "Time you must occupy the home as your main residence" },
    ]} />
    <p>Those figures come from the <S href={PPC}>Pronto Pa&apos; Tu Casa program page</S> of Puerto Rico's Housing Finance Authority (AFV), which administers the CDBG-MIT funds with a <S href={PPC_FUNDS}>$100,000,000 allocation</S>. The purchase price cannot exceed current FHA mortgage limits or the appraised value, and whoever accepts the grant commits to occupying the home for five years.</p>
    <p>For scale: according to <S href={VOCERO}>an EL VOCERO report from August 2026</S>, more than 1,000 families had benefited from the program so far that year, with around 750 cases approved. Those are reported figures, not a promise that your application will be one of them.</p>
  </section>

  <section><h2>Four official doors to start with</h2>
    <CompareTable cols={["What it provides", "How you apply", "What to check"]} rows={[
      { label: "Pronto Pa&apos; Tu Casa (CDBG-MIT)", cells: ["Up to $45,000; $55,000 with essential personnel; $5,000 extra in an urban center", "Through a participating financial institution", "Income limits, a required homebuyer course and five years of occupancy"] },
      { label: "Homebuyer Assistance (HBA, CDBG-DR)", cells: ["Up to $45,000 or $55,000 depending on the household", "Application period closed; status is checked on the official page", "Restrictive conditions on the property for five years"] },
      { label: "Homebuyer Direct Assistance (HOME)", cells: ["A subsidy based on need, with a $1,000 minimum", "With the financial institution you choose", "Income below 80% of the area median, owning no property in your name, and taking counseling training"] },
      { label: "Vivienda Joven", cells: ["A guaranteed loan, not a grant", "With the institutions that participate in the program", "Ages 21 to 35, a recent degree and a required homebuyer workshop"] },
    ]} />
    <p>The <S href={HOME}>Homebuyer Direct Assistance (HOME) page</S> adds concrete conditions: the household cannot exceed 80% of the median income for its region and size, cannot own property in Puerto Rico or elsewhere, and the home must meet quality standards and an environmental review. On top of that, there is an annual check-in that asks for a form, an AAA or LUMA bill, and a copy of your ID.</p>
    <p>And watch for a common mix-up: <S href={LOANS}>Vivienda Joven does not give away money</S>. The AFV says it plainly: it facilitates a loan for young people between 21 and 35 who graduated from an accredited institution within the last five years, to buy their main residence.</p>
    <p>Before all of that, the <S href={HUD}>official HUD housing counseling directory</S> lets you look for approved agencies serving Puerto Rico. Counseling is not a grant and doesn't guarantee approval, but it helps you arrive with your questions written down. Your municipality may also have its own programs: ask the relevant office in your town.</p>
  </section>
  <Callout>Watch out: no legitimate program will ask for passwords, verification codes or an "upfront fee" to approve your assistance. Always verify the contact through the official site you look up yourself.</Callout>

  <section><h2>What to ask before making plans</h2>
    <Checklist title="Sofía's questions" items={[
      "Who can apply: income limits, household composition and the definition of an eligible buyer?",
      "Which homes qualify: location, allowable price, condition and use as a main residence?",
      "What exactly does it cover: down payment, closing costs or other items?",
      "What do I have to contribute: my own money, a course, counseling and documents?",
      "Are there obligations afterwards: occupancy, sale, refinancing or repayment?",
      "When is it disbursed: conditional approval is not cash available on any date you choose?",
    ]} />
    <p>These are topics to investigate, not universal requirements: every program has its own rules. And don't send sensitive documents or pay for supposedly guaranteed approval without confirming the intermediary's identity through official channels.</p>
  </section>

  <section><h2>The down payment is not all the cash you need</h2>
    <p>Ask the bank or the cooperative for a written explanation of the cash you'll need to close. Separate your initial contribution from loan costs, the appraisal, inspections, insurance and other applicable items. Then add the move, the first repairs, and an emergency fund that won't disappear the day you get the keys.</p>
    <p>Not every expense is paid at the same time, and assistance won't necessarily cover every one of them. Also separate <strong>qualifying for assistance from qualifying for the mortgage</strong>: they are two different evaluations. Ask what approval you actually have, which conditions are still open, and which deadlines you must meet.</p>
  </section>

  <section><h2>Where to keep the savings while you search</h2>
    <p>Down payment money has one job: being available when payment is due. If you plan to buy soon, protecting the principal and being able to withdraw usually matters more than chasing a return.</p>
    <CompareTable cols={["Access conditions to check", "Protection and risks"]} rows={[
      { label: "Deposit account at an FDIC-insured bank", cells: ["Transfers, limits and holds", "Confirm the deposit is covered and which limits apply"] },
      { label: "Account at a cooperative", cells: ["Withdrawal rules and account type", "Verify whether COSSEC or another insurer applies; don't assume every product has the same coverage"] },
      { label: "Time deposit", cells: ["Maturity date and early-withdrawal terms", "Early access may be difficult; check penalties and applicable insurance"] },
      { label: "Digital dollars or smart vaults", cells: ["Conversion into bank dollars, costs and possible delays", "Not equivalent to an insured bank deposit; losses are possible"] },
    ]} />
    <p>In Puerto Rico, verify the bank and the product with official FDIC information. At a cooperative, confirm its insurer with COSSEC. And don't confuse capital contributions with deposits: if you want that difference explained, read <Link to="/en/blog/how-saving-at-a-credit-union-works">how saving at a cooperative works</Link>.</p>
  </section>

  <section><h2>Digital dollars: availability matters too</h2>
    <p>Digital dollars aim to track the dollar, but that link can break. They also carry issuer, technology, smart-contract and liquidity risks. Vault returns are <strong>variable and not guaranteed</strong>: you could lose some or all of what you put in. Bitcoin adds significant price swings, so I wouldn't treat it as money you need intact for an upcoming closing.</p>
    <p>There's another practical question: <strong>how will you document where the money came from?</strong> Before moving savings, ask the lender for its document list and how it evaluates funds that come from digital assets. Keep statements, receipts and records. Don't assume a last-minute conversion will be accepted or arrive in time.</p>
  </section>

  <section><h2>Where Bóveda Market fits, without putting the house at risk</h2>
    <p>Bóveda Market is a non-custodial app for managing digital dollars and Bitcoin and accessing smart vaults, with Google account access and Autopilot. That convenience doesn't remove risks or guarantee the money reaches a bank account right away.</p>
    <p>For a goal like buying a home, I would keep the savings you need to close separate from any amount meant for experimenting with digital assets. <strong>I would not move the down payment into a vault just because of an advertised return.</strong></p>
    <p>Before deciding, read <Link to="/en/blog/saving-vs-investing">saving vs. investing made simple</Link>, compare <Link to="/en/blog/dollars-or-fixed-term-deposit">dollars or a fixed-term deposit</Link>, review <Link to="/en/blog/what-is-self-custody-crypto">what self-custody means</Link> and, if you receive benefits, check <Link to="/en/blog/saving-while-receiving-benefits">what to review when saving while receiving assistance</Link>. The rules of each benefit are confirmed with the agency that runs it.</p>
  </section>

  <section><h2>First the terms, then the keys</h2>
    <p>Start with one official inquiry, a document list, and a budget that works without assistance that is still uncertain. Buying a home in Puerto Rico takes patience, and protecting the down payment is progress too, even when that month produces no eye-catching return.</p>
    <p>Take it easy: one appointment with an approved counseling agency, one call to the institution where you'd ask for the mortgage, and one folder with your documents are worth more than twenty house listings. Step by step still gets you to the keys.</p>
  </section>
</>;
