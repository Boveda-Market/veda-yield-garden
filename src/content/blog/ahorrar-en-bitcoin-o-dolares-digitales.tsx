import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, CompareTable } from "@/components/blog-visuals";

const P = "/blog/ahorrar-en-bitcoin-o-dolares-digitales";

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const SEC = "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-alerts/crypto-asset-securities";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Luis, de Ponce, quiere estirar el peso y separar algo cada quincena. Su primo le dice «Bitcoin, mano»; su mamá le dice «dólares, que no brincan». Los dos tienen parte de razón.</p>
  <h2>Bitcoin vs. dólares digitales: cuánto se mueve el valor</h2>
  <p>Los dólares digitales (stablecoins como USDC) buscan mantener el valor de un dólar: $100 hoy siguen siendo unos $100 mañana, aunque no tienen seguro de depósito como un banco. El precio de Bitcoin sube y baja mucho: $100 pueden ser $130 o $70 en pocos meses.</p>
  <CompareTable cols={["", "Dólares digitales", "Bitcoin"]} rows={[
    { label: "Valor", cells: ["Estable, cerca de $1", "Sube y baja mucho"] },
    { label: "Para qué sirve", cells: ["Metas cercanas, emergencias, enviar dinero", "Metas largas, dinero que puedes dejar quieto"] },
    { label: "Riesgo principal", cells: ["La plataforma o el emisor", "La caída del precio"] },
    { label: "Seguro de depósito", cells: ["No", "No"] },
  ]} />
  <h2>¿Para qué meta sirve cada uno?</h2>
  <p>Si vas a necesitar el dinero pronto (la renta, la matrícula, un viaje), lo más tranquilo es un valor estable. Si es dinero que puedes dejar años sin tocar, algunas personas ponen una parte en Bitcoin aceptando que puede bajar. Mira cómo pensarlo por metas en <Link to="/blog/ahorrar-pesos-o-dolares-republica-dominicana">pesos o dólares para cada meta</Link>.</p>
  <h2>¿Y si combino los dos?</h2>
  <p>Una opción es repartir, por ejemplo mitad y mitad: una parte se queda estable y otra sigue el precio de Bitcoin. Repartir no elimina el riesgo; solo lo limita a una parte. La <a href={SEC} {...ext}>SEC recuerda</a> que los criptoactivos pueden ser excepcionalmente volátiles y que solo debes arriesgar dinero que puedas permitirte perder.</p>
  <h2>Antes de decidir</h2>
  <ul>
    <li>Ten primero tu fondo de emergencia en algo estable; mira <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué es la liquidez</Link>.</li>
    <li>Empieza poco: mira <Link to="/blog/cuanto-minimo-empezar-bitcoin">lo mínimo para empezar con Bitcoin</Link>.</li>
    <li>Si te preocupa la inflación, lee <Link to="/blog/cuanto-pierden-tus-ahorros-por-inflacion">cuánto pierden tus ahorros por inflación</Link>.</li>
  </ul>
  <p>En resumen: dólares digitales para lo que necesitas cerca y estable; Bitcoin, si acaso, para una parte que puedas dejar quieta mucho tiempo. Decide con calma y sin revolú.</p>
  <p>¿Quieres empezar sin enredos? Lee <Link to="/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20">cómo crear tu reserva de Bitcoin desde $20 sin saber de cripto</Link>.</p>
  <h2>Preguntas frecuentes sobre Bitcoin y dólares digitales</h2>
  <h3 className="font-semibold">¿Qué es más estable?</h3>
  <p>Los dólares digitales, porque están diseñados para valer cerca de $1. El precio de Bitcoin puede subir o bajar mucho en poco tiempo.</p>
  <h3 className="font-semibold">¿Los dólares digitales son un depósito bancario?</h3>
  <p>No. Los emite una empresa privada y no tienen seguro de depósito. Lee <Link to="/guias/que-es-usdc">qué es USDC y qué riesgos conserva</Link>.</p>
  <h3 className="font-semibold">¿Puedo tener ambos a la vez?</h3>
  <p>Sí. Puedes repartir tu ahorro entre los dos según tus metas; repartir limita el riesgo a una parte, pero no lo elimina. Compara también <Link to="/blog/holdear-o-proveer-liquidez">holdear Bitcoin o proveer liquidez</Link>.</p>
  <Callout>Ni los dólares digitales ni Bitcoin están asegurados como un depósito bancario; puedes perder dinero.</Callout>
  <p className="text-sm text-muted-foreground">Fuente consultada el 30 de noviembre de 2026; artículo actualizado el 24 de diciembre de 2026: SEC, Investor.gov (alerta sobre criptoactivos).</p>
