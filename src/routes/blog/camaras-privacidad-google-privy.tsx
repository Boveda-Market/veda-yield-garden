import { createFileRoute } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, StatCards } from "@/components/blog-visuals";

const P = "/blog/camaras-privacidad-google-privy";
export const Route = createFileRoute("/blog/camaras-privacidad-google-privy")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: Page });

const FTC = "https://www.ftc.gov/news-events/news/press-releases/2025/03/new-ftc-data-show-big-jump-reported-losses-fraud-125-billion-2024";
const YF = "https://finance.yahoo.com/topic/personal-finance-news/";
const GT_CAM = "https://trends.google.com/trends/explore?q=c%C3%A1maras%20de%20seguridad";
const GT_ID = "https://trends.google.com/trends/explore?q=robo%20de%20identidad";
const GT_CAM_EN = "https://trends.google.com/trends/explore?q=home%20security%20camera";
const GT_ID_EN = "https://trends.google.com/trends/explore?q=identity%20theft";
const PASSKEYS = "https://safety.google/authentication/passkey/";
const PRIVY = "https://docs.privy.io/security/wallet-infrastructure/architecture";

const A = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() {
  return <PostLayout path={P} es={ES} enBody={EN} />;
}

const ES = <>
  <p>Seguro conoces a alguien que instaló una cámara en la puerta. Le avisa al celular cada vez que pasa un gato, un repartidor o un vecino curioso. Cuidamos un paquete de 30 dólares con video en alta definición… y luego usamos la misma contraseña en diez páginas distintas.</p>
  <p>Soy Sofía Holdd y hoy quiero hablarte de esa paradoja: cuidamos la puerta de la casa, pero dejamos nuestro dinero en vitrina en internet.</p>
  <section><h2>Lo que buscamos en Google vs. lo que cuenta Yahoo Finanzas</h2><p>En <A href={GT_CAM}>Google Trends</A> las búsquedas de «cámaras de seguridad» se mantienen fuertes todo el año, y junto a ellas crecen las de <A href={GT_ID}>«robo de identidad»</A>. Queremos sentirnos protegidos.</p><p>Pero las noticias de finanzas personales en <A href={YF}>Yahoo Finanzas</A> cuentan otra historia: los golpes más caros no llegan forzando la puerta, sino por internet. Según la Comisión Federal de Comercio de EE. UU., las personas reportaron pérdidas por fraude de 12,500 millones de dólares en 2024, un salto de 25% frente al año anterior (<A href={FTC}>FTC</A>).</p></section>
  <StatCards items={[{ value: "$12,500M", label: "pérdidas por fraude reportadas en EE. UU. en 2024, según la FTC" }, { value: "+25%", label: "aumento frente a 2023, según la misma fuente" }, { value: "1 contraseña", label: "reutilizada basta para abrir muchas puertas a la vez" }]} />
  <section><h2>El ladrón que no necesita entrar a tu casa</h2><p>El robo de identidad no empieza cuando alguien rompe una ventana. Empieza cuando una página donde te registraste sufre una filtración, cuando tu contraseña aparece en una lista vendida en internet o cuando alguien se hace pasar por ti con tus datos.</p><p>Cada formulario donde dejas tu nombre, tu dirección, tu número de tarjeta o una contraseña nueva es otra puerta abierta que tú no vigilas.</p></section>
  <section><h2>Primera cerradura: Google, entrar sin contraseñas nuevas</h2><p>Google protege miles de millones de cuentas y es uno de los sistemas de acceso más revisados del mundo. Cuando entras a una app con tu cuenta de Google:</p><p><strong>No creas otra contraseña:</strong> no hay una clave nueva que se pueda filtrar desde una base de datos ajena.</p><p><strong>Usas la seguridad de tu teléfono:</strong> verificación en dos pasos, alertas de inicio de sesión y <A href={PASSKEYS}>llaves de acceso (passkeys)</A> con tu cara o tu huella.</p><p><strong>La app no ve tu cuenta:</strong> solo recibe una confirmación de que eres tú. Nunca ve tu contraseña de Google, tus correos ni tus fotos.</p></section>
  <section><h2>Segunda cerradura: Privy, una billetera que nadie más abre</h2><p>Privy es una empresa especializada en infraestructura de billeteras digitales, usada por cientos de apps financieras. Su trabajo es crear y resguardar tu billetera sin pedirte papeleos ni las famosas 12 palabras en papel.</p><p><strong>Tu llave se divide en partes:</strong> según su <A href={PRIVY}>documentación de seguridad</A>, la llave de tu billetera se reparte y solo se reconstruye por un instante, dentro de un entorno protegido, cuando tú autorizas algo.</p><p><strong>Sin custodia:</strong> ni la app que usas ni un empleado pueden tomar tu llave completa ni mover tu dinero.</p><p><strong>Solo tú firmas:</strong> cada movimiento necesita tu confirmación en pantalla.</p></section>
  <CompareTable highlight={2} cols={["Cuenta tradicional", "Billetera de 12 palabras", "Google + Privy"]} rows={[
    { label: "Datos que entregas", cells: ["Nombre, dirección, tarjeta", "Ninguno", "Solo tu cuenta de Google"] },
    { label: "Riesgo de contraseña", cells: ["Alto: claves en sus servidores", "Perder el papel lo pierde todo", "Sin claves nuevas: cara o huella"] },
    { label: "Quién mueve el dinero", cells: ["La empresa puede congelarlo", "Solo tú, con mucha técnica", "Solo tú, en un toque"] },
  ]} />
  <section><h2>Cómo encaja Bóveda</h2><p>En Bóveda Market usamos estos dos servicios de forma oficial y autorizada: entras con Google y tu billetera queda protegida con Privy. Nosotros no guardamos contraseñas, no recibimos ni custodiamos tu dinero y no podemos firmar por ti.</p><p>Hablemos claro: ningún sistema elimina todo el riesgo. Cuidar tu teléfono y tu cuenta de Google sigue siendo tu responsabilidad, y las bóvedas pueden perder valor.</p></section>
  <section><h2>El consejo de Sofía</h2><Checklist title="Tu revisión de privacidad de hoy" items={["Activa una llave de acceso (passkey) en tu cuenta de Google.", "Revisa qué apps tienen acceso a tu cuenta y quita las que ya no usas.", "Deja de repetir contraseñas: cada página reutilizada es una puerta abierta.", "Prefiere apps que no custodien tu dinero ni guarden tus claves."]} /><Callout>Una cámara te dice quién tocó tu puerta. Una buena cerradura digital hace que nadie pueda abrirla sin ti.</Callout></section>
