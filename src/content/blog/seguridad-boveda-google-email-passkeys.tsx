import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/seguridad-boveda-google-email-passkeys";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) {
  const t = (es: string, english: string) => (en ? english : es);
  return <>
    <p><strong>{t("¿Por qué Bóveda Market no te pide crear una contraseña propia?", "Why doesn't Bóveda Market ask you to create a password?")}</strong>{t(" Al abrir una cuenta donde hay dinero real, es una duda completamente lógica.", " When you open an account with real money, that is a fair first question.")}</p>
    <p>{t("La mayoría de los robos de cuentas no ocurren por romper sistemas complejos. Ocurren por contraseñas repetidas entre sitios, bases de datos filtradas o correos falsos que engañan a la persona para entregar su clave. Crear otra contraseña suele sumar riesgo en lugar de quitarlo.", "Most account takeovers do not happen by breaking complex systems. They happen through reused passwords, leaked databases or fake emails that trick someone into typing their password. Creating yet another password usually adds risk instead of removing it.")}</p>
    <p>{t("En Bóveda Market combinamos cuatro capas para proteger tu acceso y tu billetera sin custodia sin complicarte el uso diario.", "At Bóveda Market we combine four layers to protect your sign-in and your non-custodial wallet without making everyday use complicated.")}</p>

    <h2>{t("1. Por qué entras con Google en lugar de crear otra contraseña", "1. Why you sign in with Google instead of another password")}</h2>
    <p>{t("Cuando entras con tu cuenta de Google no generas una clave nueva que pueda filtrarse desde otro servicio. Aprovechas la seguridad que ya protege tu correo: verificación en dos pasos, alertas de inicio de sesión y llave de acceso (passkey) con tu rostro o huella.", "When you sign in with Google, you do not create a new password that could leak from another site. You rely on the security already protecting your account: two-step verification, sign-in alerts and a Google passkey using your face or fingerprint.")}</p>
    <p>{t("Bóveda Market solo recibe la confirmación de que eres tú. Nunca vemos tu contraseña de Google, tus correos ni tus archivos.", "Bóveda Market only receives confirmation that it is you. We never see your Google password, your emails or your files.")}</p>

    <h2>{t("2. Por qué utilizamos correo electrónico con código", "2. Why we use email sign-in with one-time codes")}</h2>
    <p>{t("Si prefieres no usar Google, puedes entrar con tu correo electrónico mediante un código de un solo uso. Tampoco almacenamos contraseñas.", "If you prefer not to use Google, you can sign in with your email address using a one-time code. We do not store passwords here either.")}</p>
    <p>{t("Además, tener tu correo vinculado es clave para tu respaldo: si algún día quieres exportar tu llave fuera de la app desde Privy, ese correo te permite verificar tu identidad y mantener el control de tu cuenta.", "Linking your email also matters for backup: if you ever want to export your wallet key outside the app through Privy, that email lets you verify your identity and keep control of your account.")}</p>

    <h2>{t("3. Qué es una passkey (llave de acceso) y cómo ayuda", "3. What a passkey is and how it helps")}</h2>
    <p>{t("Una passkey o llave de acceso te permite iniciar sesión usando la huella o el reconocimiento facial de tu propio dispositivo. Es más rápida que escribir códigos y resiste mejor los intentos de suplantación, porque no hay texto que alguien pueda robarte o hacerte escribir en una página falsa.", "A passkey lets you sign in with your device's fingerprint or face recognition. It is faster than typing codes and resists phishing better because there is no secret text someone can steal or trick you into pasting on a fake site.")}</p>
    <p>{t("Activarla es opcional y se usa para iniciar sesión; cada operación sigue requiriendo tu confirmación visible en pantalla.", "Turning it on is optional and is used for signing in; every transaction still requires your visible confirmation on screen.")}</p>

    <h2>{t("4. Billetera sin custodia con Privy y confirmación paso a paso", "4. Non-custodial Privy wallet and step-by-step review")}</h2>
    <p>{t("Tu billetera se crea y protege con Privy, una infraestructura especializada en billeteras sin custodia. En lugar de guardar tu llave completa en un servidor de Bóveda, la llave se divide y solo se utiliza por un instante cuando tú autorizas una acción.", "Your wallet is created and protected by Privy, an infrastructure provider specialized in non-custodial wallets. Instead of storing your full key on a Bóveda server, the key is split and only used for an instant when you authorize an action.")}</p>
    <CompareTable highlight={2} cols={[t("Capa", "Layer"), t("Qué protege", "What it protects"), t("Qué no puede hacer Bóveda", "What Bóveda cannot do")]} rows={[
      { label: "Google", cells: [t("Acceso sin contraseña nueva + 2FA y passkey", "Passwordless sign-in + 2FA and passkey"), t("Ver tu clave, correos o archivos", "See your password, emails or files")] },
      { label: t("Correo (código)", "Email (code)"), cells: [t("Acceso sin clave y respaldo para exportar", "Passwordless access and export backup"), t("Guardar contraseñas o entrar sin tu código", "Store passwords or sign in without your code")] },
      { label: "Passkey", cells: [t("Inicio de sesión con huella o Face ID", "Sign-in with fingerprint or Face ID"), t("Aprobar operaciones sin mostrarte el resumen", "Approve actions without showing the summary")] },
      { label: "Privy", cells: [t("Billetera sin custodia y llave dividida", "Non-custodial wallet with split key"), t("Custodiar tu dinero o firmar por ti", "Hold your money or sign for you")] },
    ]} />
    <Callout>{t("No custodiamos tu dinero: Bóveda Market no puede retirar tus fondos ni firmar transacciones por ti. Cada movimiento muestra una tarjeta de resumen antes de autorizarlo.", "We do not hold your money: Bóveda Market cannot withdraw your funds or sign transactions for you. Every move shows a review card before you authorize it.")}</Callout>
    <p>{t("Si quieres profundizar en estas capas, lee ", "To go deeper into these layers, read ")}<Link to={en ? "/en/blog/cameras-privacy-google-privy" : "/blog/camaras-privacidad-google-privy"}>{t("cómo funcionan Google y Privy juntos", "how Google and Privy work together")}</Link>{t(", ", ", ")}<Link to={en ? "/en/blog/what-is-self-custody-crypto" : "/blog/autocustodia-llave-inteligente"}>{t("qué es la autocustodia", "what self-custody means")}</Link>{t(" y ", " and ")}<Link to={en ? "/en/blog/what-happens-to-my-money-if-boveda-disappears" : "/blog/que-pasa-con-mi-dinero-si-boveda-desaparece"}>{t("qué pasa con tu dinero si Bóveda desaparece", "what happens to your money if Bóveda disappears")}</Link>.</p>

    <h2>{t("Lo que sigue dependiendo de ti", "What still depends on you")}</h2>
    <p>{t("Ningún sistema elimina todo el riesgo. La seguridad de tu cuenta también depende de hábitos simples en tu teléfono y tu correo.", "No system removes every risk. Your account security also depends on simple habits on your phone and email.")}</p>
    <Checklist title={t("Lista rápida para proteger tu cuenta", "Quick checklist to protect your account")} items={[
      t("Activa la verificación en dos pasos (2FA) en tu cuenta de Google o correo principal.", "Turn on two-step verification (2FA) on your Google or main email account."),
      t("Vincula tu correo si hoy entras solo con passkey, para conservar la opción de exportar tu llave.", "Link your email if you currently sign in with a passkey only, so you keep the key-export option."),
      t("Mantén bloqueado tu teléfono con PIN, huella o Face ID.", "Keep your phone locked with a PIN, fingerprint or Face ID."),
      t("Desconfía de correos, mensajes o llamadas que pidan códigos de verificación o promesas urgentes.", "Be wary of emails, messages or calls asking for verification codes or making urgent promises."),
    ]} />
    <p>{t("Para reconocer las trampas más comunes antes de mover dinero, revisa nuestra guía ", "To spot the most common traps before moving money, read our guide ")}<Link to={en ? "/en/guides/avoid-investment-scams" : "/guias/invertir-sin-estafas"}>{t("Cómo invertir sin caer en estafas", "How to avoid investment scams")}</Link>.</p>

    <h2>{t("Preguntas frecuentes", "Frequently asked questions")}</h2>
    <h3>{t("¿Por qué Bóveda Market no usa una contraseña propia?", "Why doesn't Bóveda Market use its own password?")}</h3>
    <p>{t("Porque las contraseñas propias suelen repetirse entre páginas y filtrarse. Usar Google, códigos por correo o passkeys elimina ese punto débil y aprovecha la seguridad que ya tienes en tu teléfono.", "Because standalone passwords are often reused across sites and leaked. Using Google, email codes or passkeys removes that weak point and uses the security already on your phone.")}</p>
    <h3>{t("¿Bóveda Market puede mover mi dinero sin mi permiso?", "Can Bóveda Market move my money without my permission?")}</h3>
    <p>{t("No. Tu billetera es sin custodia y se protege mediante Privy: cada movimiento requiere tu confirmación directa (o permisos limitados que tú autorices y puedes revocar) y Bóveda no guarda tu llave completa.", "No. Your wallet is non-custodial and protected by Privy: every move requires your direct confirmation (or limited permissions you explicitly authorize and can revoke) and Bóveda never holds your full key.")}</p>
    <h3>{t("¿Qué es mejor: entrar con Google, correo o passkey?", "Which is better: Google, email or a passkey?")}</h3>
    <p>{t("Las tres opciones son válidas. Google o correo con verificación en dos pasos te aseguran acceso y recuperación; añadir una passkey hace que entrar desde tu teléfono sea más rápido y seguro.", "All three options work well. Google or email with two-step verification secures access and recovery; adding a passkey makes signing in from your phone faster and safer.")}</p>
  </>;
}