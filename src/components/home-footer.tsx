import { Link } from "@tanstack/react-router";
import { AdvancedAccess } from "@/components/entry-access";
import { GITHUB_REPO_URL, GithubMark } from "@/components/github-link";
import { guidesIndexHref } from "@/components/guide-layout";
import { SofiaRestore } from "@/components/support-chat";
import { useI18n, useT } from "@/lib/i18n";

const DISCLAIMERS: [string, string][] = [
  ["Propósito de la plataforma", "Bóveda Market es una interfaz tecnológica creada para que cualquier persona pueda convertirse en proveedor de liquidez en la red Solana de manera simple y automatizada. En lugar de mantener monedas inactivas («holdear» sin generar nada), una bóveda inteligente le da un propósito productivo a tu capital: ponerlo a trabajar facilitando transacciones en el mercado y cobrando microcomisiones las 24 horas del día."],
  ["Lo que aporta tu liquidez", "A la red: fortaleces la descentralización con piscinas de intercambio públicas, abiertas 24/7 y sin intermediarios bancarios. A los traders: permites compras y ventas inmediatas, con menor deslizamiento de precio y tarifas más justas. A la moneda: le das profundidad de mercado y estabilidad, ayudando a absorber compras y ventas sin caídas abruptas. Tú haces posible ese comercio, y por eso recibes las comisiones de cada intercambio."],
  ["Descargo de no afiliación", "Bóveda Market es una herramienta independiente y no está afiliada, asociada, patrocinada ni respaldada por ninguna de las marcas, empresas, desarrolladores ni figuras públicas relacionadas con las monedas o temáticas de las bóvedas (incluyendo, entre otros, Rockstar Games, Take-Two Interactive, Donald J. Trump, The Trump Organization, Coinbase ni los creadores de tokens como GTA6 Coin o DCTY). Todos los nombres y marcas pertenecen a sus respectivos dueños y se mencionan solo para identificar mercados públicos."],
  ["Aviso de riesgo", "Bóveda Market no es un banco, exchange ni asesor financiero, y no custodia tus fondos: permanecen bajo el control exclusivo de tu billetera y operan en protocolos descentralizados públicos como Meteora. Las tasas estimadas (APR) son proyecciones variables basadas en el volumen reciente, no rendimientos garantizados. Aportar liquidez conlleva riesgo de mercado, fluctuación de precios y pérdida de capital."],
];

/** Legal notes under the home footer links: purpose, liquidity benefits, non-affiliation and risk. */
function HomeDisclaimers() {
  const t = useT();
  return <div className="mx-auto mt-6 max-w-3xl space-y-3 text-[11px] leading-relaxed text-muted-foreground">
    {DISCLAIMERS.map(([h, b]) => <p key={h}><strong className="font-semibold text-foreground">{t(h)}:</strong> {t(b)}</p>)}
  </div>;
}

/** Shared public-home footer so every variant carries the same links and legal notes. */
export function HomeFooter() {
  const { t, lang } = useI18n();
  return <footer className="mx-auto max-w-5xl border-t border-border px-6 py-6 text-xs leading-5 text-muted-foreground"><nav className="flex flex-wrap justify-center gap-5"><Link to={lang === "en" ? "/en/about" : "/about"}>{t("Sobre Bóveda Market")}</Link><Link to={lang === "en" ? "/en/faq" : "/faq"}>{t("Preguntas frecuentes")}</Link><Link to={guidesIndexHref(lang)}>{t("Guías")}</Link><Link to={lang === "en" ? "/en/blog" : "/blog"}>Blog</Link><Link to="/status">{t("Estado del sistema")}</Link><Link to="/terminos">{t("Términos")}</Link><Link to="/privacidad">{t("Privacidad")}</Link><AdvancedAccess /><SofiaRestore /></nav><HomeDisclaimers /><p className="mt-4 text-center"><a href="https://t.me/bovedamarket" target="_blank" rel="noopener noreferrer" className="text-primary underline">{t("Soporte en Telegram")}</a>{" · "}<a href="mailto:admin@bovedamarket.app" className="text-primary underline">admin@bovedamarket.app</a>{" · "}<a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline"><GithubMark size={12} />{t("Código abierto en GitHub")}</a></p><p className="mt-2 text-center">© {new Date().getFullYear()} Boveda Technologies</p></footer>;
}
