import { Link } from "@tanstack/react-router";

/** Curated journeys shared by blog posts and evergreen guides, never category-only suggestions. */
export const EDITORIAL_GROUPS = [
  {
    es: "Completa tu ruta con Bitcoin",
    en: "Complete your Bitcoin journey",
    introEs: "Antes de decidir, revisa cómo empezar, qué riesgos considerar y cómo recuperar tu dinero.",
    introEn: "Before deciding, review how to start, which risks to consider and how to get your money back.",
    pages: [
      { es: "/blog/meteora-directo-vs-boveda", en: "/en/blog/meteora-direct-vs-boveda", labelEs: "Meteora directo o Bóveda: qué cambia al automatizar", labelEn: "Direct Meteora or Bóveda: what automation changes" },
      { es: "/blog/minar-bitcoin-en-casa-vs-boveda", en: "/en/blog/home-bitcoin-mining-vs-vault", labelEs: "Minería doméstica, intereses y señales de estafa", labelEn: "Home mining, interest and scam warning signs" },
      { es: "/guias/bitcoin-cash-app-boveda", en: "/en/guides/cash-app-bitcoin-to-vault", labelEs: "De Cash App a la Bóveda Bitcoin", labelEn: "From Cash App to the Bitcoin Vault" },
      { es: "/blog/bitcoin-casino-cash-app", en: "/en/blog/casino-bitcoin-cash-app", labelEs: "Premios de casino, Bitcoin y reglas de Cash App", labelEn: "Casino winnings, Bitcoin and Cash App rules" },
      { es: "/guias/como-traer-bitcoin", en: "/en/guides/how-to-bring-bitcoin", labelEs: "Traer Bitcoin en 3 pasos", labelEn: "Bring Bitcoin in 3 steps" },
      { es: "/guias/salir-y-recuperar-bitcoin", en: "/en/guides/get-bitcoin-back", labelEs: "Salir y volver a comprar Bitcoin", labelEn: "Exit and buy Bitcoin again" },
      { es: "/guias/bitcoin-coinbase-cash-app", en: "/en/guides/bitcoin-coinbase-cash-app", labelEs: "El recorrido con Coinbase y Cash App", labelEn: "The journey with Coinbase and Cash App" },
      { es: "/guias/ganar-intereses-bitcoin", en: "/en/guides/earn-interest-on-bitcoin", labelEs: "Cómo funcionan los intereses de la Bóveda Bitcoin", labelEn: "How Bitcoin Vault interest works" },
      { es: "/blog/ahorrar-en-bitcoin-o-dolares-digitales", en: "/en/blog/save-in-bitcoin-or-digital-dollars", labelEs: "Comparar Bitcoin y dólares digitales", labelEn: "Compare Bitcoin and digital dollars" },
      { es: "/blog/cuanto-minimo-empezar-bitcoin", en: "/en/blog/minimum-to-start-bitcoin", labelEs: "Cuánto necesitas para empezar con Bitcoin", labelEn: "How much you need to start with Bitcoin" },
    ],
  },
  {
    es: "Comprueba cómo recuperar tu dinero",
    en: "Check how to recover your money",
    introEs: "Entender quién controla tu dinero y cómo acceder a él sin la app es parte de prepararte, no una garantía contra pérdidas.",
    introEn: "Understanding who controls your money and how to access it without the app is part of being prepared, not a guarantee against losses.",
    pages: [
      { es: "/blog/que-pasa-con-mi-dinero-si-boveda-desaparece", en: "/en/blog/what-happens-to-my-money-if-boveda-disappears", labelEs: "Qué pasa si Bóveda Market desaparece", labelEn: "What happens if Bóveda Market disappears" },
      { es: "/guias/recuperar-fondos-sin-la-app", en: "/en/guides/recover-funds-without-the-app", labelEs: "Recuperar fondos sin la app", labelEn: "Recover funds without the app" },
      { es: "/guias/verificar-posicion-meteora", en: "/en/guides/verify-meteora-position", labelEs: "Verificar y gestionar tu posición fuera de Bóveda", labelEn: "Verify and manage your position outside Bóveda" },
    ],
  },
  {
    es: "Planea la entrada y la salida de tu dinero",
    en: "Plan how your money comes in and goes out",
    introEs: "Cada servicio tiene sus propios costos y condiciones. Revisa la ruta completa antes de transferir; pasar por otra app no garantiza que pagues menos.",
    introEn: "Each service has its own costs and conditions. Review the full journey before transferring; going through another app does not guarantee lower costs.",
    pages: [
      { es: "/blog/comision-transferir-cash-app-al-banco", en: "/en/blog/cash-app-transfer-fee-to-bank", labelEs: "Comparar la transferencia estándar e instantánea de Cash App", labelEn: "Compare standard and instant Cash App transfers" },
      { es: "/guias/retirar-cash-app-bitcoin", en: "/en/guides/withdraw-to-cash-app-bitcoin", labelEs: "Entender la ruta de retiro hacia Cash App", labelEn: "Understand the withdrawal route to Cash App" },
      { es: "/guias/retirar-coinbase", en: "/en/guides/withdraw-to-coinbase", labelEs: "Retirar tus dólares a Coinbase", labelEn: "Withdraw your dollars to Coinbase" },
      { es: "/guias/recargar-con-coinbase", en: "/en/guides/add-dollars-with-coinbase", labelEs: "Recargar dólares con Coinbase", labelEn: "Add dollars with Coinbase" },
      { es: "/guias/bitcoin-coinbase-cash-app", en: "/en/guides/bitcoin-coinbase-cash-app", labelEs: "Ver la ruta completa con Coinbase y Cash App", labelEn: "See the full journey with Coinbase and Cash App" },
    ],
  },
  {
    es: "Organiza tus ahorros sin perder tus pagos diarios",
    en: "Organize your savings while keeping everyday payments",
    introEs: "En Puerto Rico, conviene comparar cargos, acceso a ATH Móvil y protección del dinero antes de cambiar de cuenta.",
    introEn: "In Puerto Rico, compare fees, ATH Móvil access and protection for your money before switching accounts.",
    pages: [
      { es: "/blog/ahorrar-sin-perder-ath-movil-puerto-rico", en: "/en/blog/save-without-losing-ath-movil-puerto-rico", labelEs: "Ahorrar sin perder ATH Móvil", labelEn: "Save without losing ATH Móvil" },
      { es: "/blog/cargo-balance-minimo-banco-puerto-rico", en: "/en/blog/minimum-balance-fee-bank-puerto-rico", labelEs: "Entender y evitar cargos por balance mínimo", labelEn: "Understand and avoid minimum balance fees" },
      { es: "/blog/ath-movil-o-dolares-digitales", en: "/en/blog/ath-movil-or-digital-dollars", labelEs: "Comparar ATH Móvil y dólares digitales", labelEn: "Compare ATH Móvil and digital dollars" },
    ],
  },
  {
    es: "Revisa una app antes de poner tu dinero",
    en: "Check an app before putting in your money",
    introEs: "Distingue cómo se generan las ganancias, cuánto cuesta empezar y qué protección existe: ninguna promesa sustituye esa revisión.",
    introEn: "Check how earnings are generated, what it costs to start and which protections exist: no promise replaces that review.",
    pages: [
      { es: "/blog/app-dinero-facil-tareas-o-ahorros", en: "/en/blog/easy-money-app-tasks-or-savings", labelEs: "Distinguir apps de tareas y apps para tus ahorros", labelEn: "Distinguish task apps from savings apps" },
      { es: "/blog/cuanto-cuesta-empezar-app-para-ganar-dinero", en: "/en/blog/cost-to-start-money-making-app", labelEs: "Revisar cuánto cuesta empezar", labelEn: "Check what it costs to start" },
      { es: "/blog/app-seguro-depositos-puerto-rico", en: "/en/blog/app-deposit-insurance-puerto-rico", labelEs: "Verificar si existe seguro de depósitos", labelEn: "Verify whether deposit insurance exists" },
      { es: "/guias/invertir-sin-estafas", en: "/en/guides/avoid-investment-scams", labelEs: "Reconocer señales de estafa antes de depositar", labelEn: "Recognize scam warning signs before depositing" },
    ],
  },
] as const;

export function EditorialLinks({ path, en }: { path: string; en: boolean }) {
  const groups = EDITORIAL_GROUPS.filter((group) => group.pages.some((page) => page.es === path || page.en === path));
  if (!groups.length) return null;
  return <aside aria-label={en ? "Related guides and articles" : "Guías y artículos relacionados"} className="mt-8 space-y-6 border-t border-border pt-6 text-sm leading-6 text-muted-foreground">
    {groups.map((group) => <section key={group.es}>
      <h2 className="mb-2 font-display text-lg font-semibold text-foreground">{en ? group.en : group.es}</h2>
      <p>{en ? group.introEn : group.introEs}</p>
      <ul className="mt-2 space-y-1">
        {group.pages.filter((page) => page.es !== path && page.en !== path).map((page) => <li key={page.es}>
          <Link to={en ? page.en : page.es} className="inline-flex min-h-11 items-center py-2 font-medium text-primary underline underline-offset-4">{en ? page.labelEn : page.labelEs}</Link>
        </li>)}
      </ul>
    </section>)}
  </aside>;
}