</>;

const EN = <>
  <p>Luis, from Ponce, wants to stretch his money («estirar el peso») and set some aside every payday. His cousin says «Bitcoin, bro»; his mom says «dollars, they don't jump around». Both are partly right.</p>
  <h2>Bitcoin vs. stablecoins: how much the value moves</h2>
  <p>Digital dollars (stablecoins such as USDC) aim to keep the value of one dollar: $100 today is still about $100 tomorrow, though there is no deposit insurance like a bank. Bitcoin's price moves a lot: $100 can become $130 or $70 within a few months.</p>
  <CompareTable cols={["", "Digital dollars", "Bitcoin"]} rows={[
    { label: "Value", cells: ["Stable, close to $1", "Moves up and down a lot"] },
    { label: "Good for", cells: ["Near-term goals, emergencies, sending money", "Long-term goals, money you can leave alone"] },
    { label: "Main risk", cells: ["The platform or issuer", "A price drop"] },
    { label: "Deposit insurance", cells: ["No", "No"] },
  ]} />
  <h2>Which goal fits each?</h2>
  <p>If you'll need the money soon (rent, tuition, a trip), a stable value is the calmer choice. If it's money you can leave untouched for years, some people put a part in Bitcoin, accepting it can fall. See how to think by goal in <Link to="/en/blog/save-pesos-or-dollars-dominican-republic">pesos or dollars for each goal</Link>.</p>
  <h2>What if I combine both?</h2>
  <p>One option is to split, for example half and half: one part stays stable and the other follows Bitcoin's price. Splitting doesn't remove risk; it only limits it to one part. The <a href={SEC} {...ext}>SEC reminds</a> investors that crypto assets can be exceptionally volatile and that you should only risk money you can afford to lose.</p>
  <h2>Before you decide</h2>
  <ul>
    <li>Build your emergency fund in something stable first; see <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity means</Link>.</li>
    <li>Start small: see <Link to="/en/blog/minimum-to-start-bitcoin">the minimum to start with Bitcoin</Link>.</li>
    <li>If inflation worries you, read <Link to="/en/blog/how-much-savings-lose-to-inflation">how much your savings lose to inflation</Link>.</li>
  </ul>
  <p>In short: digital dollars for what you need soon and stable; Bitcoin, if at all, for a part you can leave alone for a long time. Decide calmly, without the «revolú».</p>
  <p>Want to start without the tech headaches? Read <Link to="/en/blog/bitcoin-without-crypto-know-how-reserve-from-20">how to build your Bitcoin reserve from $20 without crypto know-how</Link>.</p>
  <h2>Bitcoin vs. stablecoins FAQ</h2>
  <h3 className="font-semibold">Which is more stable?</h3>
  <p>Digital dollars, also called stablecoins, because they are designed to stay close to $1. Bitcoin's price can rise or fall a lot in a short time.</p>
  <h3 className="font-semibold">Are digital dollars a bank deposit?</h3>
  <p>No. A private company issues them and they carry no deposit insurance. Read <Link to="/en/guides/what-is-usdc">what USDC is and which risks remain</Link>.</p>
  <h3 className="font-semibold">Can I hold both at once?</h3>
  <p>Yes. You can split your savings between the two according to your goals; splitting limits risk to one part but does not remove it. Also compare <Link to="/en/blog/hold-or-provide-liquidity">hold Bitcoin or provide liquidity</Link>.</p>
  <Callout>Neither digital dollars nor Bitcoin are insured like a bank deposit; you can lose money.</Callout>
  <p className="text-sm text-muted-foreground">Source consulted on November 30, 2026; article updated December 24, 2026: SEC, Investor.gov (crypto asset alert).</p>
</>;
