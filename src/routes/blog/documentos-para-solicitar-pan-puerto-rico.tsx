import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/documentos-para-solicitar-pan-puerto-rico";
export const Route = createFileRoute("/blog/documentos-para-solicitar-pan-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ADSEF = "https://serviciosenlinea.adsef.pr.gov/";
const REQ = "https://serviciosenlinea.adsef.pr.gov/ADSEFDIGITAL/Pdf/PAN%20Requisitos.pdf";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Imagina esta escena en Carolina: una señora revisa la compra que le queda para la semana y busca «cómo solicitar asistencia nutricional en Puerto Rico». Tiene la identificación en la cartera, recibos en una gaveta y los talonarios repartidos entre mensajes y correos. También guarda unos chavitos en una cuenta. Antes de empezar, le surge la duda: <strong>¿qué tengo que reunir, y qué digo de mis ahorros?</strong> La escena es ilustrativa, pero el enredo de papeles es muy real.</p>
  <h2>Empieza por la lista oficial</h2>
  <p>El Programa de Asistencia Nutricional (PAN) lo administra la ADSEF, del Departamento de la Familia. Su <a href={REQ} {...ext}>hoja oficial de requisitos del PAN</a> es la referencia para saber qué preparar. No uses listas de SNAP u otros programas de Estados Unidos: el PAN tiene sus propias reglas. Si quieres entender esa diferencia, lee <Link to="/blog/que-es-el-pan-y-snap-puerto-rico">qué es el PAN y por qué no es lo mismo que SNAP</Link>.</p>
  <h2>Una carpeta por tema, no una montaña de papeles</h2>
  <p>En arroz y habichuelas: es como preparar una receta. Antes de prender la estufa, pones cada ingrediente en la mesa. Esta tabla agrupa lo que pide la hoja oficial, según aplique a tu hogar:</p>
  <CompareTable cols={["Qué pide la hoja oficial"]} rows={[
    { label: "Identidad", cells: ["Identificación con foto de la persona encargada del hogar"] },
    { label: "Personas del hogar", cells: ["Nombre completo y seguro social de cada integrante"] },
    { label: "Residencia", cells: ["Un documento que muestre tu dirección residencial"] },
    { label: "Ciudadanía o estatus", cells: ["Prueba de ciudadanía o del estatus migratorio que corresponda"] },
    { label: "Menores", cells: ["Prueba de matrícula escolar de menores de 5 a 17 años"] },
    { label: "Ingresos", cells: ["Talonarios, pensiones, desempleo y otras ayudas"] },
    { label: "Recursos", cells: ["Cuentas de ahorro y corrientes, IRA, bonos, efectivo, acciones, vehículos y propiedades, entre otros"] },
  ]} />
  <p>Fuente de la tabla: <a href={REQ} {...ext}>hoja de requisitos del PAN de ADSEF</a>. Que un documento esté en la lista no significa que aplique a todos los hogares: confirma con ADSEF lo que corresponde a tu caso.</p>
  <h2>Si te falta un documento, pregunta por la alternativa</h2>
  <p>Quizás la factura está a nombre de un familiar, trabajas por tu cuenta y no tienes talonario, o acabas de perder el empleo. No inventes una certificación ni des por hecho que no puedes solicitar. Explica tu caso y pregunta qué otra evidencia aceptan. Antes de pagar por un documento, confirma que de verdad lo necesitas.</p>
  <blockquote>«No tengo este documento como lo piden. ¿Qué alternativa aceptan para acreditar mi situación?»</blockquote>
  <h2>¿Y si tienes ahorros en una cuenta o en dólares digitales?</h2>
  <p>La hoja oficial pide evidencia de recursos, incluidas cuentas de ahorro, efectivo y acciones. Que el dinero esté en una cooperativa, en una billetera o en una app no responde por sí solo cómo se informa. Pregúntale a ADSEF:</p>
  <ul>
    <li>¿Debo declarar este saldo, y en qué parte de la solicitud?</li>
    <li>¿Qué comprobante aceptan si no hay un estado de cuenta tradicional?</li>
    <li>¿Qué fecha debo usar para informar el saldo?</li>
    <li>¿Cómo informo los rendimientos, si los hay?</li>
  </ul>
  <p><strong>No asumas que un saldo no cuenta por estar fuera de un banco, ni que tenerlo te descalifica.</strong> Y no muevas ni escondas dinero para aparentar otra situación. Para ordenar estas preguntas, sigue con <Link to="/blog/ahorrar-y-recibir-ayudas">estás ahorrando y recibes ayudas: qué revisar para no poner en riesgo tus beneficios</Link>.</p>
  <h2>Antes de enviar: revisión de cinco minutos</h2>
  <Checklist title="Repasa antes de subir" items={[
    "Cada foto se lee completa, con buena luz y sin cortes.",
    "Los archivos tienen nombres claros, como «ingresos» o «residencia».",
    "Guardas los originales en tu carpeta.",
    "La solicitud la completa un adulto de 18 años o más; si no, toca ir a la oficina local.",
    "Entras por pr.gov o escribiendo la dirección de ADSEF Digital, nunca desde un anuncio o mensaje reenviado.",
  ]} />
  <p>Según la hoja oficial, en <a href={ADSEF} {...ext}>ADSEF Digital</a> puedes crear tu cuenta, solicitar, subir documentos y sacar cita. Si dudas entre hacerlo en línea o en persona, lee <Link to="/blog/solicitar-pan-en-linea-o-en-oficina">qué puedes hacer en línea y qué requiere ir a una oficina</Link>.</p>
  <h2>Dónde encaja Bóveda Market</h2>
  <p>Bóveda Market es una app sin custodia para ahorrar dinero propio en dólares digitales y Bitcoin. <strong>No tramita el PAN, no determina elegibilidad y no emite certificaciones para ADSEF.</strong> Si guardas dinero en la app, puedes consultar tu saldo en ella, pero pregúntale a ADSEF qué comprobante aceptan.</p>
  <Callout>Los rendimientos son variables y no garantizados, y las bóvedas no son depósitos asegurados por FDIC ni COSSEC. Primero van la comida, la vivienda y los gastos esenciales.</Callout>
  <p>Quédate con esto: una carpeta por tema, la lista oficial a mano y preguntas claras para lo que no sepas. Así llegas preparada y sin perder el día.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: ADSEF (ADSEF Digital y hoja de requisitos del PAN). Escena ilustrativa, no un caso real. Este artículo no sustituye las instrucciones ni la determinación de ADSEF.</p>
</>;

const EN = <>
  <p>Picture this in Carolina: a woman checks what's left of the week's groceries and searches "how to apply for nutrition assistance in Puerto Rico." Her ID is in her purse, receipts are in a drawer and pay stubs are scattered across texts and emails. She also keeps a little money in an account. Before starting, she wonders: <strong>what do I need to gather, and what do I say about my savings?</strong> The scene is illustrative, but the paper pile is very real.</p>
  <h2>Start with the official list</h2>
  <p>Puerto Rico's Nutrition Assistance Program (PAN) is run by ADSEF, part of the Department of the Family. Its <a href={REQ} {...ext}>official PAN requirements sheet</a> (in Spanish) is the reference for what to prepare. Don't use SNAP or other U.S. program lists: PAN has its own rules. To understand the difference, read <Link to="/en/blog/what-is-pan-vs-snap-puerto-rico">what PAN is and why it's not SNAP</Link>.</p>
  <h2>One folder per topic, not a pile of paper</h2>
  <p>Plain and simple: it's like a recipe. Before you turn on the stove, you put every ingredient on the counter. This table groups what the official sheet asks for, as it applies to your household:</p>
  <CompareTable cols={["What the official sheet asks for"]} rows={[
    { label: "Identity", cells: ["Photo ID of the head of household"] },
    { label: "Household members", cells: ["Full name and Social Security number of each member"] },
    { label: "Residence", cells: ["A document showing your home address"] },
    { label: "Citizenship or status", cells: ["Proof of citizenship or the applicable immigration status"] },
    { label: "Children", cells: ["Proof of school enrollment for children ages 5 to 17"] },
    { label: "Income", cells: ["Pay stubs, pensions, unemployment and other aid"] },
    { label: "Resources", cells: ["Savings and checking accounts, IRAs, bonds, cash, stocks, vehicles and property, among others"] },
  ]} />
  <p>Table source: <a href={REQ} {...ext}>ADSEF's PAN requirements sheet</a>. A document being on the list doesn't mean it applies to every household: confirm with ADSEF what fits your case.</p>
  <h2>If a document is missing, ask for the alternative</h2>
  <p>Maybe the bill is in a relative's name, you're self-employed and have no pay stub, or you just lost your job. Don't make up a certificate or assume you can't apply. Explain your case and ask what other evidence they accept. Before paying for a document, confirm you really need it.</p>
  <blockquote>"I don't have this document in the form requested. What alternative do you accept to show my situation?"</blockquote>
  <h2>What if you have savings in an account or in digital dollars?</h2>
  <p>The official sheet asks for proof of resources, including savings accounts, cash and stocks. Whether the money sits in a credit union, a wallet or an app doesn't by itself answer how to report it. Ask ADSEF:</p>
  <ul>
    <li>Do I need to report this balance, and in which part of the application?</li>
    <li>What proof do you accept if there's no traditional statement?</li>
    <li>Which date should I use to report the balance?</li>
    <li>How do I report earnings, if any?</li>
  </ul>
  <p><strong>Don't assume a balance doesn't count because it's outside a bank, or that having it disqualifies you.</strong> And don't move or hide money to look like a different situation. To organize these questions, continue with <Link to="/en/blog/saving-while-receiving-benefits">saving while receiving benefits: what to check so you don't put them at risk</Link>.</p>
  <h2>Before you submit: a five-minute check</h2>
  <Checklist title="Review before uploading" items={[
    "Every photo is fully readable, well lit and not cut off.",
    "Files have clear names, like \"income\" or \"residence\".",
    "You keep the originals in your folder.",
    "An adult 18 or older completes the application; otherwise, you'll need the local office.",
    "You go through pr.gov or type the ADSEF Digital address, never via an ad or forwarded message.",
  ]} />
  <p>According to the official sheet, on <a href={ADSEF} {...ext}>ADSEF Digital</a> you can create your account, apply, upload documents and book an appointment. If you're unsure whether to do it online or in person, read <Link to="/en/blog/apply-for-pan-online-or-in-person">what you can do online and what requires an office visit</Link>.</p>
  <h2>Where Bóveda Market fits</h2>
  <p>Bóveda Market is a non-custodial app for saving your own money in digital dollars and Bitcoin. <strong>It doesn't process PAN, doesn't determine eligibility and doesn't issue certificates for ADSEF.</strong> If you keep money in the app, you can check your balance there, but ask ADSEF what proof they accept.</p>
  <Callout>Returns are variable and not guaranteed, and vaults are not deposits insured by the FDIC or COSSEC. Food, housing and essential expenses come first.</Callout>
  <p>The takeaway: one folder per topic, the official list at hand and clear questions for what you don't know. That way you arrive prepared and don't lose the day.</p>
  <p className="text-sm text-muted-foreground">Sources consulted November 30, 2026: ADSEF (ADSEF Digital and PAN requirements sheet). Illustrative scene, not a real case. This article doesn't replace ADSEF's instructions or determination.</p>
</>;
