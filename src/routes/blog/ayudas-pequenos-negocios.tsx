import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/ayudas-pequenos-negocios";
export const Route = createFileRoute("/blog/ayudas-pequenos-negocios")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});

const DDEC = "https://www.desarrollo.pr.gov/incentivo-de-capital-semilla-para-pymes-de-nuevas";
const SBTDC = "https://prsbtdc.org/servicios/";
const SBA = "https://www.sba.gov/district/puerto-rico-us-virgin-islands";
const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";
const TRENDS = "https://trends.google.com/trends/explore?geo=PR&q=ayuda%20para%20peque%C3%B1os%20negocios";
const S = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Son las nueve de la noche en una cocina de Caguas. Marisol prepara almuerzos por encargo y los pedidos no paran, pero la nevera vieja ya está dando la pela y los envases se acaban antes del viernes. Cuando por fin se sienta, coge el celular y busca: «ayuda para pequeños negocios en Puerto Rico».</p>
  <p>No quiere hacerse rica. Quiere estirar el peso sin quedarse pelá antes de cobrar los pedidos de la semana. La escena es ilustrativa, pero la pregunta es bien real: <strong>¿dónde buscar ese empujón y cómo saber si es una ayuda de verdad o un compromiso que después pesa?</strong></p>

  <section><h2>Los titulares hablan de mercados; tu búsqueda habla de la nevera</h2>
    <p>En la <S href={YAHOO}>sección de finanzas personales de Yahoo Finanzas</S> abundan las noticias de tasas e inversiones. En <S href={TRENDS}>Google Trends para Puerto Rico</S>, en cambio, puedes explorar cómo la gente busca ayudas concretas para su negocio. Ese es el contraste: el titular pregunta cuánto puede crecer el dinero; quien tiene un negocio pequeño pregunta cómo pagar el equipo que necesita mañana.</p>
  </section>

  <section><h2>En arroz y habichuelas: «ayuda» no siempre es dinero regalado</h2>
    <p>Esa búsqueda te puede llevar a subvenciones, préstamos, incentivos o asesoría. No son lo mismo, y confundirlos es donde muchos meten la pata.</p>
    <CompareTable cols={["Qué aporta", "Qué revisar"]} rows={[
      { label: "Incentivo o reembolso", cells: ["Dinero ligado a gastos elegibles", "Si tienes que gastar primero y presentar evidencia"] },
      { label: "Préstamo", cells: ["Dinero que devuelves", "Intereses, cargos, garantías y tu capacidad de pago"] },
      { label: "Asesoría", cells: ["Orientación para el negocio", "Alcance, costo y disponibilidad"] },
    ]} />
    <p>Una aprobación tampoco es un desembolso inmediato. No compres la nevera contando con chavitos que todavía no han llegado.</p>
  </section>

  <section><h2>Tres puertas oficiales para empezar en Puerto Rico</h2>
    <p><strong>DDEC.</strong> El Departamento de Desarrollo Económico y Comercio tiene el programa <S href={DDEC}>Capital Semilla para PyMEs</S>. Según su página, considera PyME un negocio con ventas promedio de $3,000,000 o menos en los tres años contributivos anteriores y 25 empleados o menos a tiempo completo; los negocios de nueva creación (tres años o menos) pueden recibir un incentivo de hasta $15,000 <strong>mediante reembolso</strong>. Ojo: reembolso significa que normalmente adelantas el gasto y luego lo recuperas. Confirma en la convocatoria vigente si está abierta y qué documentos piden.</p>
    <p><strong>Puerto Rico SBTDC.</strong> El Centro de Desarrollo de Pequeñas Empresas y Tecnología, con sede en la Universidad Interamericana y en acuerdo con la SBA federal, ofrece <S href={SBTDC}>consultoría gratuita</S> para plan de negocio, análisis financiero y financiamiento. Antes de pedir dinero, una cita ahí te ayuda a llegar con los números claros.</p>
    <p><strong>SBA.</strong> La <S href={SBA}>oficina de distrito de la SBA para Puerto Rico</S> orienta sobre préstamos garantizados y otros recursos federales. Pregunta siempre si se trata de un préstamo, de una garantía para un banco o de otro tipo de apoyo.</p>
    <p>Tu municipio también puede tener iniciativas propias: pregunta en la oficina de desarrollo económico de tu pueblo. Lo que anuncian en otro pueblo no significa que te aplique a ti.</p>
  </section>
  <Callout>Ojo al pillo: nadie legítimo te va a pedir contraseñas, códigos de verificación ni un «cargo por adelantado» para aprobarte una ayuda. Verifica siempre el contacto por la página oficial que busques tú.</Callout>

  <section><h2>Prepara la carpeta antes de tirarte de pecho</h2>
    <Checklist title="Las preguntas de Sofía" items={[
      "¿Mi negocio cualifica por actividad, tiempo operando, ventas y empleados?",
      "¿Qué gastos se permiten y desde qué fecha cuentan?",
      "¿Tengo que adelantar el dinero y esperar un reembolso?",
      "¿Qué tengo que devolver, informar o conservar?",
      "¿Me pueden dar esas respuestas por escrito?",
    ]} />
    <p>Ten a mano tus permisos, tu registro de comerciante, evidencia de ingresos y cotizaciones de lo que vas a comprar. Guarda la convocatoria, la solicitud y cada correo en una carpeta digital: te ahorra un revolú cuando pidan informes.</p>
  </section>

  <section><h2>Cada dinero en su sobre</h2>
    <p>Piensa en tres sobres: la operación del día a día, los fondos de la ayuda (que tienen reglas) y tus reservas propias. El dinero de un incentivo no es capital para invertir: el acuerdo puede limitar en qué se usa. Para tus reservas operativas, compara acceso y protección; en un banco, la cobertura la verifica la FDIC, y en una cooperativa, COSSEC. Si te interesa ese tema, lee <Link to="/blog/ahorrar-en-cooperativa">cómo funciona ahorrar en una cooperativa</Link>.</p>
  </section>

  <section><h2>Dónde encaja Bóveda Market</h2>
    <p>Bóveda Market es una app sin custodia para ahorrar en dólares digitales y Bitcoin con bóvedas inteligentes que cobran intereses variables, con cuenta de Google y Piloto automático. Aquí su papel es secundario: solo podría tener sentido para una parte de tus reservas propias que no esté comprometida con gastos cercanos, <strong>nunca para el dinero de una ayuda</strong>. Los rendimientos no están garantizados y puedes perder parte o todo lo depositado; no es un depósito asegurado por la FDIC ni por COSSEC.</p>
    <p>Para decidir con calma, repasa <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link> y <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link>.</p>
  </section>

  <section><h2>Un paso para hoy</h2>
    <p>Escribe qué necesitas y para qué, saca una cita con el SBTDC y lee la convocatoria oficial antes de firmar nada. El mejor empujón no es el más grande: es el que resuelve un problema sin crearte otro. Cógelo con calma, que paso a paso también se llega.</p>
  </section>
