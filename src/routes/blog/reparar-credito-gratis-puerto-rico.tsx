import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/reparar-credito-gratis-puerto-rico";
const CONSUMIDOR = "https://consumidor.gov/credito/como-mejorar-su-credito";
const ACR = "https://www.annualcreditreport.com/";
const CROA = "https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title15-section1679b&num=0&edition=prelim";
const FCRA_DISPUTE = "https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title15-section1681i&num=0&edition=prelim";
const FCRA_TIME = "https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title15-section1681c&num=0&edition=prelim";
const IDTHEFT = "https://www.robodeidentidad.gov/";
const CFPB = "https://www.consumerfinance.gov/es/quejas/";

export const Route = createFileRoute("/blog/reparar-credito-gratis-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Imagina esta escena en Bayamón, Puerto Rico: quieres comprar un carro nuevo porque el viejo ya no da más. Acabas de cuadrar la compra, la gasolina y el recibo de luz, y antes de ir al concesionario te entra la duda: ¿cómo estará mi crédito? Buscas «como reparar tu credito gratis» y te salen anuncios que prometen subirte cien puntos en un mes. La pregunta llega rápido: ¿puedo resolverlo sin gastar los chavitos que me quedan? La escena es ilustrativa, no un testimonio, pero la decisión es real.</p>
  <h2>La respuesta corta: sí, lo puedes hacer tú</h2>
  <p>La guía oficial del gobierno federal lo dice sin rodeos: todo lo que una compañía de reparación de crédito puede hacer legalmente, tú lo puedes hacer por tu cuenta a bajo costo o sin costo, según <a href={CONSUMIDOR}>consumidor.gov</a>. Lo que nadie puede hacer, pagues lo que pagues, es borrar información negativa que es correcta y todavía vigente.</p>
  <p>Eso no convierte a todo servicio en estafa. Significa que, si contratas uno, pagas por tiempo y organización, no por un poder especial ni por un resultado garantizado.</p>
  <h2>Corregir no es borrar el pasado</h2>
  <p>Piensa en tu informe de crédito como la libreta de fiao del colmado. Si aparece una compra que no hiciste, se investiga y se corrige. Si la compra sí fue tuya, cambiar de libreta no elimina la cuenta.</p>
  <CompareTable cols={["Situación", "Qué puedes hacer", "Qué no esperar"]} rows={[
    { label: "Dato incorrecto", cells: ["Disputarlo gratis con evidencia", "Que se corrija sin pedirlo"] },
    { label: "Atraso real", cells: ["Ponerte al día y esperar que pierda peso", "Que una carta lo haga desaparecer"] },
    { label: "Cuenta que no es tuya", cells: ["Tratarlo como posible robo de identidad", "Que se resuelva solo con pagar"] },
  ]} />
  <p>La ley federal de informes de crédito (FCRA), que aplica en Puerto Rico, limita por cuánto tiempo se reporta lo negativo: en general siete años para atrasos y cuentas en cobro, y hasta diez para una bancarrota, según <a href={FCRA_TIME}>15 U.S.C. § 1681c</a>. Por eso «borrón inmediato» no existe, pero el tiempo sí juega a tu favor.</p>
  <h2>Un plan gratis en cuatro pasos</h2>
  <h3>1. Pide tus informes por el canal oficial</h3>
  <p>Las tres agencias principales (Equifax, Experian y TransUnion) te dan tus informes gratis cada semana en <a href={ACR}>AnnualCreditReport.com</a>, el único sitio autorizado por ley federal. No necesitas comprar una puntuación ni suscribirte a monitoreo para buscar errores; desconfía de cualquier página que te pida tarjeta para darte el informe «gratis».</p>
  <h3>2. Compáralos con tus papeles</h3>
  <p>Revisa nombre, dirección, cuentas, saldos y fechas de pago. Ten a mano estados de cuenta y recibos. Si el dato viene de tu banco o tu cooperativa, compáralo con sus documentos: el error puede haber nacido ahí y no en la agencia.</p>
  <h3>3. Disputa cada error, por escrito y con evidencia</h3>
  <p>Identifica el dato, explica por qué es incorrecto y adjunta copias, nunca originales. Cuando disputas ante la agencia, en general esta debe investigar en un plazo de treinta días, según <a href={FCRA_DISPUTE}>15 U.S.C. § 1681i</a>. También puedes escribirle a la entidad que reportó el dato. Si una cuenta no es tuya, sigue la ruta de <a href={IDTHEFT}>robodeidentidad.gov</a>, que es distinta. Si te cuesta redactar la carta, mira <Link to="/blog/como-reparar-credito-usando-chatgpt-puerto-rico">cómo usar ChatGPT para tu carta de disputa</Link> sin compartir tus datos.</p>
  <Callout>No disputes cuentas verdaderas como si fueran ajenas ni presentes reportes falsos de robo de identidad. Además de ser ilegal, no funciona: la verificación vuelve a poner el dato.</Callout>
  <h3>4. Atiende lo que sí debes</h3>
  <p>Paga a tiempo desde hoy y baja los saldos de las tarjetas, sin dejar al descubierto comida, vivienda o luz. Pagar una deuda vieja no la borra de inmediato del informe, pero los pagos puntuales recientes pesan cada vez más.</p>
  <h2>Antes de pagar, ojo al pillo</h2>
  <p>La Ley de Organizaciones de Reparación de Crédito (CROA) prohíbe a estas compañías cobrarte antes de completar el servicio que prometieron, y les exige un contrato escrito con tu derecho a cancelar en tres días hábiles, según <a href={CROA}>15 U.S.C. § 1679b</a> y las secciones siguientes.</p>
  <Checklist title="Señales para salir corriendo" items={[
    "Te piden pago por adelantado antes de hacer el trabajo.",
    "Garantizan una subida de puntos o borrar todos los atrasos.",
    "Te aconsejan no contactar tú a las agencias de crédito.",
    "Te proponen una «identidad de crédito nueva» con otro número.",
    "Te piden contraseñas de tu banco sin explicar para qué.",
  ]} />
  <p>Si algo no cuadra, puedes presentar una queja ante la <a href={CFPB}>CFPB</a>. Y si además te piden dinero para «liberar» un préstamo del carro, lee <Link to="/blog/senales-estafa-prestamo-puerto-rico">cómo detectar señales de estafa en préstamos</Link>. Si lo que te llegó es una carta de una compañía que no conoces, sigue con <Link to="/blog/te-cobra-otra-compania-puerto-rico">qué verificar cuando te cobra otra compañía</Link>.</p>
  <h2>Dónde encaja Bóveda Market, y dónde no</h2>
  <p>Bóveda Market no repara tu crédito: ahorrar en dólares digitales o Bitcoin no se reporta a las agencias ni sube tu puntuación. Lo que sí puede ayudar es tener un colchón para el pronto del carro sin volver a atrasarte. Para decidir el orden, lee <Link to="/blog/ahorrar-o-pagar-deudas">ahorrar o pagar deudas</Link>.</p>
  <p>Bóveda es una app sin custodia para ahorrar en dólares digitales y Bitcoin, con bóvedas inteligentes y Piloto automático. Los rendimientos son variables y no están garantizados; hay riesgos tecnológicos, de mercado y de liquidez, y una bóveda no es un depósito bancario asegurado. Antes de usarla, revisa <Link to="/blog/app-seguro-depositos-puerto-rico">cómo verificar si un saldo tiene seguro de depósitos</Link>.</p>
  <h2>Empieza por entender, no por pagar</h2>
  <p>Tu primer paso cuesta cero: pedir el informe esta semana y encerrar en un círculo el primer dato que no cuadre. Con información y constancia llegas al concesionario mejor parado que con una promesa comprada.</p>
  <p className="text-sm text-muted-foreground">Fuentes oficiales consultadas el 1 de diciembre de 2026: consumidor.gov (gobierno federal), AnnualCreditReport.com, 15 U.S.C. §§ 1679b, 1681c y 1681i, robodeidentidad.gov y CFPB, enlazados en el texto. Escena ilustrativa y contenido educativo; no es asesoría legal ni financiera.</p>
</>;

const EN = <>
  <p>Picture this scene in Bayamón, Puerto Rico: you want to buy a new car because the old one is done. You have just budgeted for groceries, gas and the power bill, and before heading to the dealership a doubt hits you: how is my credit? You search “how to repair your credit for free” and ads promise a hundred points in a month. One question comes quickly: can I sort this out without spending what little I have left? The scene is illustrative, not a testimonial, but the decision is real.</p>
  <h2>The short answer: yes, you can do it yourself</h2>
  <p>The federal government’s official guidance is blunt: anything a credit repair company can legally do, you can do yourself for little or no cost, according to <a href={CONSUMIDOR}>consumer.gov</a>. What nobody can do, however much you pay, is remove negative information that is accurate and still reportable.</p>
  <p>That does not make every service a scam. It means that if you hire one, you pay for time and organization, not special powers or a guaranteed result.</p>
  <h2>Correcting is not erasing the past</h2>
  <p>Think of your credit report as the corner store’s tab notebook. If it lists a purchase you never made, it gets investigated and fixed. If the purchase was yours, switching notebooks does not erase the bill.</p>
  <CompareTable cols={["Situation", "What you can do", "What not to expect"]} rows={[
    { label: "Wrong information", cells: ["Dispute it for free with evidence", "That it gets fixed without asking"] },
    { label: "A real late payment", cells: ["Catch up and let it lose weight over time", "That a letter makes it vanish"] },
    { label: "An account that isn’t yours", cells: ["Treat it as possible identity theft", "That paying it solves it"] },
  ]} />
  <p>The federal Fair Credit Reporting Act (FCRA), which applies in Puerto Rico, limits how long negative items are reported: generally seven years for late payments and collections, and up to ten for a bankruptcy, under <a href={FCRA_TIME}>15 U.S.C. § 1681c</a>. An “instant clean slate” does not exist, but time is on your side.</p>
  <h2>A free four-step plan</h2>
  <h3>1. Get your reports through the official channel</h3>
  <p>The three main bureaus (Equifax, Experian and TransUnion) give you free reports every week at <a href={ACR}>AnnualCreditReport.com</a>, the only site authorized by federal law. You do not need to buy a score or a monitoring plan to look for errors; be wary of any page asking for a card to give you a “free” report.</p>
  <h3>2. Compare them with your records</h3>
  <p>Check name, address, accounts, balances and payment dates. Keep statements and receipts at hand. If an item comes from your bank or credit union, compare it with their documents: the error may have started there, not at the bureau.</p>
  <h3>3. Dispute each error in writing, with evidence</h3>
  <p>Identify the item, explain why it is wrong and attach copies, never originals. When you dispute with a bureau, it generally must investigate within thirty days, under <a href={FCRA_DISPUTE}>15 U.S.C. § 1681i</a>. You can also write to the company that reported it. If an account is not yours, follow the separate path at <a href={IDTHEFT}>IdentityTheft.gov</a>. If writing the letter is the hard part, see <Link to="/en/blog/repair-credit-using-chatgpt-puerto-rico">how to use ChatGPT for your dispute letter</Link> without sharing your data.</p>
  <Callout>Do not dispute real accounts as someone else’s or file false identity theft reports. Besides being illegal, it does not work: verification puts the item back.</Callout>
  <h3>4. Deal with what you do owe</h3>
  <p>Pay on time from today on and bring card balances down, without leaving food, housing or power uncovered. Paying an old debt does not remove it from the report right away, but recent on-time payments count more and more.</p>
  <h2>Before you pay, watch out</h2>
  <p>The Credit Repair Organizations Act (CROA) bars these companies from charging you before they complete the promised service and requires a written contract with a three-business-day right to cancel, under <a href={CROA}>15 U.S.C. § 1679b</a> and the sections that follow.</p>
  <Checklist title="Signs to walk away" items={[
    "They ask for payment before doing the work.",
    "They guarantee a score increase or erasing every late payment.",
    "They tell you not to contact the credit bureaus yourself.",
    "They offer a “new credit identity” with another number.",
    "They ask for your bank passwords without explaining why.",
  ]} />
  <p>If something feels off, you can file a complaint with the <a href={CFPB}>CFPB</a>. If someone also asks for money to “release” a car loan, read <Link to="/en/blog/loan-scam-warning-signs-puerto-rico">how to spot loan scam warning signs</Link>. If what arrived is a letter from a company you do not know, continue with <Link to="/en/blog/another-company-collecting-debt-puerto-rico">what to check when another company collects</Link>.</p>
  <h2>Where Bóveda Market fits, and where it doesn’t</h2>
  <p>Bóveda Market does not repair your credit: saving in digital dollars or Bitcoin is not reported to the bureaus and does not raise your score. What can help is having a cushion for the car down payment without falling behind again. To decide the order, read <Link to="/en/blog/save-or-pay-off-debt">save or pay off debt</Link>.</p>
  <p>Bóveda is a non-custodial app for saving in digital dollars and Bitcoin, with smart vaults and Autopilot. Returns are variable and not guaranteed; there are technology, market and liquidity risks, and a vault is not an insured bank deposit. Before using it, read <Link to="/en/blog/app-deposit-insurance-puerto-rico">how to check whether a balance has deposit insurance</Link>.</p>
  <h2>Start by understanding, not paying</h2>
  <p>Your first step costs nothing: request your report this week and circle the first item that doesn’t add up. With information and consistency you will reach the dealership in better shape than with a purchased promise.</p>
  <p className="text-sm text-muted-foreground">Official sources consulted December 1, 2026: consumer.gov (federal government), AnnualCreditReport.com, 15 U.S.C. §§ 1679b, 1681c and 1681i, IdentityTheft.gov and the CFPB, linked in the text. Illustrative scene and educational content; not legal or financial advice.</p>
</>;
