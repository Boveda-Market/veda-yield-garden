import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/llc-wyoming-vs-puerto-rico-privacidad";
const POST = "https://x.com/fravarez/status/2131902369688330390";
const WY = "https://sos.wyo.gov/Business/Docs/LLCFAQs.pdf";
const PR = "https://prcorpfiling.f1hst.com/";
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) {
  return <>
    <p className="text-lg font-medium">{en ? "Try this: search the public business registry for any freelancer you know. In many cases you’ll find, in seconds, the name of whoever registered the company and the address they listed. If that person works from home, that address is their house." : "Haz este experimento: busca en el registro público de empresas a cualquier profesional independiente que conozcas. En muchos casos verás, en segundos, el nombre de quien registró la compañía y la dirección que indicó. Si esa persona trabaja desde su casa, esa dirección es su hogar."}</p>

    <h2>{en ? "The problem: registering a business can publish your private life" : "El problema: registrar un negocio puede publicar tu vida privada"}</h2>
    <p>{en ? <>Business registries exist to be public: anyone can check who is behind a company and where to send legal notices. In Puerto Rico, the State Department’s <a href={PR} target="_blank" rel="noopener noreferrer">corporate registry [1]</a> lets anyone search entities, and the filings usually show the name of the person who signs or is authorized and the address provided. If you rent an office, that’s fine. If you program from your bedroom or bill clients from your laptop, the address you list is often your home.</> : <>Los registros de empresas existen para ser públicos: cualquiera puede ver quién está detrás de una compañía y a dónde enviarle notificaciones legales. En Puerto Rico, el <a href={PR} target="_blank" rel="noopener noreferrer">Registro de Corporaciones del Departamento de Estado [1]</a> permite buscar cualquier entidad, y los documentos suelen mostrar el nombre de quien firma o está autorizado y la dirección que se indicó. Si alquilas una oficina, no pasa nada. Si programas desde tu cuarto o facturas desde tu laptop, la dirección que pones suele ser la de tu casa.</>}</p>

    <h2>{en ? "The agitation: why this matters more today" : "La agitación: por qué esto pesa más hoy"}</h2>
    <p>{en ? "Thirty years ago, seeing a company’s file meant visiting an office in San Juan. Today it takes one click from any phone. Linking your name, your businesses and your home address in a public, searchable database creates concrete risks:" : "Hace treinta años, ver el expediente de una empresa requería ir a una oficina en San Juan. Hoy basta un clic desde cualquier celular. Tener tu nombre, tus negocios y la dirección de tu casa unidos en una base de datos pública y buscable crea riesgos concretos:"}</p>
    <Checklist title={en ? "What public exposure makes easier" : "Lo que facilita la exposición pública"} items={en ? [
      "Scams and social engineering: anyone can connect your social media profile with your door.",
      "Opportunistic lawsuits: in a dispute, the other side can see which companies you own before deciding how much to claim.",
      "Weaker separation: an LLC is meant to separate business and family; if both share a visible name and address, that wall gets thinner.",
    ] : [
      "Estafas e ingeniería social: cualquiera puede unir tu perfil en redes con la puerta de tu casa.",
      "Demandas oportunistas: en una disputa, la otra parte puede ver qué empresas tienes antes de decidir cuánto reclamar.",
      "Separación más débil: una LLC busca separar el negocio de la familia; si ambos comparten nombre y dirección visibles, esa muralla se adelgaza.",
    ]} />
    <p>{en ? <>If you manage savings in digital dollars or have a visible online presence, this matters even more. Read <Link to="/en/blog/bitcoin-privacy-35-cents">why financial privacy matters</Link> and the <Link to="/en/blog/defi-safety-impermanent-loss-wallet-keys">basics of protecting your keys</Link>.</> : <>Si manejas ahorros en dólares digitales o tienes presencia visible en internet, esto pesa aún más. Lee <Link to="/blog/privacidad-bitcoin-35-centavos">por qué importa la privacidad financiera</Link> y lo <Link to="/blog/seguridad-defi-perdida-impermanente-llaves">básico para proteger tus llaves</Link>.</>}</p>

    <h2>{en ? "The solution: how Wyoming privacy works" : "La solución: cómo funciona la privacidad de Wyoming"}</h2>
    <p>{en ? <>Wyoming is one of the states most used by people who value discretion. According to its <a href={WY} target="_blank" rel="noopener noreferrer">Secretary of State [2]</a>, forming an LLC requires a registered agent with an address in the state, and the public filing does not have to list members or managers. The agent—a firm that receives legal mail on your behalf—is the one who appears.</> : <>Wyoming es uno de los estados más usados por quienes valoran la discreción. Según su <a href={WY} target="_blank" rel="noopener noreferrer">Secretaría de Estado [2]</a>, para formar una LLC se requiere un agente registrado con dirección en el estado, y el documento público no tiene que incluir a los miembros ni a los gerentes. El que aparece es el agente: una firma que recibe la correspondencia legal por ti.</>}</p>
    <Checklist title={en ? "What it usually costs" : "Lo que suele costar"} items={en ? [
      "Annual report: from $60 per year, according to the state.",
      "Registered agent: a private service whose price varies by provider; compare before hiring.",
      "As a reference, a lawyer’s post points out that Delaware charges each LLC a higher fixed annual amount whether or not it has activity [3].",
    ] : [
      "Reporte anual: desde $60 al año, según el estado.",
      "Agente registrado: un servicio privado cuyo precio varía según el proveedor; compara antes de contratar.",
      "Como referencia, un abogado señala en su publicación que Delaware le cobra a cada LLC un monto anual fijo mayor, tenga actividad o no [3].",
    ]} />

    <h2>{en ? "Privacy is not tax secrecy" : "Privacidad no es secreto fiscal"}</h2>
    <p>{en ? "An anonymous LLC does not mean operating in the shadows. The IRS knows who is responsible for the company when you request its EIN, and banks ask for your identity to open an account. The difference is that this information stays with authorities and institutions, not on a public website any neighbor can browse." : "Una LLC anónima no significa operar en la sombra. El IRS sabe quién es el responsable de la empresa cuando pides su número patronal (EIN), y los bancos piden tu identidad para abrir la cuenta. La diferencia es que esa información queda con las autoridades y las instituciones, no en una página pública que cualquier vecino puede curiosear."}</p>
    <Callout>{en ? "Important for Puerto Rico residents: if you live in Puerto Rico and your Wyoming LLC does business here, you will generally have to register it as a foreign entity in Puerto Rico, and Puerto Rico taxes still apply. That filing can make some data public again. Wyoming does not replace local obligations; check your case with a lawyer or CPA before deciding." : "Importante si vives en Puerto Rico: si tu LLC de Wyoming hace negocios aquí, por lo general tendrás que registrarla como entidad foránea en Puerto Rico, y las contribuciones locales siguen aplicando. Ese registro puede volver a hacer públicos algunos datos. Wyoming no sustituye las obligaciones locales; revisa tu caso con un abogado o CPA antes de decidir."}</Callout>

    <h2>{en ? "How to decide" : "Cómo decidir"}</h2>
    <p>{en ? "If your business is a storefront, a café or a company with employees on the island, registering in Puerto Rico is the natural path. If your model is digital—remote services, software, global e-commerce or a holding entity for savings—it may be worth comparing whether a Wyoming structure protects your privacy better, always with professional advice." : "Si tu negocio es un local abierto al público, una cafetería o una empresa con empleados en la isla, registrarte en Puerto Rico es el camino natural. Si tu modelo es digital —servicios remotos, software, comercio electrónico global o una entidad para resguardar ahorros—, puede valer la pena comparar si una estructura en Wyoming protege mejor tu privacidad, siempre con asesoría profesional."}</p>
    <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? "Before choosing a state, search your own name in the public registry. What you find is exactly what a stranger would find." : "Antes de escoger un estado, busca tu propio nombre en el registro público. Lo que encuentres es justo lo que encontraría un desconocido."}</SofiaTip>
    <p>{en ? <>Keep reading: <Link to="/en/blog/what-is-self-custody-crypto">what self-custody means</Link> and <Link to="/en/guides/high-yield-vaults">the entry guide</Link>.</> : <>Sigue leyendo: <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link> y <Link to="/guias/bovedas-alto-rendimiento">la guía de entrada</Link>.</>}</p>

    <h2>{en ? "Sources" : "Fuentes"}</h2>
    <p>{en ? "[1] Puerto Rico State Department corporate registry. [2] Wyoming Secretary of State, LLC frequently asked questions. [3] Post by a corporate lawyer on X about Delaware and Wyoming LLC costs. This article is educational, not legal, tax or financial advice; fees and rules can change." : "[1] Registro de Corporaciones del Departamento de Estado de Puerto Rico. [2] Secretaría de Estado de Wyoming, preguntas frecuentes sobre LLC. [3] Publicación en X de un abogado corporativo sobre los costos de LLC en Delaware y Wyoming. Este artículo es educativo, no asesoría legal, contributiva ni financiera; las tarifas y reglas pueden cambiar."} <a href={POST} target="_blank" rel="noopener noreferrer">{en ? "See post [3]" : "Ver publicación [3]"}</a>.</p>
  </>;
}