</>;

const EN = <>
  <p>It's nine at night in a kitchen in Caguas. Marisol cooks lunches to order and the orders keep coming, but the old refrigerator is on its last legs and the containers run out before Friday. When she finally sits down, she grabs her phone and searches: "small business help in Puerto Rico."</p>
  <p>She isn't trying to get rich. She wants to stretch every dollar without going broke before the week's orders get paid. The scene is illustrative, but the question is very real: <strong>where do you find that boost, and how do you tell real help from a commitment that weighs on you later?</strong></p>

  <section><h2>Headlines talk markets; your search is about the fridge</h2>
    <p>The <S href={YAHOO}>Yahoo Finance personal finance section</S> is full of rates and investing news. On <S href={TRENDS}>Google Trends for Puerto Rico</S>, though, you can explore how people search for concrete help for their business. That's the contrast: the headline asks how much money can grow; a small business owner asks how to pay for the equipment she needs tomorrow.</p>
  </section>

  <section><h2>As we say in Puerto Rico, "en arroz y habichuelas": help isn't always free money</h2>
    <p>That search can lead you to grants, loans, incentives or advice. They aren't the same, and mixing them up is where many people slip.</p>
    <CompareTable cols={["What it gives", "What to check"]} rows={[
      { label: "Incentive or reimbursement", cells: ["Money tied to eligible expenses", "Whether you must spend first and show proof"] },
      { label: "Loan", cells: ["Money you repay", "Interest, fees, collateral and your ability to pay"] },
      { label: "Advice", cells: ["Guidance for the business", "Scope, cost and availability"] },
    ]} />
    <p>An approval isn't an immediate payout either. Don't buy the fridge counting on money that hasn't arrived yet.</p>
  </section>

  <section><h2>Three official doors to start in Puerto Rico</h2>
    <p><strong>DDEC.</strong> Puerto Rico's Department of Economic Development and Commerce runs the <S href={DDEC}>Seed Capital program for SMEs</S>. According to its page, an SME has average sales of $3,000,000 or less over the previous three tax years and 25 or fewer full-time employees; new businesses (three years or less) can receive an incentive of up to $15,000 <strong>by reimbursement</strong>. Careful: reimbursement usually means you pay first and recover it later. Check the current call to see whether it's open and which documents it requires.</p>
    <p><strong>Puerto Rico SBTDC.</strong> The Small Business and Technology Development Center, based at Inter American University in partnership with the federal SBA, offers <S href={SBTDC}>free consulting</S> on business plans, financial analysis and financing. Before asking for money, an appointment there helps you arrive with clear numbers.</p>
    <p><strong>SBA.</strong> The <S href={SBA}>SBA district office for Puerto Rico</S> explains guaranteed loans and other federal resources. Always ask whether it's a loan, a guarantee for a bank, or another kind of support.</p>
    <p>Your municipality may also have its own programs: ask your town's economic development office. What another town announces doesn't necessarily apply to you.</p>
  </section>
  <Callout>Watch out: no legitimate program will ask for passwords, verification codes or an "upfront fee" to approve help. Always verify the contact through the official site you look up yourself.</Callout>

  <section><h2>Get your folder ready before jumping in</h2>
    <Checklist title="Sofía's questions" items={[
      "Does my business qualify by activity, time operating, sales and employees?",
      "Which expenses are allowed, and from what date do they count?",
      "Do I have to pay upfront and wait for a reimbursement?",
      "What must I repay, report or keep?",
      "Can I get those answers in writing?",
    ]} />
    <p>Keep your permits, merchant registration, proof of income and quotes for what you'll buy at hand. Save the call, the application and every email in a digital folder: it saves you a mess when reports are due.</p>
  </section>

  <section><h2>Each dollar in its envelope</h2>
    <p>Think of three envelopes: day-to-day operations, the program's funds (which come with rules) and your own reserves. Incentive money isn't capital to invest: the agreement may limit how it's used. For operating reserves, compare access and protection; at a bank, coverage is checked with the FDIC, and at a cooperative, with COSSEC. If that interests you, read <Link to="/en/blog/how-saving-at-a-credit-union-works">how saving at a cooperative works</Link>.</p>
  </section>

  <section><h2>Where Bóveda Market fits</h2>
    <p>Bóveda Market is a non-custodial app to save in digital dollars and Bitcoin with smart vaults that earn variable interest, with Google sign-in and Autopilot. Its role here is secondary: it might only make sense for part of your own reserves not committed to upcoming expenses, <strong>never for program money</strong>. Returns aren't guaranteed and you can lose part or all of your deposit; it isn't a deposit insured by the FDIC or COSSEC.</p>
    <p>To decide calmly, review <Link to="/en/blog/saving-vs-investing">saving vs. investing</Link> and <Link to="/en/blog/what-is-self-custody-crypto">what self-custody means</Link>.</p>
  </section>

  <section><h2>One step for today</h2>
    <p>Write down what you need and why, book an appointment with the SBTDC and read the official call before signing anything. The best boost isn't the biggest one: it's the one that solves a problem without creating another. Take it easy; step by step still gets you there.</p>
  </section>
</>;
