import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/que-piden-para-un-prestamo-rapido-puerto-rico";
export const Route = createFileRoute("/blog/que-piden-para-un-prestamo-rapido-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const POPULAR = "https://www.popular.com/prestamos/prestamos-personales/";
const POPULAR_FAQ = "https://resourcecenter.popular.com/ayuda/prestamos/prestamos-personales/preguntas-frecuentes-sobre-prestamos-personales/";
const OCIF = "https://concesionarios.ocif.pr.gov/";
const CFPB = "https://www.consumerfinance.gov/ask-cfpb/when-will-a-lender-run-a-credit-check-or-obtain-a-copy-of-my-credit-report-en-322/";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>El carro se dañó en Bayamón, el cobro llega la semana que viene y los chavitos disponibles no alcanzan. Buscas «cómo conseguir préstamos rápidos» desde el celular, pero antes de llenar nada te frenas: ¿qué papeles me piden?, ¿puedo hacerlo por internet?, ¿cuándo tendría el dinero? La escena es ilustrativa, pero la duda es bien real.</p>
  <h2>¿Qué te piden para solicitar un préstamo personal?</h2>
  <p>Cada entidad pone sus reglas, así que lo primero es leer los requisitos oficiales. Como ejemplo, <a href={POPULAR} {...ext}>Banco Popular publica</a> que para solicitar su préstamo personal en línea necesitas ser residente de Puerto Rico, tener 18 años o más, una cuenta de depósito activa con ellos, tu número de Seguro Social e información de ingresos. Si pides más de $35,000 o con un co-solicitante, te envían a llamar o a la sucursal.</p>
  <p>Otros bancos y cooperativas pueden pedir cosas distintas. Esta carpeta general te ayuda a llegar preparado, pero no sustituye la lista de cada lugar:</p>
  <CompareTable cols={["Qué tener a mano", "Qué confirmar"]} rows={[
    { label: "Identificación vigente", cells: ["Qué identificaciones aceptan"] },
    { label: "Seguro Social", cells: ["Si lo piden para verificar tu crédito"] },
    { label: "Evidencia de ingresos", cells: ["Talonarios, planillas o estados de cuenta"] },
    { label: "Trabajo o negocio propio", cells: ["Cómo documentar ingresos variables"] },
    { label: "Deudas actuales", cells: ["Qué pagos debes declarar"] },
    { label: "Cuenta para recibir el dinero", cells: ["Si exigen cuenta o membresía previa"] },
  ]} />
  <p>Si trabajas por tu cuenta, haces entregas o tienes un negocio pequeño, pregunta específicamente cómo documentar ingresos que cambian de mes a mes. Envía documentos solo por el canal oficial y guarda copia de todo.</p>
  <h2>Ver ofertas sin afectar tu crédito</h2>
  <p>Mirar tasas no es lo mismo que solicitar. La <a href={CFPB} {...ext}>CFPB explica</a> que cuando solicitas un préstamo nuevo el prestamista hace una «indagación dura» que impacta tu puntuación de crédito, y que solo preguntar por tasas no le permite sacar tu informe. Algunos bancos ofrecen precalificación: en su <a href={POPULAR_FAQ} {...ext}>página de preguntas frecuentes</a>, Popular indica que puedes ver ofertas sin afectar tu puntuación y que la indagación ocurre cuando aceptas una oferta y sometes la solicitud.</p>
  <p>Por eso no conviene enviar muchas solicitudes a la vez «a ver cuál pega»: cada una puede dejar su huella en tu informe.</p>
  <h2>Antes de firmar con cualquiera: verifica la licencia</h2>
  <p>En Puerto Rico, quien se dedica a negocios financieros necesita autorización. La <a href={OCIF} {...ext}>OCIF tiene un buscador de concesionarios</a> donde puedes confirmar si una compañía de préstamos está licenciada; las cooperativas de ahorro y crédito, en cambio, están bajo COSSEC. Si te piden dinero por adelantado para «liberar» el préstamo, frena: es una señal clásica de estafa.</p>
  <h2>Solicitud, aprobación y dinero disponible no son lo mismo</h2>
  <Checklist title="Los pasos, en orden" items={[
    "Consulta: pide la lista vigente de requisitos y pregunta si la precalificación afecta tu crédito.",
    "Solicitud completa: revisa nombre, dirección, ingresos y archivos antes de enviar.",
    "Evaluación: pueden pedirte más información; entregar todo no garantiza la aprobación.",
    "Oferta: lee cantidad, pago, plazo, intereses, cargos y el total a devolver.",
    "Desembolso: confirma cómo y cuándo podrás usar el dinero de verdad.",
  ]} />
  <p>No comprometas el pago del taller porque la solicitud «se recibió». Pregunta por horarios de procesamiento, fines de semana y validaciones pendientes. Y antes de aceptar, haz el número: el pago tiene que caber después de casa, comida y transporte. Si el préstamo es de los caros, lee también <Link to="/blog/prestamo-rapido-no-lo-quemes-bitcoin">por qué un préstamo rápido puede salirte carísimo</Link>.</p>
  <h2>Dónde encaja Bóveda: retirar lo tuyo no es pedir prestado</h2>
  <p>Pedir un préstamo crea una deuda; usar tus propios ahorros, no. Bóveda Market es una app sin custodia para ahorrar en dólares digitales y Bitcoin, pero no sustituye a un prestamista ni convierte tus ahorros en crédito aprobado. Y ver un saldo en una app no significa que puedas pagarle al mecánico hoy mismo: revisa antes los pasos y tiempos de retiro, como explicamos en <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué es la liquidez y cuándo puedes usar tus dólares</Link>.</p>
  <Callout>Los rendimientos son variables y no garantizados, y las bóvedas no son depósitos bancarios asegurados. Nunca pidas prestado para intentar pagar las cuotas con rendimientos esperados.</Callout>
  <p>Para el próximo imprevisto, lo mejor es tener un colchón aparte: lee <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link> y, si ya tienes deudas, <Link to="/blog/ahorrar-o-pagar-deudas">si conviene ahorrar o pagar primero</Link>. Resolver sin tirarte de pecho empieza por saber qué te van a pedir.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: Banco Popular de Puerto Rico (requisitos y preguntas frecuentes de préstamos personales), OCIF (búsqueda de concesionarios) y CFPB (indagaciones de crédito). Los requisitos pueden cambiar; confirma siempre con la entidad.</p>
</>;

const EN = <>
  <p>Your car broke down in Bayamón, payday is next week and the cash you have won't cover it. You search "how to get a quick loan" on your phone, but before filling anything out you pause: what papers will they ask for? Can I do it online? When would I actually have the money? The scene is illustrative, but the question is very real.</p>
  <h2>What do you need to apply for a personal loan?</h2>
  <p>Each lender sets its own rules, so start with the official requirements. For example, <a href={POPULAR} {...ext}>Banco Popular states</a> that to apply for its personal loan online you must be a Puerto Rico resident, be 18 or older, have an active Popular deposit account, your Social Security number and income information. Requests over $35,000 or with a co-applicant go by phone or branch.</p>
  <p>Other banks and cooperatives may ask for different things. This general folder helps you arrive prepared, but it doesn't replace each lender's list:</p>
  <CompareTable cols={["Have on hand", "What to confirm"]} rows={[
    { label: "Valid ID", cells: ["Which IDs they accept"] },
    { label: "Social Security number", cells: ["Whether it's used to check your credit"] },
    { label: "Proof of income", cells: ["Pay stubs, tax returns or statements"] },
    { label: "Job or own business", cells: ["How to document variable income"] },
    { label: "Current debts", cells: ["Which payments you must declare"] },
    { label: "Account to receive funds", cells: ["Whether an account or membership is required"] },
  ]} />
  <p>If you're self-employed, do deliveries or run a small business, ask specifically how to document income that changes month to month. Send documents only through the official channel and keep copies.</p>
  <h2>See offers without hurting your credit</h2>
  <p>Checking rates isn't the same as applying. The <a href={CFPB} {...ext}>CFPB explains</a> that when you apply for a new loan the lender runs a "hard inquiry" that affects your credit score, and that simply asking about rates doesn't let them pull your report. Some banks offer prequalification: on its <a href={POPULAR_FAQ} {...ext}>FAQ page</a>, Popular says you can see offers without affecting your score, and the inquiry happens once you accept an offer and submit the application.</p>
  <p>That's why sending many applications at once "to see which one sticks" isn't a good idea: each can leave a mark on your report.</p>
  <h2>Before signing with anyone: check the license</h2>
  <p>In Puerto Rico, anyone in the financial business needs authorization. <a href={OCIF} {...ext}>OCIF has a licensee search</a> where you can confirm whether a loan company is licensed; savings and credit cooperatives are under COSSEC instead. If someone asks you to pay up front to "release" the loan, stop: that's a classic scam sign.</p>
  <h2>Application, approval and available money aren't the same</h2>
  <Checklist title="The steps, in order" items={[
    "Ask: get the current requirements and whether prequalification affects your credit.",
    "Complete application: check name, address, income and files before sending.",
    "Review: they may ask for more; turning everything in doesn't guarantee approval.",
    "Offer: read the amount, payment, term, interest, fees and total to repay.",
    "Disbursement: confirm how and when you can actually use the money.",
  ]} />
  <p>Don't promise the repair shop a payment because your application "was received." Ask about processing hours, weekends and pending checks. And before accepting, run the numbers: the payment has to fit after housing, food and transportation. If it's an expensive loan, also read <Link to="/en/blog/quick-loan-dont-burn-it-bitcoin">why a quick loan can cost you a lot</Link>.</p>
  <h2>Where Bóveda fits: withdrawing your own money isn't borrowing</h2>
  <p>A loan creates debt; using your own savings doesn't. Bóveda Market is a non-custodial app for saving in digital dollars and Bitcoin, but it doesn't replace a lender or turn your savings into approved credit. And seeing a balance in an app doesn't mean you can pay the mechanic today: check withdrawal steps and timing first, as we explain in <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity is and when you can use your dollars</Link>.</p>
  <Callout>Returns are variable and not guaranteed, and vaults aren't insured bank deposits. Never borrow hoping to cover payments with expected returns.</Callout>
  <p>For the next surprise expense, the best move is a separate cushion: read <Link to="/en/blog/saving-vs-investing">saving vs. investing, untangled</Link> and, if you already have debt, <Link to="/en/blog/save-or-pay-off-debt">whether to save or pay off first</Link>. Handling it calmly starts with knowing what they'll ask for.</p>
  <p className="text-sm text-muted-foreground">Sources checked on November 30, 2026: Banco Popular de Puerto Rico (personal loan requirements and FAQ), OCIF (licensee search) and CFPB (credit inquiries). Requirements can change; always confirm with the lender.</p>
</>;
