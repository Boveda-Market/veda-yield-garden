import { Link } from "@tanstack/react-router";
import { AdvancedAccess } from "@/components/entry-access";
import { guidesIndexHref } from "@/components/guide-layout";
import { SofiaRestore } from "@/components/support-chat";
import { useI18n, useT } from "@/lib/i18n";
import { DevelopmentNotice } from "@/components/development-notice";

const DISCLAIMERS: [string, string][] = [
  ["Propósito de la plataforma", "Bóveda Market es una interfaz tecnológica creada para que cualquier persona pueda convertirse en proveedor de liquidez en la red Solana de manera simple, automatizada y segura."],
  ["Descargo de no afiliación", "Bóveda Market es una herramienta independiente y no está afiliada, asociada, patrocinada ni respaldada por ninguna de las marcas, empresas, desarrolladores ni figuras públicas relacionadas con las monedas o temáticas de las bóvedas (incluyendo, entre otros, Rockstar Games, Take-Two Interactive, Donald J. Trump, The Trump Organization, Coinbase ni los creadores de tokens como GTA6 Coin o DCTY). Todos los nombres y marcas pertenecen a sus respectivos dueños y se mencionan solo para identificar mercados públicos."],
  ["Aviso de riesgo", "Bóveda Market no es un banco, exchange ni asesor financiero, y no custodia tus fondos: permanecen bajo el control exclusivo de tu billetera y operan en protocolos descentralizados públicos como Meteora. Las tasas estimadas (APR) son proyecciones variables basadas en el volumen reciente, no rendimientos garantizados. Aportar liquidez conlleva riesgo de mercado, fluctuación de precios y pérdida de capital, incluida la pérdida impermanente: si cambia el precio de un activo respecto al otro, tu posición puede valer menos que si solo hubieras mantenido las monedas."],
];

/** Legal notes under the home footer links: purpose, non-affiliation and risk. */
function HomeDisclaimers() {
  const t = useT();
  return <div className="mx-auto mt-6 max-w-3xl space-y-3 text-[11px] leading-relaxed text-muted-foreground">
    {DISCLAIMERS.map(([h, b]) => <p key={h}><strong className="font-semibold text-foreground">{t(h)}:</strong> {t(b)}</p>)}
    <DevelopmentNotice />
  </div>;
}

/** Shared public-home footer so every variant carries the same links and legal notes. */
export function HomeFooter() {
  const { t, lang } = useI18n();
  return <footer className="mx-auto max-w-5xl border-t border-border px-6 py-6 text-xs leading-5 text-muted-foreground">
    <HomeDisclaimers />
    <nav className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border pt-5">
      <Link to={lang === "en" ? "/en/about" : "/about"}>{t("Sobre Bóveda Market")}</Link>
      <Link to={lang === "en" ? "/en/litepaper" : "/litepaper"}>Litepaper</Link>
      <Link to={lang === "en" ? "/en/faq" : "/faq"}>{t("Preguntas frecuentes")}</Link>
      <Link to={guidesIndexHref(lang)}>{t("Guías")}</Link>
      <Link to={lang === "en" ? "/en/blog" : "/blog"}>Blog</Link>
      <Link to="/status">{t("Estado del sistema")}</Link>
      <Link to="/terminos">{t("Términos")}</Link>
      <Link to="/privacidad">{t("Privacidad")}</Link>
    </nav>
    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1"><AdvancedAccess /><SofiaRestore /></div>
    <p className="mt-2 text-center"><a href="https://x.com/bovedamarket" target="_blank" rel="noopener noreferrer" className="text-primary underline">{t("X oficial: @bovedamarket")}</a></p>
    <p className="mt-2 text-center"><a href="mailto:solutions@bovedamarket.app" className="text-primary underline">solutions@bovedamarket.app</a></p>
    <p className="mt-2 text-center">© {new Date().getFullYear()} Bóveda Strategic Solutions</p>
  </footer>;
}
