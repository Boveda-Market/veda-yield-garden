import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/que-es-el-pan-y-snap-puerto-rico";
export const Route = createFileRoute("/blog/que-es-el-pan-y-snap-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const SUMMARY = "https://www.fna.usda.gov/nap/pr/summary";
const NAP = "https://www.fna.usda.gov/nap";
const ADSEF = "https://serviciosenlinea.adsef.pr.gov/";
const REQ = "https://serviciosenlinea.adsef.pr.gov/ADSEFDIGITAL/Pdf/PAN%20Requisitos.pdf";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Imagina esta escena en Carolina: una vecina revisa la lista de compra antes de salir al supermercado. Entre la comida, la luz y la gasolina, los chavitos no rinden como antes. Busca en el celular «qué es asistencia nutricional suplementaria» y le salen páginas sobre SNAP. Pero en su casa siempre le han dicho «el PAN». La escena es ilustrativa, pero la confusión es real: <strong>SNAP y el PAN ayudan con la comida, pero no son el mismo programa</strong>.</p>
  <h2>La respuesta corta</h2>
  <p>SNAP es el Programa de Asistencia Nutricional Suplementaria de Estados Unidos (<em>Supplemental Nutrition Assistance Program</em>). Puerto Rico no usa SNAP: tiene su propio Programa de Asistencia Nutricional, el PAN. Según el <a href={SUMMARY} {...ext}>resumen oficial del Departamento de Agricultura federal (USDA)</a>, el Congreso creó en 1982 una subvención en bloque con tope para Puerto Rico, y el PAN es un programa separado de SNAP.</p>
  <h2>PAN y SNAP: parecidos en propósito, distintos en funcionamiento</h2>
  <p>Piensa en dos guaguas que van al mismo destino por rutas distintas. El USDA explica que la subvención del PAN es una cantidad fija que el Congreso autoriza cada año; Puerto Rico diseña sus propias reglas y las aprueba el USDA en un plan anual. Por eso, si aumenta la participación, los beneficios pueden bajar para no pasarse del tope. El mismo resumen indica que el PAN tiene límites de ingreso y beneficios máximos más bajos que SNAP.</p>
  <CompareTable cols={["PAN en Puerto Rico", "SNAP"]} rows={[
    { label: "Nombre", cells: ["Programa de Asistencia Nutricional", "Programa de Asistencia Nutricional Suplementaria"] },
    { label: "Quién lo administra", cells: ["ADSEF, del Departamento de la Familia", "Agencias de cada estado, bajo reglas federales"] },
    { label: "Financiamiento", cells: ["Subvención federal fija (en bloque)", "Beneficios según reglas federales de elegibilidad"] },
    { label: "Reglas", cells: ["Las diseña Puerto Rico y las aprueba el USDA cada año", "Las fija la ley federal"] },
    { label: "Dónde orientarte", cells: ["ADSEF Digital u oficina local", "La agencia de tu estado"] },
  ]} />
  <p>Fuentes de la tabla: <a href={SUMMARY} {...ext}>resumen del PAN del USDA</a> y <a href={NAP} {...ext}>página de subvenciones NAP del USDA</a>. No uses una calculadora de SNAP para estimar tu beneficio del PAN: las cantidades y límites no son iguales.</p>
  <h2>Cómo se solicita el PAN</h2>
  <p>El canal oficial es <a href={ADSEF} {...ext}>ADSEF Digital</a>, de la Administración de Desarrollo Socioeconómico de la Familia. Según la <a href={REQ} {...ext}>hoja oficial de requisitos del PAN</a>, puedes solicitar por el portal pr.gov (ícono ADSEF Digital) o en serviciosenlinea.adsef.pr.gov. Allí se crea una cuenta, se hace la solicitud, se suben documentos y se saca cita. La solicitud la debe completar un adulto de 18 años o más; si no, toca ir a la oficina local.</p>
  <Checklist title="Lo que pide la hoja oficial, según aplique" items={[
    "Identificación con foto de la persona encargada del hogar.",
    "Un documento que muestre tu dirección residencial.",
    "Nombre completo y seguro social de cada persona del hogar.",
    "Prueba de ciudadanía o del estatus migratorio que corresponda.",
    "Prueba de matrícula escolar de menores de 5 a 17 años.",
    "Evidencia de recursos: cuentas de ahorro y corrientes, IRA, bonos, efectivo, acciones, vehículos y propiedades, entre otros.",
    "Ingresos del hogar: talonarios, pensiones, desempleo y otras ayudas.",
  ]} />
  <p>Solicitar no es lo mismo que ser aprobado. Guarda las comunicaciones oficiales y no envíes documentos por enlaces o mensajes que no vengan de ADSEF.</p>
  <h2>Tus ahorros también cuentan</h2>
  <p>Fíjate en un detalle de esa lista: ADSEF pide evidencia de recursos económicos, incluidas cuentas de ahorro y acciones. Si tienes dinero guardado en otro sitio, pregunta a ADSEF cómo debes informarlo en vez de suponer que no cuenta. Para ordenar esas preguntas, lee <Link to="/blog/ahorrar-y-recibir-ayudas">qué revisar si ahorras y recibes ayudas</Link>.</p>
  <h2>Dos sobres distintos</h2>
  <p>En arroz y habichuelas: imagina dos sobres. Uno es el beneficio para comida, con sus reglas. El otro es tu dinero propio, que organizas después de cubrir lo esencial. La ayuda no se vende, no se cambia y no es dinero para invertir. Si te preguntas qué hacer con lo que sí es tuyo, lee <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link>.</p>
  <h2>Dónde encaja Bóveda Market</h2>
  <p>Bóveda Market es una app sin custodia para ahorrar dinero propio en dólares digitales y Bitcoin. <strong>No tramita el PAN ni convierte ese beneficio en dinero para invertir.</strong> Si en algún momento ahorras por tu cuenta, primero entiende cuándo podrás usar ese dinero: lo explicamos en <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué es la liquidez</Link>.</p>
  <Callout>Los rendimientos son variables y no garantizados, y las bóvedas no son depósitos asegurados por FDIC ni COSSEC. Primero van la comida, la vivienda y los gastos esenciales.</Callout>
  <p>Si tu búsqueda empezó con «asistencia nutricional suplementaria», quédate con esto: en Puerto Rico el programa es el PAN, se gestiona con ADSEF y tiene sus propias reglas. Cuidar la comida de la casa ya es prioridad suficiente.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: USDA (resumen del PAN de Puerto Rico y subvenciones NAP) y ADSEF (ADSEF Digital y hoja de requisitos del PAN). Escena ilustrativa, no un caso real. Este artículo no sustituye una determinación de ADSEF.</p>
</>;

const EN = <>
  <p>Picture this in Carolina: a neighbor checks her grocery list before heading to the supermarket. Between food, power and gas, the money doesn't stretch like it used to. She searches her phone for "what is supplemental nutrition assistance" and gets pages about SNAP. But at home everyone has always called it "el PAN." It's an illustrative scene, but the confusion is real: <strong>SNAP and PAN both help with food, but they're not the same program</strong>.</p>
  <h2>The short answer</h2>
  <p>SNAP is the U.S. Supplemental Nutrition Assistance Program. Puerto Rico doesn't use SNAP: it has its own Nutrition Assistance Program, known as PAN (NAP in English). According to the <a href={SUMMARY} {...ext}>official U.S. Department of Agriculture (USDA) summary</a>, Congress created a capped block grant for Puerto Rico in 1982, and NAP is separate from SNAP.</p>
  <h2>PAN and SNAP: same goal, different rules</h2>
  <p>Think of two buses heading to the same place on different routes. The USDA explains that the PAN grant is a fixed amount Congress authorizes each year; Puerto Rico designs its own rules and the USDA approves them in an annual plan. So if participation rises, benefits can drop to stay within the cap. The same summary notes PAN has lower maximum income limits and benefit levels than SNAP.</p>
  <CompareTable cols={["PAN in Puerto Rico", "SNAP"]} rows={[
    { label: "Name", cells: ["Nutrition Assistance Program", "Supplemental Nutrition Assistance Program"] },
    { label: "Run by", cells: ["ADSEF, Department of the Family", "Each state's agency, under federal rules"] },
    { label: "Funding", cells: ["Fixed federal block grant", "Benefits based on federal eligibility rules"] },
    { label: "Rules", cells: ["Designed by Puerto Rico, approved yearly by USDA", "Set by federal law"] },
    { label: "Where to get help", cells: ["ADSEF Digital or a local office", "Your state's agency"] },
  ]} />
  <p>Table sources: <a href={SUMMARY} {...ext}>USDA's PAN summary</a> and <a href={NAP} {...ext}>USDA's NAP block grants page</a>. Don't use a SNAP calculator to estimate a PAN benefit: amounts and limits differ.</p>
  <h2>How to apply for PAN</h2>
  <p>The official channel is <a href={ADSEF} {...ext}>ADSEF Digital</a>, from Puerto Rico's Administration for the Socioeconomic Development of the Family. According to the <a href={REQ} {...ext}>official PAN requirements sheet</a> (in Spanish), you can apply through the pr.gov portal (ADSEF Digital icon) or at serviciosenlinea.adsef.pr.gov. There you create an account, apply, upload documents and book an appointment. An adult 18 or older must complete the application; otherwise, you'll need to visit the local office.</p>
  <Checklist title="What the official sheet asks for, as applicable" items={[
    "Photo ID of the head of household.",
    "A document showing your home address.",
    "Full name and Social Security number of each household member.",
    "Proof of citizenship or the applicable immigration status.",
    "Proof of school enrollment for children ages 5 to 17.",
    "Proof of resources: savings and checking accounts, IRAs, bonds, cash, stocks, vehicles and property, among others.",
    "Household income: pay stubs, pensions, unemployment and other aid.",
  ]} />
  <p>Applying isn't the same as being approved. Keep official communications and don't send documents through links or messages that didn't come from ADSEF.</p>
  <h2>Your savings count too</h2>
  <p>Notice one detail on that list: ADSEF asks for proof of financial resources, including savings accounts and stocks. If you have money saved somewhere else, ask ADSEF how to report it instead of assuming it doesn't count. To sort those questions out, read <Link to="/en/blog/saving-while-receiving-benefits">what to check if you save and receive benefits</Link>.</p>
  <h2>Two separate envelopes</h2>
  <p>Plain and simple: picture two envelopes. One holds the food benefit, with its rules. The other holds your own money, which you organize after covering the essentials. The benefit isn't sold, traded or used to invest. If you're wondering what to do with what is yours, read <Link to="/en/blog/saving-vs-investing">saving vs. investing, made simple</Link>.</p>
  <h2>Where Bóveda Market fits</h2>
  <p>Bóveda Market is a non-custodial app for saving your own money in digital dollars and Bitcoin. <strong>It doesn't process PAN or turn that benefit into money to invest.</strong> If you ever save on your own, first understand when you'll be able to use that money: we explain it in <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity is</Link>.</p>
  <Callout>Returns are variable and not guaranteed, and vaults aren't deposits insured by the FDIC or COSSEC. Food, housing and essential expenses come first.</Callout>
  <p>If your search started with "supplemental nutrition assistance," remember this: in Puerto Rico the program is PAN, it's handled through ADSEF and it has its own rules. Taking care of the household's food is priority enough.</p>
  <p className="text-sm text-muted-foreground">Sources checked on November 30, 2026: USDA (Puerto Rico NAP summary and NAP block grants) and ADSEF (ADSEF Digital and PAN requirements sheet). Illustrative scene, not a real case. This article doesn't replace an ADSEF determination.</p>
</>;
