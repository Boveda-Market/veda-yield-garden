import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/senales-estafa-prestamo-puerto-rico";
export const Route = createFileRoute("/blog/senales-estafa-prestamo-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const DATCP = "https://datcp.wi.gov/Pages/Publications/AdvanceFeeLoans199.aspx";
const OCIF = "https://concesionarios.ocif.pr.gov/";
const REPORT = "https://reportfraud.ftc.gov/";
const IDTHEFT = "https://www.identitytheft.gov/";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Imagina esta escena en Carolina. Se dañó el carro que usas para ir al trabajo y todavía faltan días para cobrar. Buscas un préstamo desde el celular y alguien te escribe: «Estás aprobado; solo tienes que enviar un pago para liberar el dinero». Entre la reparación y el revolú de fin de mes, parece una salida. Es una escena ilustrativa, pero sirve para hacer una pausa: <strong>antes de enviar dinero o documentos, verifica quién está al otro lado</strong>.</p>
  <h2>¿Un préstamo rápido es seguro?</h2>
  <p>La rapidez, por sí sola, no demuestra ni seguridad ni fraude. Lo que importa es quién presta, si tiene autorización, qué dice el contrato y qué te exige antes de darte el dinero. Un candado en la página, un anuncio que sale primero o un número con código 787 no prueban que una empresa sea legítima.</p>
  <h2>«Paga primero y te lo garantizamos»: la señal clásica</h2>
  <p>Las autoridades de protección al consumidor describen este patrón como estafa de préstamo con cargo por adelantado. Según la <a href={DATCP} {...ext}>guía oficial del Departamento de Protección al Consumidor de Wisconsin</a>, basada en alertas de la FTC, estos anuncios sugieren o «garantizan» la aprobación sin importar tu historial, te piden un cargo para recibir el dinero y el préstamo nunca llega. Llamarle «seguro», «procesamiento» o «papeleo» no cambia nada.</p>
  <p><strong>Ojo: no todo cargo es estafa.</strong> La misma guía explica que los prestamistas legítimos a veces cobran solicitud, tasación o informe de crédito, pero lo informan claramente y suelen descontarlo del préstamo, no exigirlo antes para «liberarlo». Pagar una evaluación tampoco equivale a estar aprobado.</p>
  <h2>Antes de pagar, verifica al prestamista en Puerto Rico</h2>
  <p>La Oficina del Comisionado de Instituciones Financieras tiene un <a href={OCIF} {...ext}>buscador oficial de concesionarios</a> donde puedes confirmar si una compañía de préstamos está licenciada. Las cooperativas de ahorro y crédito, en cambio, se supervisan por COSSEC.</p>
  <Checklist title="Verifica en este orden" items={[
    "Pide el nombre legal completo, dirección y número de licencia; una marca comercial no basta.",
    "Busca tú mismo el canal oficial; no uses el enlace ni el teléfono que te enviaron.",
    "Compara nombre, licencia y contactos: un estafador puede copiar los datos de una entidad real.",
    "Llama a la entidad por un número que encontraste por tu cuenta y pregunta si esa oferta es suya.",
    "Exige por escrito el monto, la tasa, los cargos, los pagos y el total a devolver.",
  ]} />
  <h2>Señales para detenerte, no para correr</h2>
  <CompareTable cols={["Qué hacer"]} rows={[
    { label: "Aprobación garantizada sin evaluarte", cells: ["No pagues por esa garantía; verifica la entidad"] },
    { label: "«Paga ahora o pierdes la oferta»", cells: ["Detén la conversación y comprueba todo aparte"] },
    { label: "Pago a una persona, no a la empresa", cells: ["Pregunta quién recibe el dinero y por qué"] },
    { label: "Tarjetas de regalo, Bitcoin o dólares digitales", cells: ["No envíes fondos para «liberar» nada"] },
    { label: "Te piden contraseñas, códigos o frase de recuperación", cells: ["Nunca los compartas"] },
    { label: "Tras pagar aparece otro cargo", cells: ["No sigas pagando; guarda las pruebas"] },
  ]} />
  <p>Que te pidan identificación o evidencia de ingresos puede ser parte de una solicitud legítima. <strong>El orden importa:</strong> primero verifica quién recibe tus datos y por qué canal; después decide qué documentos entregar. Si quieres saber qué piden normalmente, lee <Link to="/blog/que-piden-para-un-prestamo-rapido-puerto-rico">qué te piden para solicitar un préstamo rápido</Link>.</p>
  <h2>Si ya enviaste dinero o documentos</h2>
  <p>No te castigues: la urgencia hace que cualquiera baje la guardia. Actúa cuanto antes:</p>
  <ul>
    <li>No hagas más pagos y guarda mensajes, recibos, números y direcciones de destino.</li>
    <li>Llama a tu banco o servicio de pago por su canal oficial y pregunta si pueden detener o rastrear el envío, sin dar por hecho que será posible.</li>
    <li>Si compartiste contraseñas, cámbialas desde un dispositivo de confianza.</li>
    <li>Reporta el fraude a la FTC en <a href={REPORT} {...ext}>ReportFraud.ftc.gov</a> y, si entregaste datos personales, sigue el plan de recuperación de <a href={IDTHEFT} {...ext}>IdentityTheft.gov</a>.</li>
  </ul>
  <p>Desconfía también de quien prometa recuperar tu dinero a cambio de otro pago adelantado.</p>
  <h2>Dólares digitales: enviar no garantiza recibir</h2>
  <p>Enviar dólares digitales o Bitcoin a un supuesto prestamista no te asegura ningún préstamo. Esos envíos normalmente no se pueden cancelar una vez confirmados, y recuperarlos puede ser difícil o imposible. Una dirección válida solo dice que el envío es posible, no quién está detrás. Para más señales, lee <Link to="/blog/que-significa-scam-likely-estafas-defi">qué significa «Scam Likely»</Link>.</p>
  <h2>Cómo encaja Bóveda Market</h2>
  <p>Bóveda Market es una app sin custodia para ahorrar en dólares digitales y Bitcoin. No presta dinero, nunca te pedirá un pago para «liberar» un préstamo y nunca te pedirá tu frase de recuperación. Tener tu propia llave te da control, pero no deshace un envío que tú autorizaste a un estafador; lo explicamos en <Link to="/blog/autocustodia-llave-inteligente">qué significa realmente la autocustodia</Link>.</p>
  <Callout>Los rendimientos son variables y no garantizados, y las bóvedas no son depósitos bancarios asegurados. No pidas prestado contando con que los rendimientos pagarán la deuda.</Callout>
  <p>Tus chavitos merecen una pausa. Si para recibir dinero primero te exigen enviarlo, detente y verifica. Y para no depender de un préstamo en el próximo imprevisto, mira <Link to="/blog/prestamo-rapido-no-lo-quemes-bitcoin">por qué un préstamo rápido puede salirte caro</Link>.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: Departamento de Agricultura, Comercio y Protección al Consumidor de Wisconsin (préstamos con cargo por adelantado), OCIF (búsqueda de concesionarios), FTC (ReportFraud.ftc.gov e IdentityTheft.gov). Escena ilustrativa, no un caso real.</p>
</>;

const EN = <>
  <p>Picture this scene in Carolina. The car you use to get to work breaks down and payday is still days away. You search for a loan on your phone and someone messages you: "You're approved; you just need to send a payment to release the money." Between the repair bill and the month-end squeeze, it looks like a way out. The scene is illustrative, but it's a good reason to pause: <strong>before sending money or documents, verify who's on the other end</strong>.</p>
  <h2>Is a quick loan safe?</h2>
  <p>Speed alone proves neither safety nor fraud. What matters is who's lending, whether they're authorized, what the agreement says and what they demand before giving you the money. A padlock on a website, a top ad spot or a 787 phone number don't prove a company is legitimate.</p>
  <h2>"Pay first and it's guaranteed": the classic sign</h2>
  <p>Consumer protection agencies call this an advance-fee loan scam. According to the <a href={DATCP} {...ext}>official guide from Wisconsin's consumer protection department</a>, based on FTC alerts, these ads suggest or "guarantee" approval regardless of your history, ask for a fee before you get the money, and the loan never arrives. Calling it "insurance," "processing" or "paperwork" changes nothing.</p>
  <p><strong>Note: not every fee is a scam.</strong> The same guide explains that legitimate lenders may charge application, appraisal or credit report fees, but they disclose them clearly and usually take them from the loan, not demand them up front to "release" it. Paying for a review doesn't mean you're approved either.</p>
  <h2>Before paying, verify the lender in Puerto Rico</h2>
  <p>Puerto Rico's Office of the Commissioner of Financial Institutions (OCIF) has an <a href={OCIF} {...ext}>official licensee search</a> where you can confirm whether a loan company is licensed. Savings and credit cooperatives are supervised by COSSEC instead.</p>
  <Checklist title="Verify in this order" items={[
    "Ask for the full legal name, address and license number; a brand name isn't enough.",
    "Find the official channel yourself; don't use the link or phone number they sent.",
    "Compare name, license and contacts: a scammer can copy a real company's details.",
    "Call the company at a number you found yourself and ask if the offer is theirs.",
    "Get the amount, rate, fees, payments and total to repay in writing.",
  ]} />
  <h2>Signs to stop, not to hurry</h2>
  <CompareTable cols={["What to do"]} rows={[
    { label: "Guaranteed approval with no review", cells: ["Don't pay for that guarantee; verify the company"] },
    { label: "\"Pay now or lose the offer\"", cells: ["Stop the conversation and check everything separately"] },
    { label: "Payment to a person, not the company", cells: ["Ask who receives the money and why"] },
    { label: "Gift cards, Bitcoin or digital dollars", cells: ["Don't send funds to \"release\" anything"] },
    { label: "They ask for passwords, codes or a recovery phrase", cells: ["Never share them"] },
    { label: "Another fee appears after you pay", cells: ["Stop paying; keep the evidence"] },
  ]} />
  <p>Being asked for ID or proof of income can be part of a legitimate application. <strong>Order matters:</strong> first verify who's receiving your information and through which channel; then decide which documents to hand over. To see what lenders normally ask for, read <Link to="/en/blog/quick-loan-requirements-puerto-rico">what you need to apply for a quick loan</Link>.</p>
  <h2>If you already sent money or documents</h2>
  <p>Don't beat yourself up: urgency makes anyone lower their guard. Act quickly:</p>
  <ul>
    <li>Make no more payments and keep messages, receipts, numbers and destination addresses.</li>
    <li>Call your bank or payment service through its official channel and ask whether they can stop or trace the transfer, without assuming they can.</li>
    <li>If you shared passwords, change them from a trusted device.</li>
    <li>Report the fraud to the FTC at <a href={REPORT} {...ext}>ReportFraud.ftc.gov</a> and, if you shared personal data, follow the recovery plan at <a href={IDTHEFT} {...ext}>IdentityTheft.gov</a>.</li>
  </ul>
  <p>Also be wary of anyone promising to recover your money for another up-front payment.</p>
  <h2>Digital dollars: sending doesn't guarantee receiving</h2>
  <p>Sending digital dollars or Bitcoin to a supposed lender doesn't guarantee any loan. Those transfers usually can't be canceled once confirmed, and getting them back can be hard or impossible. A valid address only means the transfer is possible, not who's behind it. For more warning signs, read <Link to="/en/blog/what-is-scam-likely-calls-defi-security">what "Scam Likely" means</Link>.</p>
  <h2>Where Bóveda Market fits</h2>
  <p>Bóveda Market is a non-custodial app for saving in digital dollars and Bitcoin. It doesn't lend money, will never ask you to pay to "release" a loan and will never ask for your recovery phrase. Holding your own key gives you control, but it doesn't undo a transfer you authorized to a scammer; we explain it in <Link to="/en/blog/what-is-self-custody-crypto">what self-custody really means</Link>.</p>
  <Callout>Returns are variable and not guaranteed, and vaults aren't insured bank deposits. Never borrow counting on returns to pay off the debt.</Callout>
  <p>Your money deserves a pause. If you're asked to send money before receiving it, stop and verify. And so you don't depend on a loan for the next surprise, see <Link to="/en/blog/quick-loan-dont-burn-it-bitcoin">why a quick loan can cost you a lot</Link>.</p>
  <p className="text-sm text-muted-foreground">Sources checked on November 30, 2026: Wisconsin Department of Agriculture, Trade and Consumer Protection (advance-fee loans), OCIF (licensee search), FTC (ReportFraud.ftc.gov and IdentityTheft.gov). Illustrative scene, not a real case.</p>
</>;
