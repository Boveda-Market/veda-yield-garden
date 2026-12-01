import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/te-cobra-otra-compania-puerto-rico";
const CFPB_ES = "https://www.consumerfinance.gov/es/obtener-respuestas/que-debo-hacer-cuando-un-cobrador-de-deudas-se-comunica-conmigo-es-1695/";
const CFPB_TERMS_ES = "https://www.consumerfinance.gov/consumer-tools/debt-collection/answers/key-terms/";
const CFPB_DISPUTE_ES = "https://www.consumerfinance.gov/ask-cfpb/can-a-debt-collector-still-collect-a-debt-after-ive-disputed-it-en-338/";
const CFPB_RIGHTS_ES = "https://files.consumerfinance.gov/f/documents/cfpb_know_your_rights_when_debt_collector_calls_handout_es.pdf";
const FDCPA = "https://uscode.house.gov/us/usc/119-149/t15/s1692g/";
const DACO = "https://www.daco.pr.gov/";
const DACO_REGLAMENTO = "https://docs.pr.gov/files/DACO/Reglamentos/6451.pdf";
const CODIGO_CIVIL = "https://faolex.fao.org/docs/pdf/pue205215.pdf";

export const Route = createFileRoute("/blog/te-cobra-otra-compania-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Imagina esta escena en Bayamón, Puerto Rico: estás cuadrando la compra y la luz cuando llega un mensaje sobre una tarjeta que dejaste de pagar. Reconoces el banco original, pero no la compañía que ahora exige dinero. Tienes unos chavitos en una cooperativa y algo en una app de dólares digitales. ¿Retiras para resolver, o primero preguntas? La escena es ilustrativa, no un testimonio, pero el miedo es real: nadie quiere pagarle a un desconocido.</p>
  <h2>La respuesta corta: sí, pero eso no valida cualquier cobro</h2>
  <p>En términos generales, una deuda puede venderse o cederse a otra empresa, y también puede encargarse su cobro sin venderla. La Oficina para la Protección Financiera del Consumidor (CFPB) explica que las compañías que compran deudas vencidas a otras empresas y luego intentan cobrarlas se consideran cobradores de deudas, igual que una agencia de cobros.</p>
  <p>Por eso la búsqueda «es legal vender deudas» esconde dos preguntas distintas: si puede cambiar quien te cobra, y si quien te contacta tiene derecho a cobrarte <em>esa</em> cantidad. Que la primera respuesta sea «sí» no demuestra la segunda. Piensa en una carpeta que cambia de escritorio: moverla no corrige un saldo equivocado ni convierte una cuenta ajena en tu obligación.</p>
  <CompareTable cols={["Situación", "Qué significa", "Qué necesitas aclarar"]} rows={[
    { label: "Venta de deuda", cells: ["Otra entidad adquiere la obligación", "Quién es el acreedor actual y cómo se identifica tu cuenta"] },
    { label: "Gestión de cobro", cells: ["Una agencia cobra por encargo de un acreedor", "A quién representa y si está autorizada para operar"] },
    { label: "Suplantación", cells: ["Alguien aparenta un derecho a cobrar que no tiene", "La identidad por un canal independiente al del mensaje"] },
  ]} />
  <p>Un nombre desconocido no demuestra fraude, y que conozcan tu dirección o parte de tu cuenta tampoco demuestra legitimidad. Si la obligación empezó en un banco o en una cooperativa de Puerto Rico, contacta a esa institución con un estado de cuenta anterior o un canal oficial que localices por tu cuenta, y pregunta si vendió la deuda o solo encargó el cobro.</p>
  <h2>Lo que la ley federal exige antes de que pagues</h2>
  <p>La Ley de Prácticas Justas en el Cobro de Deudas (FDCPA) protege deudas personales, familiares o del hogar, y sus reglas aplican en Puerto Rico. Cuando un cobrador te contacta por primera vez, en general debe darte la información de validación en esa comunicación inicial o dentro de los cinco días siguientes, según explica la <a href={CFPB_ES}>guía de la CFPB sobre qué hacer cuando te contacta un cobrador</a>.</p>
  <p>Esa información incluye el nombre del acreedor, el monto que supuestamente debes y cómo disputar la deuda; el texto de la ley está en <a href={FDCPA}>15 U.S.C. § 1692g</a>. Si no te la dan o no pueden darla, la propia CFPB lo señala como una señal de posible estafa: no entregues datos sensibles antes de confirmar con quién hablas.</p>
  <Callout>Pide la información por escrito antes de comprometerte a pagar. Si reconoces la deuda, un plan de pago puede tener sentido; si no la reconoces o el saldo no cuadra, la disputa escrita es el paso que activa la protección.</Callout>
  <h2>Los treinta días que valen oro</h2>
  <p>Una vez recibes la información de validación, tienes treinta días para disputar la deuda por escrito. Si lo haces dentro de ese plazo, el cobrador cubierto debe detener el cobro de la parte disputada hasta enviarte la verificación que responde a tu disputa, como explica la <a href={CFPB_DISPUTE_ES}>respuesta oficial de la CFPB sobre cobrar una deuda disputada</a>. Eso no borra la deuda: obliga a mostrar papeles.</p>
  <p>Un mensaje inicial puede ser tan simple como: «Disputo esta deuda porque no reconozco la cuenta o considero incorrecto el saldo. Solicito su verificación y la identificación del acreedor original, si es distinto del actual». Usa el canal indicado para disputas y guarda prueba del envío. Una llamada sirve para preguntar, pero no sustituye la carta que activa esta protección.</p>
  <h2>En Puerto Rico, la agencia también se verifica</h2>
  <p>Además de la ley federal, las agencias de cobros que operan en la isla se rigen por la Ley Núm. 143 de 1968 y su <a href={DACO_REGLAMENTO}>Reglamento sobre Agencias de Cobros</a>, que exige licencia y faculta al Departamento de Asuntos del Consumidor (DACO) a investigar, emitir órdenes de cese y desista y sancionar. Si algo no cuadra, puedes presentar una queja en <a href={DACO}>DACO</a> y, en paralelo, ante la CFPB.</p>
  <Checklist title="Antes de transferir un dólar" items={[
    "Anoté el nombre legal de la empresa, su dirección postal y su teléfono, buscados por mi cuenta.",
    "Confirmé quién es el acreedor actual y, si es distinto, el acreedor original.",
    "Pedí el desglose del saldo: intereses, cargos, pagos y créditos desde la fecha que indiquen.",
    "Pregunté si compraron la deuda o cobran por encargo, y si tienen licencia para operar en Puerto Rico.",
    "Guardé cartas, sobres, mensajes y comprobantes con las fechas de cada aviso.",
  ]} />
  <h2>El informe de crédito y el tiempo que ha pasado</h2>
  <p>Revisa tus informes de crédito y compara acreedores, saldos y estados. Una venta puede reflejarse con registros distintos, y eso no significa que debas pagar dos veces lo mismo. Que una cuenta aparezca no prueba que sea exacta; que no aparezca tampoco prueba que no exista. La disputa ante el informe es un trámite distinto al de la carta al cobrador.</p>
  <p>Si la deuda es vieja, conviene consultar antes de reconocerla o hacer un pago parcial. En Puerto Rico, las acciones personales de todo tipo prescriben a los cuatro años, salvo que la ley fije un plazo distinto, según el <a href={CODIGO_CIVIL}>Código Civil de 2020</a>, y un pago o un reconocimiento puede reiniciar ese conteo. La CFPB recomienda averiguar el plazo aplicable antes de pagar una deuda antigua. Y si recibes una demanda, no la ignores: pedir validación no sustituye contestar al tribunal en el plazo que corresponda.</p>
  <h2>Dónde encaja Bóveda Market, sin sacar dinero por susto</h2>
  <p>Antes de retirar ahorros para cerrar un cobro, confirma destinatario, cantidad y condiciones. Si negocias un acuerdo, pide sus términos por escrito y conserva el recibo. Bóveda Market es una app sin custodia para ahorrar en dólares digitales y Bitcoin, con bóvedas inteligentes y Piloto automático: no verifica cobradores ni sustituye asesoría legal.</p>
  <p>Los rendimientos son variables y no están garantizados; existen riesgos tecnológicos, de mercado y de liquidez. Bitcoin puede perder valor y los dólares digitales pueden desviarse de su referencia al dólar, y una bóveda no equivale a un depósito bancario asegurado. Si el cobro aprieta, revisa primero <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué es la liquidez y cuándo puedes usar el dinero de tu cuenta o app</Link>.</p>
  <p>Para seguir ordenando el resto de tus ahorros mientras resuelves el cobro, lee <Link to="/blog/ahorrar-o-pagar-deudas">ahorrar o pagar deudas: cómo decidir el orden</Link> y, si te piden dinero por adelantado para «liberar» un préstamo, <Link to="/blog/senales-estafa-prestamo-puerto-rico">cómo detectar señales de estafa</Link>. La protección de tu saldo también importa: <Link to="/blog/app-seguro-depositos-puerto-rico">cómo verificar si un saldo tiene seguro de depósitos</Link>.</p>
  <h2>Primero claridad, después el próximo paso</h2>
  <p>Que cambie quien cobra no significa que hayas perdido tus derechos. Verifica, documenta y atiende los plazos. La meta no es evadir una obligación válida: es resolverla sin pagar a ciegas ni quedarte pelao por el susto. Ojo al pillo, pero sin pánico: primero la información por escrito, después el pago.</p>
  <p className="text-sm text-muted-foreground">Fuentes oficiales consultadas el 1 de diciembre de 2026: CFPB (guía en español, disputa de deudas y folleto de derechos), 15 U.S.C. § 1692g, DACO con su Reglamento sobre Agencias de Cobros y el Código Civil de Puerto Rico de 2020, todos enlazados en el texto. Escena ilustrativa y contenido educativo; no es asesoría legal ni sustituye la revisión de tu caso con un profesional.</p>
</>;

const EN = <>
  <p>Picture this in Bayamón, Puerto Rico: you are sorting out the grocery bill and the electricity when a message arrives about a card you stopped paying. You recognize the original bank, but not the company now demanding money. You have some savings at a cooperative and a little in a digital-dollar app. Do you withdraw to make it go away, or ask questions first? The scene is illustrative, not a testimonial, but the worry is real: nobody wants to pay a stranger.</p>
  <h2>The short answer: yes, but that does not validate any collection</h2>
  <p>In general, a debt can be sold or assigned to another company, and its collection can also be handed to someone else without being sold. The Consumer Financial Protection Bureau (CFPB) explains that companies that buy past-due debts from other businesses and then try to collect them are debt collectors, just like a collection agency.</p>
  <p>So the search “is it legal to sell debts” hides two different questions: whether the person collecting can change, and whether the one contacting you has the right to collect <em>that</em> amount. A yes to the first does not prove the second. Think of a folder that moves to another desk: moving it does not fix a wrong balance or turn someone else’s account into your obligation.</p>
  <CompareTable cols={["Situation", "What it means", "What you need to clarify"]} rows={[
    { label: "Debt sold", cells: ["Another entity acquires the obligation", "Who the current creditor is and how your account is identified"] },
    { label: "Collection assigned", cells: ["An agency collects on behalf of a creditor", "Whom it represents and whether it is authorized to operate"] },
    { label: "Impersonation", cells: ["Someone pretends to a right to collect they do not have", "Identity verified through a channel other than the message"] },
  ]} />
  <p>An unfamiliar name does not prove fraud, and the fact that they know your address or part of your account does not prove legitimacy either. If the obligation started at a bank or cooperative in Puerto Rico, contact that institution using an old statement or an official channel you find yourself, and ask whether the debt was sold or only its collection was assigned.</p>
  <h2>What federal law requires before you pay</h2>
  <p>The Fair Debt Collection Practices Act (FDCPA) covers personal, family and household debts, and its rules apply in Puerto Rico. When a collector first contacts you, they generally must provide validation information in that initial communication or within five days, as the <a href={CFPB_ES}>CFPB guide on what to do when a debt collector contacts you</a> explains.</p>
  <p>That information includes the creditor’s name, the amount you supposedly owe and how to dispute the debt; the statutory text is in <a href={FDCPA}>15 U.S.C. § 1692g</a>. If the collector does not or cannot provide it, the CFPB itself flags that as a possible scam: do not hand over sensitive information before you confirm who you are talking to.</p>
  <Callout>Ask for the information in writing before agreeing to pay. If you recognize the debt, a repayment plan may make sense; if you do not, or the balance does not add up, the written dispute is the step that triggers the protection.</Callout>
  <h2>The thirty days that count</h2>
  <p>Once you receive validation information, you have thirty days to dispute the debt in writing. If you do so within that window, the covered collector must stop collecting the disputed part until it sends verification that responds to your dispute, as the <a href={CFPB_DISPUTE_ES}>official CFPB answer on collecting a disputed debt</a> explains. That does not erase the debt: it forces them to show the paperwork.</p>
  <p>A first message can be as simple as: “I dispute this debt because I do not recognize the account or I consider the balance incorrect. Please provide verification and identify the original creditor if it differs from the current one.” Use the channel they list for disputes and keep proof of sending. A phone call is fine for asking questions, but it does not replace the letter that activates this protection.</p>
  <h2>In Puerto Rico, the agency itself is verified</h2>
  <p>Beyond federal law, collection agencies operating on the island answer to Law No. 143 of 1968 and its <a href={DACO_REGLAMENTO}>Regulation on Collection Agencies</a>, which requires a license and empowers the Department of Consumer Affairs (DACO) to investigate, issue cease-and-desist orders and impose sanctions. If something does not add up, you can file a complaint with <a href={DACO}>DACO</a> and, in parallel, with the CFPB.</p>
  <Checklist title="Before you send a dollar" items={[
    "I wrote down the company’s legal name, mailing address and phone number, looked up on my own.",
    "I confirmed who the current creditor is and, if different, the original creditor.",
    "I asked for an itemization of the balance: interest, fees, payments and credits since the stated date.",
    "I asked whether they bought the debt or collect on assignment, and whether they are licensed to operate in Puerto Rico.",
    "I kept letters, envelopes, messages and receipts with the date of every notice.",
  ]} />
  <h2>The credit report and the time that has passed</h2>
  <p>Check your credit reports and compare creditors, balances and statuses. A sale can show up as separate records, and that does not mean you owe the same obligation twice. An account appearing does not prove it is accurate; not appearing does not prove it does not exist. Disputing with the credit reporting companies is a different process from the letter to the collector.</p>
  <p>If the debt is old, get advice before acknowledging it or making a partial payment. In Puerto Rico, personal actions of every kind prescribe in four years unless a law sets a different term, under the <a href={CODIGO_CIVIL}>2020 Civil Code</a>, and a payment or an acknowledgment can restart that count. The CFPB advises finding out the applicable time limit before paying an old debt. And if you are served with a lawsuit, do not ignore it: asking for validation does not replace answering the court within the required deadline.</p>
  <h2>Where Bóveda Market fits, without pulling money out of fear</h2>
  <p>Before withdrawing savings to close a collection, confirm the recipient, the amount and the conditions. If you negotiate an agreement, ask for its terms in writing and keep the receipt. Bóveda Market is a noncustodial app for saving in digital dollars and Bitcoin, with smart vaults and an Autopilot: it does not verify collectors and does not replace legal advice.</p>
  <p>Returns are variable and not guaranteed; there are technological, market and liquidity risks. Bitcoin can lose value, digital dollars can drift from the dollar, and a vault is not equivalent to an insured bank deposit. If the collection is squeezing you, first read <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity is and when you can use the money in your account or app</Link>.</p>
  <p>To keep the rest of your savings in order while you resolve the collection, read <Link to="/en/blog/save-or-pay-off-debt">saving or paying off debt: how to choose the order</Link> and, if someone asks for money up front to “release” a loan, <Link to="/en/blog/loan-scam-warning-signs-puerto-rico">how to spot scam warning signs</Link>. Protecting your balance matters too: <Link to="/en/blog/app-deposit-insurance-puerto-rico">how to check whether a balance has deposit insurance</Link>.</p>
  <h2>Clarity first, then the next step</h2>
  <p>A change of who collects does not mean you lost your rights. Verify, document and respect the deadlines. The goal is not to dodge a valid obligation: it is to settle it without paying blind and without being left with nothing because of a scare. Get the information in writing first, then pay.</p>
  <p className="text-sm text-muted-foreground">Official sources checked December 1, 2026: CFPB (Spanish and English guidance on debt collection and disputes), 15 U.S.C. § 1692g, DACO with its Regulation on Collection Agencies and Puerto Rico’s 2020 Civil Code, all linked in the text. Illustrative scene and educational content; not legal advice and not a substitute for reviewing your case with a professional.</p>
</>;
