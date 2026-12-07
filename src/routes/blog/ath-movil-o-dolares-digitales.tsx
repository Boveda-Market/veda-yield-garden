import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, CompareTable } from "@/components/blog-visuals";

const P = "/blog/ath-movil-o-dolares-digitales";
export const Route = createFileRoute("/blog/ath-movil-o-dolares-digitales")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const POP = "https://www.popular.com/servicios/ath-movil/";
const FAQ = "https://portal.athmovil.com/ayuda";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Pagar la pizza entre panas, el piragüero o la cuota del equipo: en Puerto Rico todo se resuelve con un «te lo mando por ATH». Pero cuando quieres mover más dinero, enviarlo fuera de la isla o guardarlo en dólares que trabajen, ATH Móvil tiene límites. Vamos a ver cuándo usar cada uno.</p>
  <h2>¿Cuál es el límite diario de ATH Móvil?</h2>
  <p><a href={POP} {...ext}>Banco Popular indica en su página de ATH Móvil</a> que no hay límite de personas ni de número de transferencias, pero sí un <strong>límite diario de transferencia de $500</strong>. Ese dato es de Banco Popular: si usas otro banco o cooperativa participante, confirma su límite directamente con tu entidad antes de contar con él.</p>
  <h2>Para qué es ideal ATH Móvil</h2>
  <p>Según sus <a href={FAQ} {...ext}>preguntas frecuentes</a>, necesitas un celular, un email y una tarjeta de débito ATH de un banco o cooperativa participante. Es ideal para pagos rápidos entre personas en Puerto Rico y para pagar a negocios con pATH o código QR. El dinero se mueve entre cuentas de entidades participantes, donde aplica la protección de esa entidad (FDIC o COSSEC).</p>
  <h2>Donde ATH Móvil se queda corto</h2>
  <p>No está pensado para mandar dinero a República Dominicana o Colombia, depende de tener una tarjeta ATH de una institución participante y el saldo no genera rendimiento por estar en la app.</p>
  <CompareTable cols={["", "ATH Móvil", "Dólares digitales"]} rows={[
    { label: "Uso ideal", cells: ["Pagos diarios en Puerto Rico", "Envíos fuera de la isla y ahorro"] },
    { label: "Límite", cells: ["Diario, según tu banco", "Según la app y su verificación"] },
    { label: "Fuera de Puerto Rico", cells: ["No", "Sí"] },
    { label: "Rendimiento", cells: ["No", "Variable, no garantizado"] },
    { label: "Protección", cells: ["FDIC o COSSEC de tu entidad", "Sin seguro de depósitos"] },
  ]} />
  <h2>Los dólares digitales: para lo que ATH no cubre</h2>
  <p>Si quieres mandar dinero a tu familia fuera de la isla, mira <Link to="/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia">cómo enviar dinero de Puerto Rico a República Dominicana o Colombia</Link>. Si quieres que una parte del ahorro trabaje, compara primero <Link to="/blog/mejores-intereses-ahorro-puerto-rico">qué paga tu banco o cooperativa</Link> y entiende <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué es la liquidez</Link>.</p>
  <p>Si necesitas sacar tus dólares digitales hacia otra app, sigue las guías de <Link to="/guias/retirar-paypal">PayPal</Link>, <Link to="/guias/retirar-venmo">Venmo</Link>, <Link to="/guias/retirar-revolut">Revolut</Link> o <Link to="/guias/retirar-kraken">Kraken</Link>.</p>
  <Callout>Los dólares digitales no son depósitos asegurados y puedes perder dinero. Prueba primero con una cantidad pequeña.</Callout>
  <h2>La combinación que tiene sentido</h2>
  <p>ATH Móvil para el día a día; la cuenta de banco o cooperativa para emergencias; y, si quieres, una parte pequeña en dólares digitales para envíos o metas a más plazo. Cada herramienta en su sitio, y nadie se queda a pie.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: Banco Popular (página de ATH Móvil) y preguntas frecuentes de ATH Móvil. Bóveda Market no está afiliada a ATH Móvil, Evertec ni Banco Popular.</p>
</>;

const EN = <>
  <p>Splitting the pizza with friends, paying the piragüero or the team fee: in Puerto Rico everything is "I'll send it by ATH". But when you want to move more money, send it off the island or keep dollars that work for you, ATH Móvil has limits. Here's when to use each.</p>
  <h2>What is ATH Móvil's daily limit?</h2>
  <p><a href={POP} {...ext}>Banco Popular's ATH Móvil page</a> says there's no limit on people or number of transfers, but there is a <strong>$500 daily transfer limit</strong>. That figure is Banco Popular's: if you use another participating bank or cooperative, confirm its limit directly before counting on it.</p>
  <h2>What ATH Móvil is great for</h2>
  <p>According to its <a href={FAQ} {...ext}>FAQ</a>, you need a phone, an email and an ATH debit card from a participating bank or cooperative. It's great for quick person-to-person payments in Puerto Rico and paying businesses with pATH or a QR code. Money moves between accounts at participating institutions, protected by that institution (FDIC or COSSEC).</p>
  <h2>Where ATH Móvil falls short</h2>
  <p>It isn't designed to send money to the Dominican Republic or Colombia, it depends on an ATH card from a participating institution, and your balance earns nothing for being in the app.</p>
  <CompareTable cols={["", "ATH Móvil", "Digital dollars"]} rows={[
    { label: "Best for", cells: ["Daily payments in Puerto Rico", "Sending abroad and saving"] },
    { label: "Limit", cells: ["Daily, per your bank", "Per app and its verification"] },
    { label: "Outside Puerto Rico", cells: ["No", "Yes"] },
    { label: "Yield", cells: ["No", "Variable, not guaranteed"] },
    { label: "Protection", cells: ["Your institution's FDIC or COSSEC", "No deposit insurance"] },
  ]} />
  <h2>Digital dollars: for what ATH doesn't cover</h2>
  <p>To send money to family off the island, see <Link to="/en/blog/send-money-puerto-rico-dominican-republic-colombia">how to send money from Puerto Rico to the Dominican Republic or Colombia</Link>. If you want part of your savings to work, first compare <Link to="/en/blog/best-savings-interest-puerto-rico">what your bank or cooperative pays</Link> and understand <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity means</Link>.</p>
  <p>If you need to move your digital dollars to another app, follow the guides for <Link to="/en/guides/withdraw-to-paypal">PayPal</Link>, <Link to="/en/guides/withdraw-to-venmo">Venmo</Link>, <Link to="/en/guides/withdraw-to-revolut">Revolut</Link> or <Link to="/en/guides/withdraw-to-kraken">Kraken</Link>.</p>
  <Callout>Digital dollars are not insured deposits and you can lose money. Try a small amount first.</Callout>
  <h2>The combination that makes sense</h2>
  <p>ATH Móvil for everyday; your bank or cooperative account for emergencies; and, if you want, a small part in digital dollars for transfers or longer-term goals. Each tool in its place.</p>
  <p className="text-sm text-muted-foreground">Sources consulted on November 30, 2026: Banco Popular (ATH Móvil page) and the ATH Móvil FAQ. Bóveda Market is not affiliated with ATH Móvil, Evertec or Banco Popular.</p>
</>;