</>;

const EN = <>
  <p>You probably know someone who put a camera on their front door. It pings their phone every time a cat, a delivery driver or a nosy neighbor walks by. We guard a 30-dollar package with HD video… and then use the same password on ten different websites.</p>
  <p>I'm Sofía Holdd, and today I want to talk about that paradox: we guard the front door, but leave our money in a storefront window online.</p>
  <section><h2>What we search on Google vs. what Yahoo Finance reports</h2><p>On <A href={GT_CAM_EN}>Google Trends</A>, searches for “home security camera” stay strong all year, and searches for <A href={GT_ID_EN}>“identity theft”</A> grow right alongside them. We want to feel protected.</p><p>But personal finance news on <A href={YF}>Yahoo Finance</A> tells another story: the costliest hits don't come through the door, they come online. According to the US Federal Trade Commission, people reported losing 12.5 billion dollars to fraud in 2024, a 25% jump over the year before (<A href={FTC}>FTC</A>).</p></section>
  <StatCards items={[{ value: "$12.5B", label: "fraud losses reported in the US in 2024, per the FTC" }, { value: "+25%", label: "increase over 2023, per the same source" }, { value: "1 password", label: "reused is enough to open many doors at once" }]} />
  <section><h2>The thief who never needs to enter your home</h2><p>Identity theft doesn't start when someone breaks a window. It starts when a site you signed up for gets breached, when your password shows up on a list sold online, or when someone pretends to be you using your data.</p><p>Every form where you leave your name, address, card number or a new password is another open door you aren't watching.</p></section>
  <section><h2>First lock: Google, signing in without new passwords</h2><p>Google protects billions of accounts and runs one of the most scrutinized sign-in systems in the world. When you sign in to an app with your Google account:</p><p><strong>You don't create another password:</strong> there's no new key to leak from someone else's database.</p><p><strong>You use your phone's security:</strong> two-step verification, sign-in alerts and <A href={PASSKEYS}>passkeys</A> with your face or fingerprint.</p><p><strong>The app can't see your account:</strong> it only receives confirmation that it's you. It never sees your Google password, your emails or your photos.</p></section>
  <section><h2>Second lock: Privy, a wallet nobody else can open</h2><p>Privy is a company specialized in digital wallet infrastructure, used by hundreds of financial apps. Its job is to create and safeguard your wallet without paperwork or the famous 12 words on paper.</p><p><strong>Your key is split into pieces:</strong> according to its <A href={PRIVY}>security documentation</A>, your wallet key is split up and only rebuilt for an instant, inside a protected environment, when you authorize something.</p><p><strong>No custody:</strong> neither the app you use nor any employee can take your full key or move your money.</p><p><strong>Only you sign:</strong> every move needs your confirmation on screen.</p></section>
  <CompareTable highlight={2} cols={["Traditional account", "12-word wallet", "Google + Privy"]} rows={[
    { label: "Data you hand over", cells: ["Name, address, card", "None", "Just your Google account"] },
    { label: "Password risk", cells: ["High: keys on their servers", "Lose the paper, lose it all", "No new passwords: face or fingerprint"] },
    { label: "Who moves the money", cells: ["The company can freeze it", "Only you, with lots of tech", "Only you, in one tap"] },
  ]} />
  <section><h2>Where Bóveda fits</h2><p>At Bóveda Market we use these two services officially and with authorization: you sign in with Google and your wallet is protected by Privy. We don't store passwords, we don't receive or hold your money and we can't sign for you.</p><p>Let's be honest: no system removes all risk. Looking after your phone and your Google account is still your job, and vaults can lose value.</p></section>
  <section><h2>Sofía's advice</h2><Checklist title="Your privacy check-up for today" items={["Turn on a passkey for your Google account.", "Review which apps can access your account and remove the ones you no longer use.", "Stop repeating passwords: every reused site is an open door.", "Prefer apps that don't hold your money or store your keys."]} /><Callout>A camera tells you who knocked on your door. A good digital lock means nobody can open it without you.</Callout></section>
</>;
