import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/cuenta-ahorro-dolares-vs-cooperativas-puerto-rico";
const COSSEC = "https://www.cossec.pr.gov/";
const FDIC = "https://www.fdic.gov/resources/deposit-insurance";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "Short answer: yes, you can earn on your dollars starting at $20 without paperwork, but it is not the same as a credit union account." : "Respuesta corta: sí, puedes poner tus dólares a generar desde $20 sin papeleo, pero no es lo mismo que una cuenta en la cooperativa."}</strong> {en ? "One gives you official insurance and a branch nearby; the other gives you variable earnings, no minimum balance and control from your phone. Here is how to choose, or how to use both." : "Una te da seguro oficial y una sucursal cerca; la otra te da ganancias variables, sin balance mínimo y control desde el celular. Aquí te explico cómo escoger, o cómo usar las dos."}</p>

  <h2>{en ? "The problem nobody sees on the statement" : "El problema que no aparece en el estado de cuenta"}</h2>
  <p>{en ? "Your balance never goes down, so it feels safe. But every month groceries, power and gas cost a little more, and the same dollars buy a little less. When savings earn almost nothing, they lose ground quietly, year after year." : "Tu balance nunca baja, así que se siente seguro. Pero cada mes la compra, la luz y la gasolina cuestan un poquito más, y los mismos dólares compran un poquito menos. Cuando el ahorro casi no genera, pierde terreno en silencio, año tras año."}</p>
  <p>{en ? "Meanwhile, that money is still useful to someone: deposits are what institutions lend out. The question is not whether your money works, but who keeps most of what it earns." : "Mientras tanto, ese dinero sí le sirve a alguien: con los depósitos es que las instituciones prestan. La pregunta no es si tu dinero trabaja, sino quién se queda con la mayor parte de lo que genera."}</p>

  <h2>{en ? "1. What a credit union gives you" : "1. Lo que te da una cooperativa"}</h2>
  <p>{en ? "Credit unions are part of everyday savings in Puerto Rico. You become a member, buy shares and can open savings accounts and certificates. Their shares and deposits are protected by an insurance fund managed by " : "Las cooperativas son parte del ahorro de todos los días en Puerto Rico. Te haces socio, compras acciones y puedes abrir cuentas de ahorro y certificados. Sus acciones y depósitos están protegidos por un fondo de seguro que administra "}<a href={COSSEC} target="_blank" rel="noopener noreferrer">COSSEC</a>{en ? ", similar to how " : ", parecido a como "}<a href={FDIC} target="_blank" rel="noopener noreferrer">FDIC</a>{en ? " protects banks. Ask your credit union for the exact coverage limit." : " protege a los bancos. Pregunta en tu cooperativa por el límite exacto de cobertura."}</p>
  <p>{en ? <>The trade-off: regular savings rates are usually low, opening an account can take an in-person visit and documents, and certificates lock your money until a date. More in <Link to="/en/blog/how-saving-at-a-credit-union-works">how saving at a credit union works</Link>.</> : <>Lo que cuesta: la tasa del ahorro regular suele ser baja, abrir la cuenta puede pedir una visita y documentos, y los certificados amarran tu dinero hasta una fecha. Más detalles en <Link to="/blog/ahorrar-en-cooperativa">cómo funciona ahorrar en una cooperativa</Link>.</>}</p>

  <h2>{en ? "2. What a digital dollar savings account gives you" : "2. Lo que te da una cuenta de dólares digitales"}</h2>
  <p>{en ? "Digital dollars (USDC) are dollars that live in a wallet on your phone. In Bóveda you sign in with Google, add from $20 and choose a smart vault that earns from trading fees every day. You can withdraw whenever you want, with no lock-up or minimum balance." : "Los dólares digitales (USDC) son dólares que viven en una billetera en tu celular. En Bóveda entras con Google, recargas desde $20 y escoges una bóveda inteligente que genera con comisiones de intercambio todos los días. Puedes sacar cuando quieras, sin plazos ni balance mínimo."}</p>
  <Callout>{en ? "The honest part: these earnings are variable, not a fixed rate, and digital dollars are not insured by COSSEC or FDIC. The value of a vault can go down. That is why it works best for money you can leave working, not for the rent." : "La parte honesta: esas ganancias son variables, no una tasa fija, y los dólares digitales no están asegurados por COSSEC ni por FDIC. El valor de una bóveda puede bajar. Por eso funciona mejor con dinero que puedes dejar trabajando, no con el de la renta."}</Callout>

  <h2>{en ? "3. Side by side" : "3. Lado a lado"}</h2>
  <CompareTable cols={en ? ["Credit union", "Digital dollars"] : ["Cooperativa", "Dólares digitales"]} highlight={1} rows={en ? [
    { label: "To open", cells: ["Membership, documents, often a visit", "Google sign-in from your phone"] },
    { label: "Minimum", cells: ["Shares and possible minimum balance", "From $20"] },
    { label: "Earnings", cells: ["Fixed rate, usually low on savings", "Variable, from daily trading fees"] },
    { label: "Insurance", cells: ["COSSEC fund", "None: market risk"] },
    { label: "Access", cells: ["Branch hours, ATM, certificates locked", "Any time, no lock-up"] },
  ] : [
    { label: "Para abrir", cells: ["Ser socio, documentos, a veces una visita", "Entrar con Google desde el celular"] },
    { label: "Mínimo", cells: ["Acciones y posible balance mínimo", "Desde $20"] },
    { label: "Ganancias", cells: ["Tasa fija, baja en el ahorro regular", "Variables, de comisiones diarias"] },
    { label: "Seguro", cells: ["Fondo de COSSEC", "No tiene: riesgo de mercado"] },
    { label: "Acceso", cells: ["Horario, ATH y certificados amarrados", "Cuando quieras, sin plazos"] },
  ]} />

  <h2>{en ? "4. The smart move: use both" : "4. La jugada inteligente: usar las dos"}</h2>
  <Checklist title={en ? "A simple split" : "Una división sencilla"} items={en ? ["Emergency fund and bills: keep them at your credit union, insured and close by.", "Money you will not need for months: put part of it in digital dollars to earn variable returns.", "Start small: try with $20, watch your earnings for a few weeks and decide."] : ["Fondo de emergencia y gastos fijos: en la cooperativa, asegurados y a la mano.", "Dinero que no vas a necesitar en meses: una parte en dólares digitales para que genere.", "Empieza poquito: prueba con $20, mira tus ganancias unas semanas y decide."]} />
  <p>{en ? <>Compare rates in <Link to="/en/blog/high-yield-savings-puerto-rico">high-yield savings in Puerto Rico</Link> and read <Link to="/en/blog/app-deposit-insurance-puerto-rico">what deposit insurance covers in an app</Link>.</> : <>Compara tasas en <Link to="/blog/cuentas-alto-rendimiento-puerto-rico">cuentas de alto rendimiento en Puerto Rico</Link> y lee <Link to="/blog/app-seguro-depositos-puerto-rico">qué cubre el seguro de depósitos en una app</Link>.</>}</p>

  <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? <>Your credit union is your safety net; digital dollars are the part that works for you. To try it, <Link to="/app">open the app</Link>, sign in with Google and start with $20. No paperwork, no lines.</> : <>La cooperativa es tu red de seguridad; los dólares digitales son la parte que trabaja para ti. Para probar, <Link to="/app">abre el App</Link>, entra con Google y empieza con $20. Sin papeleo y sin filas, mi gente.</>}</SofiaTip>
  <p><em>{en ? "Educational content, not financial advice. Earnings are variable and not guaranteed; check coverage limits directly with COSSEC or your institution." : "Contenido educativo, no es asesoría financiera. Las ganancias son variables y no están garantizadas; confirma los límites de cobertura directamente con COSSEC o tu institución."}</em></p>
</>; }
