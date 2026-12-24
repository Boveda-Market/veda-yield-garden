import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Checklist, Callout } from "@/components/blog-visuals";

const P = "/blog/regalar-una-boveda-experiencia-bitcoin";
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) {
  const t = (es: string, english: string) => en ? english : es;
  return <>
    <p>{t("Una cena se disfruta. Una tarjeta regalo resuelve un detalle de última hora. Pero a veces quieres regalar algo que diga más: «Pensé en ti y en lo que puedes construir».", "A dinner is enjoyable. A gift card solves a last-minute present. But sometimes you want to give something that says more: ‘I thought about you and what you could build.’")}</p>
    <p><strong>{t("Regalar una experiencia también puede ser regalar un comienzo.", "Giving an experience can also mean giving someone a beginning.")}</strong></p>

    <h2>{t("Más allá de la tarjeta regalo: una experiencia con propósito", "Beyond ordinary gift card ideas: an experience with purpose")}</h2>
    <p>{t("Imagina un cumpleaños, una graduación o un agradecimiento. La persona abre un sobre digital con tu dedicatoria y descubre un detalle que puede convertir en su propia reserva de Bitcoin. La experiencia no está solo en recibir: está en aprender, elegir y dar ese primer paso a su ritmo.", "Imagine a birthday, a graduation or a thank-you. Your recipient opens a digital envelope with your personal note and discovers a gift they can turn into their own Bitcoin reserve. The experience is not just receiving: it is learning, choosing and taking that first step at their own pace.")}</p>
    <Callout>{t("«Para que empieces algo tuyo». Una dedicatoria sencilla puede darle al regalo un significado que el monto, por sí solo, no tiene.", "‘To help you start something of your own.’ A simple personal note can give a gift meaning that the amount alone cannot.")}</Callout>

    <h2>{t("Qué significa regalar una bóveda en Bóveda Market", "What it means to gift a vault on Bóveda Market")}</h2>
    <p>{t("Es una tarjeta de regalo digital: eliges el monto, añades una dedicatoria y compartes un enlace. No es una tarjeta bancaria ni un saldo para gastar en tiendas. El regalo espera en dólares digitales hasta que tu ser querido lo reclama; después puede activar su reserva personal estratégica de Bitcoin.", "It is a digital gift card: choose an amount, add a personal note and share a link. It is not a bank card or a balance for shopping in stores. The gift waits in digital dollars until your recipient claims it; afterward, they can activate their personal strategic Bitcoin reserve.")}</p>
    <p>{t("No envías una bóveda que ya está trabajando ni Bitcoin directamente. Le das a la otra persona la oportunidad de abrir la suya.", "You are not sending an already active vault or transferring Bitcoin directly. You give the other person the opportunity to open their own.")}</p>

    <h2>{t("Cómo regalar una experiencia digital en 3 pasos", "How to give a digital experience gift in 3 steps")}</h2>
    <Checklist title={t("De tu dedicatoria a su primer comienzo", "From your personal note to their first beginning")} items={[
      t("Elige el monto y escribe tu mensaje. La tarjeta se anuncia desde $10, más costos de red.", "Choose the amount and write your note. The card is offered from $10, plus network costs."),
      t("Comparte el enlace. La persona accede con Google o correo y reclama el regalo cuando esté lista; no tiene fecha de vencimiento.", "Share the link. Your recipient signs in with Google or email and claims the gift when ready; there is no expiration date."),
      t("Después de recibir los fondos, decide activar su Bóveda. Recibir y activar son dos acciones separadas que la persona autoriza.", "After receiving the funds, they choose to activate their Vault. Receiving and activating are two separate actions they authorize."),
    ]} />
    <p>{t("Puedes conocer la presentación y empezar en ", "Explore the gift and get started at ")}<Link to={en ? "/en/gift-bitcoin" : "/regala-bitcoin"}>{t("regalar una tarjeta digital para Bitcoin", "send a digital Bitcoin gift card")}</Link>.</p>

    <h2>{t("Un regalo que acompaña, sin prometer el futuro", "A gift that supports someone, without promising the future")}</h2>
    <p>{t("Mientras espera sin reclamarse, el regalo no genera intereses. La reserva se abre después de reclamarlo y autorizar su activación; sus intereses son variables y existe riesgo de pérdida. No es una promesa de que el dinero crecerá: es una invitación a conocer una forma distinta de usar activos digitales.", "While waiting to be claimed, the gift does not earn interest. The reserve opens after the gift is claimed and activation is authorized; interest is variable and loss is possible. It is not a promise that the money will grow: it is an invitation to explore a different way to use digital assets.")}</p>
    <p>{t("Si la persona está comenzando, comparte también ", "If your recipient is just getting started, also share ")}<Link to={en ? "/en/blog/boveda-security-google-email-passkeys" : "/blog/seguridad-boveda-google-email-passkeys"}>{t("cómo funciona el acceso seguro con Google y correo", "how secure sign-in with Google and email works")}</Link>{t(" y ", " and ")}<Link to={en ? "/en/blog/what-is-self-custody-crypto" : "/blog/autocustodia-llave-inteligente"}>{t("qué significa tener su propia billetera", "what having their own wallet means")}</Link>.</p>

    <h2>{t("Preguntas frecuentes", "Frequently asked questions")}</h2>
    <h3>{t("¿La tarjeta de regalo digital vence?", "Does the digital gift card expire?")}</h3>
    <p>{t("No tiene fecha de vencimiento. El destinatario puede reclamarla cuando esté listo; no hay devolución automática por dejarla sin abrir.", "There is no expiration date. Your recipient can claim it when ready; an unopened gift is not automatically refunded.")}</p>
    <h3>{t("¿Puedo cancelar el regalo si no lo reclaman?", "Can I cancel an unclaimed gift?")}</h3>
    <p>{t("Sí. Mientras no se haya reclamado puedes cancelarlo y recuperar los fondos. Después del reclamo ya no puedes cancelarlo.", "Yes. Before it is claimed, you can cancel it and recover the funds. After it is claimed, you can no longer cancel it.")}</p>
    <h3>{t("¿Necesita saber de Bitcoin para recibirlo?", "Does the recipient need Bitcoin experience?")}</h3>
    <p>{t("No necesita haber comprado Bitcoin antes. Puede acceder con Google o correo, recibir el regalo y revisar el siguiente paso antes de autorizar la activación.", "They do not need to have bought Bitcoin before. They can sign in with Google or email, receive the gift and review the next step before authorizing activation.")}</p>
    <p>{t("¿Buscas más ideas? Mira estas ", "Looking for more ideas? Explore these ")}<Link to={en ? "/en/blog/best-digital-christmas-gifts" : "/blog/mejores-regalos-digitales-navidad"}>{t("cinco ideas de regalos digitales", "five digital gift ideas")}</Link>{t(". Para un cumpleaños o cualquier ocasión, lo importante no es regalar más: es regalar con intención.", ". For a birthday or any occasion, what matters is not giving more: it is giving with intention.")}</p>
  </>;
}
