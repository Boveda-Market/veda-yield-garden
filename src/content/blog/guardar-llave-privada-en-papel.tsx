import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/guardar-llave-privada-en-papel";
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) {
  const t = (es: string, english: string) => en ? english : es;
  return <>
    <p><strong>{t("Sí: si usas Bóveda Market, recomendamos dedicar un momento a escribir la llave privada de tu billetera en papel y guardarla en un lugar físico seguro, fuera de internet.", "Yes: if you use Bóveda Market, we recommend taking a moment to write your wallet's private key on paper and storing it in a secure physical place, offline.")}</strong></p>
    <p>{t("Las noticias de hacks y robos de datos tienen algo en común: información que parecía protegida termina en manos ajenas. El informe del ITRC registró 1,803 incidentes de datos en la primera mitad de 2026. Eso no significa que se hayan robado 1,803 billeteras: una filtración de datos personales y el robo de una llave privada son cosas distintas.", "News about hacks and data theft has a common thread: information that seemed protected ends up in someone else's hands. The ITRC recorded 1,803 data compromises in the first half of 2026. That does not mean 1,803 wallets were stolen: a personal data breach and private key theft are different things.")}</p>
    <p>{t("Un caso reciente muestra la diferencia: el 23 de diciembre se reportó que un ataque a Evernode había vaciado 2,049 cuentas tras robar llaves de servidores. Según ese reporte, cambiar la contraseña no protegía los fondos una vez robada la llave. No es un incidente de Bóveda Market; es una lección sobre cómo guardar un secreto que permite mover dinero.", "A recent case illustrates the difference: on December 23, a report described an Evernode attack that drained 2,049 accounts after stealing keys from servers. According to that report, changing a password did not protect funds once the key had been stolen. This was not a Bóveda Market incident; it is a lesson about storing a secret that can move money.")}</p>

    <h2>{t("Tu llave privada no es una contraseña", "Your private key is not a password")}</h2>
    <p>{t("Tus activos no están guardados dentro de la llave: quedan registrados en la red. La llave permite firmar movimientos desde una billetera compatible. Quien consigue una copia puede usarla desde otro dispositivo con internet, sin necesitar tu contraseña de Google ni el teléfono original.", "Your assets are not stored inside the key: they are recorded on the network. The key lets a compatible wallet sign transactions. Someone who obtains a copy can use it from another internet-connected device without your Google password or original phone.")}</p>
    <CompareTable rowHeader={t("Qué se expone", "What is exposed")} cols={[t("Qué implica", "What it means")]} rows={[
      { label: t("Correo o teléfono", "Email or phone number"), cells: [t("Puede facilitar mensajes falsos y suplantación; por sí solo no es una llave de billetera.", "Can enable phishing and impersonation; by itself it is not a wallet key.")] },
      { label: t("Contraseña de una cuenta", "Account password"), cells: [t("Normalmente puedes cambiarla y revocar sesiones desde el servicio.", "You can usually change it and revoke sessions through the service.")] },
      { label: t("Llave privada", "Private key"), cells: [t("Permite firmar movimientos. Cambiar el acceso a la app no invalida una copia robada.", "Can sign transactions. Changing app access does not invalidate a stolen copy.")] },
    ]} />
    <p>{t("La llave privada tampoco es lo mismo que una frase semilla de 12 o 24 palabras. Bóveda permite exportar la llave de su billetera integrada; usa el formato que muestra la pantalla segura, no una frase inventada.", "A private key is also different from a 12- or 24-word seed phrase. Bóveda allows you to export its embedded wallet's key; use the format shown on the secure screen, not an invented phrase.")}</p>

    <h2>{t("Qué no hacer con tu llave", "What not to do with your key")}</h2>
    <Checklist title={t("Evita copias fáciles de encontrar", "Avoid easily discoverable copies")} items={[
      t("No tomes capturas ni fotos: pueden sincronizarse con la nube.", "Do not take screenshots or photos: they may sync to the cloud."),
      t("No la guardes en correo, chats, notas sincronizadas ni documentos compartidos.", "Do not store it in email, chats, synced notes or shared documents."),
      t("No la pegues en páginas que prometan recuperar, verificar o activar tu cuenta.", "Do not paste it into pages promising to recover, verify or activate your account."),
      t("Nunca la compartas con nadie, ni con Sofía ni con quien diga ser soporte.", "Never share it with anyone, including Sofía or someone claiming to be support."),
    ]} />

    <h2>{t("Cómo respaldarla en papel en 3 pasos", "How to back it up on paper in 3 steps")}</h2>
    <ol>
      <li><strong>{t("Abre la opción oficial.", "Open the official option.")}</strong>{t(" En Billetera → Avanzado → Ver mi llave privada, sigue la verificación de la pantalla segura. Si entras solo con huella o Face ID, vincula correo o Google para conservar una vía de verificación al exportar. Si usas una billetera externa, consulta sus instrucciones oficiales.", " In Wallet → Advanced → View my private key, follow the secure screen's verification. If you only sign in with fingerprint or Face ID, link email or Google to keep a verification method for export. If you use an external wallet, consult its official instructions.")}</li>
      <li><strong>{t("Escribe y revisa.", "Write and check.")}</strong>{t(" Usa un dispositivo de confianza, sin compartir pantalla ni personas mirando. Copia a mano todos los caracteres, respetando mayúsculas, minúsculas y números. Compara el papel con la pantalla antes de cerrarla.", " Use a trusted device with no screen sharing or onlookers. Handwrite every character, preserving uppercase, lowercase and numbers. Compare the paper with the screen before closing it.")}</li>
      <li><strong>{t("Guárdala como guardarías un objeto valioso.", "Store it as you would a valuable object.")}</strong>{t(" Elige un lugar privado, protegido de humedad y fuego. Una segunda copia separada puede ayudar ante una pérdida, pero cada copia adicional también necesita protección contra robo.", " Choose a private place protected from moisture and fire. A separate second copy may help if one is lost, but every additional copy also needs protection against theft.")}</li>
    </ol>
    <Callout>{t("Escribir la llave en papel crea un respaldo fuera de internet. No desconecta tu billetera, no borra copias digitales anteriores y no impide que un dispositivo infectado robe la llave mientras la exportas.", "Writing the key on paper creates an offline backup. It does not take your wallet offline, delete earlier digital copies or prevent an infected device from stealing the key during export.")}</Callout>

    <h2>{t("Un respaldo, no una garantía", "A backup, not a guarantee")}</h2>
    <p>{t("El papel puede perderse, quemarse o ser leído por otra persona. Tampoco protege de una operación mal autorizada, de los riesgos de una bóveda o de una caída del mercado. Si sospechas que tu llave quedó expuesta, cambiar el correo o la contraseña no basta: busca instrucciones oficiales para trasladar los activos y gestionar las posiciones hacia una billetera nueva y segura.", "Paper can be lost, burned or read by another person. It also cannot protect against an incorrectly approved transaction, vault risks or a market decline. If you suspect your key was exposed, changing your email or password is not enough: seek official instructions for moving assets and managing positions to a new, secure wallet.")}</p>
    <p>{t("Completa tu plan con ", "Complete your plan with ")}<Link to={en ? "/en/blog/boveda-security-google-email-passkeys" : "/blog/seguridad-boveda-google-email-passkeys"}>{t("la seguridad de Google, correo y llaves de acceso", "Google, email and passkey security")}</Link>{t(". Para entender la independencia de tu billetera, lee ", ". To understand your wallet's independence, read ")}<Link to={en ? "/en/blog/what-happens-to-my-money-if-boveda-disappears" : "/blog/que-pasa-con-mi-dinero-si-boveda-desaparece"}>{t("qué pasa si Bóveda desaparece", "what happens if Bóveda disappears")}</Link>{t(" y conserva la ", " and keep the ")}<Link to={en ? "/en/guides/recover-funds-without-the-app" : "/guias/recuperar-fondos-sin-la-app"}>{t("guía para recuperar tus fondos sin la app", "guide to recovering funds without the app")}</Link>.</p>

    <h2>{t("Preguntas frecuentes", "Frequently asked questions")}</h2>
    <h3>{t("¿Guardar la llave en papel vuelve mi billetera una billetera fría?", "Does writing the key on paper turn my wallet into a cold wallet?")}</h3>
    <p>{t("No. Es una copia física de respaldo; tu billetera sigue operando como antes. No reemplaza la seguridad del teléfono ni la revisión de cada operación.", "No. It is a physical backup; your wallet still operates as before. It does not replace phone security or checking every transaction.")}</p>
    <h3>{t("¿Puedo fotografiar el papel como segunda copia?", "Can I photograph the paper as a second copy?")}</h3>
    <p>{t("No lo recomendamos: convertirías el respaldo en otro archivo digital que puede sincronizarse o quedar expuesto.", "We do not recommend it: you would turn the backup into another digital file that could sync or become exposed.")}</p>
    <h3>{t("¿Mi huella o Face ID sustituyen la llave privada?", "Does fingerprint or Face ID replace the private key?")}</h3>
    <p>{t("No. Son formas de entrar a tu cuenta. La llave privada es lo que permite firmar movimientos de la billetera; protege ambos accesos.", "No. They are ways to sign in to your account. The private key is what allows wallet transactions to be signed; protect both kinds of access.")}</p>
    <h2>{t("Fuentes y fecha de revisión", "Sources and review date")}</h2>
    <p>{t("Revisado el 24 de diciembre de 2026. Los casos citados son externos a Bóveda Market; las cifras pueden cambiar durante una investigación.", "Reviewed December 24, 2026. The cited cases are external to Bóveda Market; figures may change during an investigation.")}</p>
    <ul>
      <li><a href="https://www.idtheftcenter.org/post/mega-breaches-malicious-insiders-h1-2026-data-breach-report/" target="_blank" rel="noopener noreferrer">{t("ITRC: incidentes de datos en el primer semestre de 2026", "ITRC: first-half 2026 data compromises")}</a></li>
      <li><a href="https://www.tokenpost.com/news/technology/81022" target="_blank" rel="noopener noreferrer">{t("Reporte sobre Evernode y robo de llaves privadas", "Report on Evernode and private key theft")}</a></li>
    </ul>
  </>;
}
