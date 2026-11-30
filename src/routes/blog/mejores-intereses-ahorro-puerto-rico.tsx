import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/mejores-intereses-ahorro-puerto-rico";
export const Route = createFileRoute("/blog/mejores-intereses-ahorro-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const FDIC = "https://www.fdic.gov/national-rates-and-rate-caps";
const FRED = "https://fred.stlouisfed.org/series/SNDR";
const COSSEC = "https://www.cossec.pr.gov/";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Abres la app del banco, miras la cuenta de ahorro y el interés del mes no da ni para un café en la panadería. No es tu imaginación: muchas cuentas de ahorro pagan muy poco. Vamos a ver cómo comparar de verdad, sin dejarte llevar por un anuncio.</p>
  <h2>¿Cuánto paga una cuenta de ahorro promedio?</h2>
  <p>La <a href={FDIC} {...ext}>FDIC publica cada mes la tasa nacional</a> de las cuentas de ahorro en Estados Unidos, y en <a href={FRED} {...ext}>noviembre de 2026 fue 0.39% anual</a>. Con $1,000 guardados todo un año, eso son unos <strong>$3.90</strong>. Es un promedio nacional ponderado, no la tasa de un banco específico en Puerto Rico.</p>
  <h2>Banco, cooperativa o certificado: qué cambia</h2>
  <CompareTable cols={["Opción", "Protección", "Interés", "Acceso"]} rows={[
    { label: "Cuenta de ahorro en banco", cells: ["FDIC hasta $250,000 por depositante y categoría", "Suele ser bajo", "Inmediato"] },
    { label: "Cooperativa de ahorro y crédito", cells: ["COSSEC hasta $250,000 en acciones y depósitos", "Varía por cooperativa", "Inmediato o con reglas de acciones"] },
    { label: "Certificado de depósito", cells: ["La misma de la entidad", "Más alto a cambio de un plazo", "Penalidad si retiras antes"] },
    { label: "Dólares digitales en una app", cells: ["Sin seguro de depósitos", "Variable, no garantizado", "Depende de la app y del retiro"] },
  ]} />
  <p>No publicamos tasas de bancos o cooperativas específicos porque cambian a menudo. Pide el tarifario vigente de cada entidad y compáralo con el promedio nacional.</p>
  <h2>Las cooperativas: la opción de la casa</h2>
  <p>En Puerto Rico, <a href={COSSEC} {...ext}>COSSEC</a> supervisa las cooperativas de ahorro y crédito y asegura las acciones y depósitos de sus socios hasta <strong>$250,000</strong>. Muchas pagan dividendos sobre acciones, que no son lo mismo que intereses: dependen de los resultados de la cooperativa y no están garantizados. Lee más en <Link to="/blog/ahorrar-en-cooperativa">cómo funciona ahorrar en una cooperativa</Link>.</p>
  <h2>Cómo comparar sin perderte</h2>
  <p>Pregunta siempre por el <strong>rendimiento anual (APY)</strong>, los cargos mensuales, el balance mínimo y si la tasa es de promoción. Una tasa alta con un cargo de $5 al mes puede dejarte con menos dinero que una tasa baja sin cargos. Para certificados, compara también el plazo con <Link to="/blog/dolares-o-plazo-fijo">dólares o plazo fijo</Link>.</p>
  <Checklist title="Antes de abrir una cuenta" items={[
    "Rendimiento anual real (APY), no solo la tasa anunciada.",
    "Cargos mensuales y balance mínimo.",
    "Seguro: FDIC o COSSEC, y hasta cuánto.",
    "Cuándo y cómo puedes sacar el dinero.",
    "Si la tasa es promocional, cuándo termina.",
  ]} />
  <h2>¿Y los dólares digitales con rendimiento?</h2>
  <p>Algunas apps ofrecen rendimientos más altos en dólares digitales. Úsalos solo con la parte del ahorro que no necesitas para emergencias, y entiende antes <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué es la liquidez</Link>.</p>
  <Callout>Los dólares digitales no son depósitos asegurados por la FDIC ni por COSSEC. Su rendimiento es variable y puedes perder dinero.</Callout>
  <p>En resumen: el fondo de emergencia, en una cuenta asegurada que puedas usar hoy; lo demás, comparado con calma según plazo y riesgo.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: FDIC (tasas nacionales), Reserva Federal de St. Louis (serie SNDR) y COSSEC.</p>
</>;

const EN = <>
  <p>You open your bank app, check your savings account and the monthly interest won't even buy a coffee. It's not your imagination: many savings accounts pay very little. Here's how to compare for real, without falling for an ad.</p>
  <h2>How much does an average savings account pay?</h2>
  <p>The <a href={FDIC} {...ext}>FDIC publishes a monthly national rate</a> for U.S. savings accounts, and in <a href={FRED} {...ext}>November 2026 it was 0.39% a year</a>. With $1,000 saved for a full year, that's about <strong>$3.90</strong>. It's a weighted national average, not any specific Puerto Rico bank's rate.</p>
  <h2>Bank, cooperative or CD: what changes</h2>
  <CompareTable cols={["Option", "Protection", "Interest", "Access"]} rows={[
    { label: "Bank savings account", cells: ["FDIC up to $250,000 per depositor and category", "Usually low", "Immediate"] },
    { label: "Savings and credit cooperative", cells: ["COSSEC up to $250,000 on shares and deposits", "Varies by cooperative", "Immediate or share rules"] },
    { label: "Certificate of deposit", cells: ["Same as the institution", "Higher in exchange for a term", "Penalty for early withdrawal"] },
    { label: "Digital dollars in an app", cells: ["No deposit insurance", "Variable, not guaranteed", "Depends on the app and withdrawal"] },
  ]} />
  <p>We don't list specific bank or cooperative rates because they change often. Ask each institution for its current schedule and compare it with the national average.</p>
  <h2>Cooperatives: the homegrown option</h2>
  <p>In Puerto Rico, <a href={COSSEC} {...ext}>COSSEC</a> supervises savings and credit cooperatives and insures members' shares and deposits up to <strong>$250,000</strong>. Many pay dividends on shares, which are not interest: they depend on the cooperative's results and are not guaranteed. Read more in <Link to="/en/blog/how-saving-at-a-credit-union-works">how saving at a cooperative works</Link>.</p>
  <h2>How to compare</h2>
  <p>Always ask for the <strong>APY</strong>, monthly fees, minimum balance and whether the rate is a promotion. A high rate with a $5 monthly fee can leave you with less than a low rate with no fees. For CDs, also compare the term with <Link to="/en/blog/dollars-or-fixed-term-deposit">dollars or a fixed-term deposit</Link>.</p>
  <Checklist title="Before opening an account" items={[
    "Real annual yield (APY), not just the advertised rate.",
    "Monthly fees and minimum balance.",
    "Insurance: FDIC or COSSEC, and up to how much.",
    "When and how you can take the money out.",
    "If the rate is promotional, when it ends.",
  ]} />
  <h2>What about digital dollars with yield?</h2>
  <p>Some apps offer higher yields on digital dollars. Use them only with savings you don't need for emergencies, and first understand <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity means</Link>.</p>
  <Callout>Digital dollars are not deposits insured by the FDIC or COSSEC. Yields are variable and you can lose money.</Callout>
  <p>In short: your emergency fund in an insured account you can use today; the rest, compared calmly by term and risk.</p>
  <p className="text-sm text-muted-foreground">Sources consulted on November 30, 2026: FDIC (national rates), Federal Reserve Bank of St. Louis (SNDR series) and COSSEC.</p>
</>;
