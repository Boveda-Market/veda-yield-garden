import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/solicitar-pan-en-linea-o-en-oficina";
export const Route = createFileRoute("/blog/solicitar-pan-en-linea-o-en-oficina")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ADSEF = "https://serviciosenlinea.adsef.pr.gov/";
const REQ = "https://serviciosenlinea.adsef.pr.gov/ADSEFDIGITAL/Pdf/PAN%20Requisitos.pdf";
const SUMMARY = "https://www.fna.usda.gov/nap/pr/summary";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Imagina esta escena en Ponce: un vecino termina su turno, revisa lo que queda en la nevera y busca en el celular «asistencia nutricional online». Quiere solicitar el PAN, pero no quiere coger la guagua, gastar en gasolina ni pedir otro día libre en el trabajo sin saber si hace falta. La escena es ilustrativa, pero la duda es muy real: <strong>¿qué puedo resolver desde casa y qué me obliga a ir a la oficina?</strong></p>
  <h2>La respuesta corta</h2>
  <p>El Programa de Asistencia Nutricional (PAN) lo administra la ADSEF, del Departamento de la Familia. Su canal en línea es <a href={ADSEF} {...ext}>ADSEF Digital</a>. Según la <a href={REQ} {...ext}>hoja oficial de requisitos del PAN</a>, desde ahí puedes crear una cuenta, hacer la solicitud, subir documentos y sacar cita. También se llega por el portal pr.gov, en el ícono de ADSEF Digital. Si no hay un adulto de 18 años o más que complete la solicitud, toca ir a la oficina local.</p>
  <h2>En línea o en la oficina: qué dice la fuente oficial</h2>
  <CompareTable cols={["En ADSEF Digital", "En la oficina local"]} rows={[
    { label: "Solicitar", cells: ["Sí, con cuenta propia", "Sí; obligatorio si no hay un adulto de 18+ que complete la solicitud"] },
    { label: "Documentos", cells: ["Se pueden subir en la plataforma", "Lleva los que te indiquen"] },
    { label: "Cita", cells: ["Se puede sacar en línea", "Confirma día, hora y oficina antes de salir"] },
    { label: "Decisión", cells: ["Enviar no es lo mismo que ser aprobado", "La determinación la toma ADSEF"] },
  ]} />
  <p>Fuente de la tabla: <a href={REQ} {...ext}>hoja de requisitos del PAN de ADSEF</a>. Entrevistas, recertificaciones y otros trámites pueden tener instrucciones propias: si te piden comparecer, confírmalo por un canal oficial de ADSEF.</p>
  <h2>Antes de empezar, ten esto a mano</h2>
  <p>En arroz y habichuelas: subir documentos claros desde el primer día te puede ahorrar un viaje. La hoja oficial pide, según aplique:</p>
  <Checklist title="Documentos según la hoja oficial" items={[
    "Identificación con foto de la persona encargada del hogar.",
    "Un documento que muestre tu dirección residencial.",
    "Nombre completo y seguro social de cada persona del hogar.",
    "Prueba de ciudadanía o del estatus migratorio que corresponda.",
    "Prueba de matrícula escolar de menores de 5 a 17 años.",
    "Evidencia de recursos: cuentas de ahorro y corrientes, IRA, bonos, efectivo, acciones, vehículos y propiedades.",
    "Ingresos del hogar: talonarios, pensiones, desempleo y otras ayudas.",
  ]} />
  <p>Toma las fotos con buena luz y que se lean completas. Guarda el comprobante o la confirmación que te dé el sistema con la fecha del envío.</p>
  <h2>Cuida tus datos</h2>
  <p>Entra siempre escribiendo la dirección oficial o desde pr.gov, no desde un anuncio o un mensaje reenviado. Nadie legítimo te cobra por «aprobarte» el PAN ni te pide tu contraseña para acelerar el trámite. Si usas un celular prestado, cierra la sesión al terminar. Para reconocer estas trampas, lee <Link to="/blog/senales-estafa-prestamo-puerto-rico">cómo detectar señales de estafa</Link>.</p>
  <h2>Tus ahorros también se informan</h2>
  <p>La hoja de ADSEF pide evidencia de recursos, incluidas cuentas de ahorro y acciones. Si tienes dinero guardado en otro sitio, incluso en una app, pregunta a ADSEF cómo informarlo en vez de suponer que no cuenta. Te ayudamos a ordenar esas preguntas en <Link to="/blog/ahorrar-y-recibir-ayudas">qué revisar si ahorras y recibes ayudas</Link>, y explicamos la diferencia entre el PAN y SNAP en <Link to="/blog/que-es-el-pan-y-snap-puerto-rico">qué es el PAN y por qué no es lo mismo que SNAP</Link>.</p>
  <h2>Dónde encaja Bóveda Market, y dónde no</h2>
  <p>Bóveda Market es una app sin custodia para ahorrar dinero propio en dólares digitales y Bitcoin. <strong>No tramita el PAN, no determina elegibilidad y no recibe ni mueve beneficios.</strong> Si te interesa entender cómo funcionan los dólares en el celular, lee <Link to="/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos">cómo tener dólares en el celular sin cuenta bancaria en Estados Unidos</Link>.</p>
  <Callout>Los rendimientos son variables y no garantizados, y las bóvedas no son depósitos asegurados por FDIC ni COSSEC. Primero van la comida, la vivienda y los gastos esenciales.</Callout>
  <p>Quédate con esto: casi todo empieza en ADSEF Digital, pero enviar no es lo mismo que ser aprobado. Prepara los documentos, guarda tus comprobantes y confirma cualquier visita antes de salir. Así no pierdes ni el día ni el pasaje.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: ADSEF (ADSEF Digital y hoja de requisitos del PAN) y USDA (<a href={SUMMARY} {...ext}>resumen del PAN de Puerto Rico</a>). Escena ilustrativa, no un caso real. Este artículo no sustituye las instrucciones ni la determinación de ADSEF.</p>
