/** Home headlines. "/" rotates them by weight; each one also has its own address (HERO_SLUGS) for campaigns. */
export const HERO_VARIANTS: readonly { title: string; sub: string; theme?: "gta6" | "doble" | "trump" | "calm" | "bitcoin" | "smart" | "own" | "compound" | "btcsave" | "bold" }[] = [
  { title: "Gana en las subidas y en las bajadas, sin la ansiedad de holdear.", sub: "Deposita dólares en una bóveda y cobra intereses de cada compra y venta del mercado. Sin comprar monedas una por una ni vigilar gráficas: el Piloto Automático se encarga. $0 por depositar y retiras cuando quieras." },
  { title: "Hold GTA6 Coin, gana intereses", sub: "Abrimos una posición de liquidez concentrada. El Piloto Automático la mantiene en rango, rebalancea y hace auto-compound por ti.", theme: "gta6" },
  { title: "Bóveda Trump Coin: liquidez en uno de los mercados más activos.", sub: "Trump Coin mueve volumen las 24 horas. Suba o baje, la bóveda convierte esa actividad en intereses estimados en dólares, con retiro en cualquier momento.", theme: "trump" },
  { title: "Doble o Nada: mercados de predicción en tiempo real.", sub: "Rondas de 5 minutos, 15 minutos y 4 horas sobre Bitcoin, Ethereum y Solana. Se participa en dólares, sin comprar la moneda, y cada ronda se resuelve de forma automática y transparente.", theme: "doble" },
  { title: "Abre tu bóveda y olvídate de las gráficas.", sub: "Comprar y holdear cripto da ansiedad. En Bóveda la volatilidad te paga: cada subida y cada bajada deja intereses, y el Piloto Automático se encarga del resto.", theme: "calm" },
  { title: "Ya conoces Bitcoin. Ahora haz que te pague intereses.", sub: "Sin comprar monedas raras ni saber de cripto. Empiezas con dólares digitales y el sistema arma tu Bóveda Bitcoin en un toque.", theme: "bitcoin" },
  { title: "Olvídate de calcular rangos y rebalancear a mano en Meteora u Orca.", sub: "Pon tus dólares digitales a aportar liquidez en bóvedas públicas de alto volumen. Bóveda Market arma tu bóveda inteligente en un toque y el Piloto Automático rebalancea y cobra tus comisiones 24/7.", theme: "smart" },
  { title: "¿Tus monedas están paradas en tu billetera? Pon el Piloto Automático a trabajar.", sub: "Trae tu propio SOL, dólares o monedas desde cualquier billetera o exchange. Bóveda Market las conecta con la liquidez de bóvedas públicas y el Piloto Automático rebalancea y cobra comisiones por ti 24/7.", theme: "own" },
  { title: "Haz que tus intereses generen más intereses.", sub: "Los intereses nacen de los intercambios en pools públicos. Bóveda Market es solo la interfaz que te conecta y automatiza la reinversión con el Piloto Automático.", theme: "compound" },
  { title: "Ahorra Bitcoin y los intereses son tuyos.", sub: "Tu Bóveda Bitcoin cobra comisiones de cada compra y venta del mercado y los intereses van directo a tu propia billetera. Empiezas con dólares digitales y retiras cuando quieras.", theme: "btcsave" },
  { title: "Genera intereses en dólares sin hacer trading.", sub: "Pon tus dólares digitales a trabajar en el mercado cripto desde tu celular. Bóveda Market conecta tu depósito con bóvedas públicas y automatiza su gestión, sin que tengas que comprar y vender a mano. Los intereses dependen de la actividad del mercado.", theme: "bold" },
];

/** Own address of each home version (same order as HERO_VARIANTS). */
export const HERO_SLUGS = ["clasica", "gta6", "trump", "doble-o-nada", "sin-ansiedad", "bitcoin", "bovedas-inteligentes", "trae-tus-monedas", "interes-compuesto", "intereses-tuyos", "gana-dinero"] as const;
export type HeroSlug = (typeof HERO_SLUGS)[number];
export const heroIndex = (slug: HeroSlug) => HERO_SLUGS.indexOf(slug);

/** Old campaign links (/?v=N): the address that replaces them, keeping other query params (e.g. ?ref=). Null when nothing to redirect. */
export function legacyHeroRedirect(searchStr: string): string | null {
  const q = new URLSearchParams(searchStr);
  const v = q.get("v");
  if (v === null) return null;
  q.delete("v");
  const slug = /^\d+$/.test(v) ? HERO_SLUGS[Number(v)] : undefined;
  const rest = q.toString();
  return `/${slug ?? ""}${rest ? `?${rest}` : ""}`;
}

/** Index of the GTA6 launch variant and the share of new visitors who see it. */
export const GTA6_HERO = HERO_VARIANTS.findIndex((v) => v.theme === "gta6");
export const GTA6_HEROES = HERO_VARIANTS.map((v, i) => (v.theme === "gta6" ? i : -1)).filter((i) => i >= 0);
export const GTA6_HERO_SHARE = 1 / 3;

export const HERO_KEY = "boveda-hero-v";

/** Bitcoin, Trump, GTA6 and Bitcoin savings rotate equally; other campaigns stay available at their own addresses. */
const ROTATION = new Set(["bitcoin", "trump", "gta6", "btcsave"]);
export const HERO_WEIGHTS: readonly number[] = HERO_VARIANTS.map((v) => v.theme && ROTATION.has(v.theme) ? 1 / ROTATION.size : 0);

/** Pick a variant for "/": forced value wins, then the saved one (if still in rotation), else weighted random. */
export function pickHeroVariant(forced: string | null, saved: string | null, rand: number): number {
  const n = HERO_VARIANTS.length;
  const ok = (s: string | null) => s !== null && /^\d+$/.test(s) && Number(s) < n;
  if (ok(forced)) return Number(forced);
  if (ok(saved) && (HERO_WEIGHTS[Number(saved)] ?? 0) > 0) return Number(saved);
  let acc = 0;
  for (let i = 0; i < n; i++) { acc += HERO_WEIGHTS[i] ?? 0; if (rand < acc) return i; }
  return heroIndex("bitcoin");
}

/** Preview host or a forced link: show the full landing (no returning-user shortcut) so variants can be reviewed. */
export function isHeroReview(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return h.includes("id-preview") || h === "localhost" || new URLSearchParams(window.location.search).has("v");
}
