import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos";
export const Route = createFileRoute("/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const TEMP = "https://help.openai.com/en/articles/8914046-temporary-chat-in-chatgpt";
const DATA = "https://help.openai.com/en/articles/7039943-how-openai-handles-data-in-consumer-services";
const CTRL = "https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Imagina esta escena en Bayamón: acabas de cobrar y, antes de salir al supermercado, miras lo que queda después de separar renta, luz y gasolina. Quieres guardar unos chavitos, pero no sabes cuánto apartar sin tener que devolverlo a la cuenta el martes. Alguien te dice: «Pregúntale a ChatGPT». Y tu primera reacción es lógica: <strong>«¿Tengo que darle acceso a mi banco?»</strong></p>
  <p>Para este ejercicio, no. Vamos a usar cantidades inventadas: sin conectar cuentas, sin subir estados bancarios y sin pedirle al asistente que mueva dinero. La escena es ilustrativa, no un caso real.</p>
  <h2>Piensa en ChatGPT como una pizarra que conversa</h2>
  <p>Te ayuda a ordenar renglones y proponer alternativas, pero una tabla bonita también puede traer errores. <strong>Tú revisas los números y tú decides.</strong> ChatGPT no sabe si olvidaste una factura ni pone billetes en ningún sobre.</p>
  <h2>Primero: deja los datos privados fuera</h2>
  <Checklist title="Nunca pegues en el chat" items={[
    "Números de cuenta o de tarjeta.",
    "Contraseñas o códigos de acceso.",
    "Tu Seguro Social o tu dirección.",
    "Fotos de estados bancarios o talonarios.",
    "Frases de recuperación de billeteras digitales.",
  ]} />
  <p>Para practicar basta con escribir «ingreso ficticio: $1,200». También puedes revisar las opciones de privacidad. Según la <a href={DATA} {...ext}>ayuda oficial de OpenAI</a>, los chats temporales no aparecen en tu historial, no crean memorias y no se usan para mejorar sus modelos mientras sigan siendo temporales, aunque OpenAI puede conservar una copia hasta 30 días por seguridad. Se activan al abrir un chat nuevo y elegir «Temporary» (<a href={TEMP} {...ext}>guía de chat temporal</a>). En Configuración → Controles de datos puedes apagar «Mejorar el modelo para todos» (<a href={CTRL} {...ext}>controles de datos</a>). Estas opciones ayudan, pero no sustituyen la regla principal: <strong>no compartas lo que no quieras que salga de tu casa</strong>.</p>
  <h2>Un ejercicio con cifras inventadas</h2>
  <p>Supongamos que cobras dos veces al mes y tienes $1,200 para este periodo. Abre un chat y escribe:</p>
  <blockquote>Vivo en Puerto Rico. Ayúdame a practicar un presupuesto con datos ficticios en dólares. Tengo $1,200 para este periodo. Reservo $500 para vivienda, $150 para alimentos, $80 para transportación, $90 para servicios, $100 para el pago mínimo de una deuda, $60 para salud y $70 para otros compromisos. Suma los gastos, muestra la resta y propón cuánto podría separar sin dejar el margen en cero. No supongas ingresos adicionales ni intereses.</blockquote>
  <CompareTable cols={["Importe ficticio"]} rows={[
    { label: "Ingreso del periodo", cells: ["$1,200"] },
    { label: "Vivienda", cells: ["$500"] },
    { label: "Alimentos", cells: ["$150"] },
    { label: "Transportación", cells: ["$80"] },
    { label: "Servicios (agua y luz)", cells: ["$90"] },
    { label: "Pago de deuda", cells: ["$100"] },
    { label: "Salud", cells: ["$60"] },
    { label: "Otros compromisos", cells: ["$70"] },
    { label: "Total comprometido", cells: ["$1,050"] },
    { label: "Diferencia", cells: ["$150"] },
  ]} />
  <h2>Comprueba la cuenta con tu calculadora</h2>
  <p>$500 + $150 + $80 + $90 + $100 + $60 + $70 = <strong>$1,050</strong>. Y $1,200 − $1,050 = <strong>$150</strong>. Si separas $50 para ahorro, te quedan $100 de margen. Ese margen no es dinero para gastar: es el colchón para la compra que olvidaste o la factura que llegó más alta. Si el asistente te da otro resultado, confía en tu calculadora.</p>
  <h2>Prueba un cheque menor o un gasto inesperado</h2>
  <ul>
    <li><strong>Si cobras $1,100:</strong> con los mismos $1,050 comprometidos sobran $50. Podrías ahorrar $20 y dejar $30 de margen.</li>
    <li><strong>Si aparece un gasto de $120:</strong> con $1,200 de ingreso, lo comprometido sube a $1,170 y quedan $30. Ese periodo quizá toca no ahorrar.</li>
  </ul>
  <p>Si tienes saldo en una tarjeta, compara también el costo de esa deuda: lo explicamos en <Link to="/blog/ahorrar-o-pagar-deudas">te sobran $100 y tienes saldo en la tarjeta: ¿ahorrar o pagar deudas?</Link></p>
  <h2>Después de presupuestar, decide dónde guardarlo</h2>
  <p>Separar el dinero y escoger dónde ponerlo son dos decisiones distintas. Para una emergencia importa poder usarlo cuando lo necesites. Si comparas un banco o una cooperativa, pregunta por cargos, disponibilidad y qué protección aplica a ese producto. Para la diferencia entre guardar para emergencias y pensar en el futuro, lee <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link>.</p>
  <p>Bóveda Market es una app sin custodia para ahorrar dinero propio en dólares digitales y Bitcoin. Entra en la conversación solo después, si decides que una parte de lo que separaste puede ir ahí. El presupuesto de ChatGPT no es una recomendación de inversión. Y si eliges guardar por tu cuenta, entiende primero <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link>.</p>
  <Callout>Los rendimientos son variables y no garantizados, Bitcoin puede bajar de precio y las bóvedas no son depósitos asegurados por FDIC ni COSSEC. No muevas tu fondo de emergencia de forma automática.</Callout>
  <p>Empieza pequeño: practica con números inventados, revisa la aritmética y decide fuera del chat. Y si esta vez no pudiste separar nada, ajustar el plan también cuenta como avance.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: centro de ayuda de OpenAI (chat temporal, manejo de datos en servicios para consumidores y controles de datos). Escena y cifras ilustrativas; no son precios promedio ni un salario típico.</p>
</>;

const EN = <>
  <p>Picture this in Bayamón: you just got paid and, before heading to the supermarket, you check what's left after rent, power and gas. You want to put a little aside, but you don't know how much you can set apart without moving it back on Tuesday. Someone says, "Ask ChatGPT." Your first reaction makes sense: <strong>"Do I have to give it access to my bank?"</strong></p>
  <p>Not for this exercise. We'll use made-up amounts: no linked accounts, no uploaded statements and no asking the assistant to move money. The scene is illustrative, not a real case.</p>
  <h2>Think of ChatGPT as a whiteboard that talks back</h2>
  <p>It helps you organize line items and suggest options, but a neat table can still contain mistakes. <strong>You check the numbers and you decide.</strong> ChatGPT doesn't know if you forgot a bill, and it doesn't put cash in any envelope.</p>
  <h2>First: keep private data out</h2>
  <Checklist title="Never paste into the chat" items={[
    "Account or card numbers.",
    "Passwords or access codes.",
    "Your Social Security number or address.",
    "Photos of bank statements or pay stubs.",
    "Digital wallet recovery phrases.",
  ]} />
  <p>To practice, just write "made-up income: $1,200." You can also review the privacy options. According to <a href={DATA} {...ext}>OpenAI's official help</a>, temporary chats stay out of your history, don't create memories and aren't used to improve its models while they remain temporary, though OpenAI may keep a copy for up to 30 days for safety. You turn one on by opening a new chat and choosing "Temporary" (<a href={TEMP} {...ext}>temporary chat guide</a>). Under Settings → Data controls you can turn off "Improve the model for everyone" (<a href={CTRL} {...ext}>data controls</a>). These options help, but they don't replace the main rule: <strong>don't share what you wouldn't want leaving your home</strong>.</p>
  <h2>An exercise with made-up numbers</h2>
  <p>Say you get paid twice a month and have $1,200 for this period. Open a chat and write:</p>
  <blockquote>I live in Puerto Rico. Help me practice a budget with made-up numbers in dollars. I have $1,200 for this period. I set aside $500 for housing, $150 for food, $80 for transportation, $90 for utilities, $100 for a minimum debt payment, $60 for health and $70 for other commitments. Add up the expenses, show the subtraction and suggest how much I could set aside without leaving zero cushion. Don't assume extra income or interest.</blockquote>
  <CompareTable cols={["Made-up amount"]} rows={[
    { label: "Income for the period", cells: ["$1,200"] },
    { label: "Housing", cells: ["$500"] },
    { label: "Food", cells: ["$150"] },
    { label: "Transportation", cells: ["$80"] },
    { label: "Utilities (water and power)", cells: ["$90"] },
    { label: "Debt payment", cells: ["$100"] },
    { label: "Health", cells: ["$60"] },
    { label: "Other commitments", cells: ["$70"] },
    { label: "Total committed", cells: ["$1,050"] },
    { label: "Difference", cells: ["$150"] },
  ]} />
  <h2>Check the math with your calculator</h2>
  <p>$500 + $150 + $80 + $90 + $100 + $60 + $70 = <strong>$1,050</strong>. And $1,200 − $1,050 = <strong>$150</strong>. If you set aside $50 for savings, you keep a $100 cushion. That cushion isn't spending money: it covers the item you forgot or the bill that came in higher. If the assistant gives you a different result, trust your calculator.</p>
  <h2>Try a smaller paycheck or a surprise expense</h2>
  <ul>
    <li><strong>If you earn $1,100:</strong> with the same $1,050 committed, $50 is left. You could save $20 and keep $30 as cushion.</li>
    <li><strong>If a $120 expense shows up:</strong> with $1,200 of income, commitments rise to $1,170 and $30 is left. That period, saving may have to wait.</li>
  </ul>
  <p>If you carry a card balance, compare the cost of that debt too: we cover it in <Link to="/en/blog/save-or-pay-off-debt">you have $100 left and a card balance: save or pay off debt?</Link></p>
  <h2>After budgeting, decide where to keep it</h2>
  <p>Setting money aside and choosing where to put it are two different decisions. For an emergency, what matters is being able to use it when you need it. If you compare a bank or a credit union, ask about fees, availability and what protection applies to that product. For the difference between emergency savings and planning ahead, read <Link to="/en/blog/saving-vs-investing">saving vs. investing, simply explained</Link>.</p>
  <p>Bóveda Market is a non-custodial app for saving your own money in digital dollars and Bitcoin. It only comes in later, if you decide part of what you set aside can go there. ChatGPT's budget isn't investment advice. And if you choose to hold money yourself, first understand <Link to="/en/blog/what-is-self-custody-crypto">what self-custody means</Link>.</p>
  <Callout>Returns are variable and not guaranteed, Bitcoin can drop in price and vaults are not deposits insured by the FDIC or COSSEC. Don't move your emergency fund automatically.</Callout>
  <p>Start small: practice with made-up numbers, check the math and decide outside the chat. And if you couldn't set anything aside this time, adjusting the plan still counts as progress.</p>
  <p className="text-sm text-muted-foreground">Sources consulted November 30, 2026: OpenAI Help Center (temporary chat, how data is handled in consumer services and data controls). Illustrative scene and figures; not average prices or a typical salary.</p>
</>;