</>;

const EN = <>
  <p>Picture this in Ponce: a neighbor finishes his shift, checks what's left in the fridge and searches his phone for "asistencia nutricional online." He wants to apply for PAN, but he doesn't want to ride the público, spend on gas or ask for another day off without knowing if it's needed. It's an illustrative scene, but the question is real: <strong>what can I handle from home, and what requires a trip to the office?</strong></p>
  <h2>The short answer</h2>
  <p>Puerto Rico's Nutrition Assistance Program (PAN) is run by ADSEF, part of the Department of the Family. Its online channel is <a href={ADSEF} {...ext}>ADSEF Digital</a>. According to the <a href={REQ} {...ext}>official PAN requirements sheet</a> (in Spanish), there you can create an account, apply, upload documents and book an appointment. You can also reach it from the pr.gov portal, through the ADSEF Digital icon. If no adult 18 or older can complete the application, you'll need to visit the local office.</p>
  <h2>Online or in person: what the official source says</h2>
  <CompareTable cols={["On ADSEF Digital", "At the local office"]} rows={[
    { label: "Apply", cells: ["Yes, with your own account", "Yes; required if no adult 18+ completes the application"] },
    { label: "Documents", cells: ["Can be uploaded on the platform", "Bring the ones you're told to"] },
    { label: "Appointment", cells: ["Can be booked online", "Confirm date, time and office before leaving"] },
    { label: "Decision", cells: ["Submitting isn't the same as approval", "ADSEF makes the determination"] },
  ]} />
  <p>Table source: <a href={REQ} {...ext}>ADSEF's PAN requirements sheet</a>. Interviews, recertifications and other steps may have their own instructions: if you're asked to appear in person, confirm it through an official ADSEF channel.</p>
  <h2>Before you start, have this ready</h2>
  <p>Plain and simple: uploading clear documents on day one can save you a trip. The official sheet asks for, as applicable:</p>
  <Checklist title="Documents per the official sheet" items={[
    "Photo ID of the head of household.",
    "A document showing your home address.",
    "Full name and Social Security number of each household member.",
    "Proof of citizenship or the applicable immigration status.",
    "Proof of school enrollment for children ages 5 to 17.",
    "Proof of resources: savings and checking accounts, IRAs, bonds, cash, stocks, vehicles and property.",
    "Household income: pay stubs, pensions, unemployment and other aid.",
  ]} />
  <p>Take photos in good light so every page is fully readable. Save any receipt or confirmation the system gives you, with the submission date.</p>
  <h2>Protect your data</h2>
  <p>Always type the official address or go through pr.gov, never through an ad or a forwarded message. No legitimate party charges you to "approve" your PAN or asks for your password to speed things up. If you use a borrowed phone, sign out when you're done. To spot these traps, read <Link to="/en/blog/loan-scam-warning-signs-puerto-rico">how to spot scam warning signs</Link>.</p>
  <h2>Your savings get reported too</h2>
  <p>ADSEF's sheet asks for proof of resources, including savings accounts and stocks. If you keep money somewhere else, even in an app, ask ADSEF how to report it instead of assuming it doesn't count. We help you organize those questions in <Link to="/en/blog/saving-while-receiving-benefits">what to check if you save and receive benefits</Link>, and explain how PAN differs from SNAP in <Link to="/en/blog/what-is-pan-vs-snap-puerto-rico">what PAN is and why it's not SNAP</Link>.</p>
  <h2>Where Bóveda Market fits, and where it doesn't</h2>
  <p>Bóveda Market is a non-custodial app for saving your own money in digital dollars and Bitcoin. <strong>It doesn't process PAN, doesn't determine eligibility and doesn't receive or move benefits.</strong> If you want to understand how dollars on your phone work, read <Link to="/en/blog/dollars-on-your-phone-without-us-bank-account">how to hold dollars on your phone without a U.S. bank account</Link>.</p>
  <Callout>Returns are variable and not guaranteed, and vaults are not deposits insured by the FDIC or COSSEC. Food, housing and essential expenses come first.</Callout>
  <p>The takeaway: almost everything starts on ADSEF Digital, but submitting isn't the same as being approved. Prepare your documents, keep your receipts and confirm any visit before you head out. That way you don't lose the day or the fare.</p>
  <p className="text-sm text-muted-foreground">Sources consulted November 30, 2026: ADSEF (ADSEF Digital and PAN requirements sheet) and USDA (<a href={SUMMARY} {...ext}>Puerto Rico NAP summary</a>). Illustrative scene, not a real case. This article doesn't replace ADSEF's instructions or determination.</p>
</>;
