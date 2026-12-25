/** Home headlines. Every version has its own address; the main page shows the fixed approved version. */
export type HeroTheme = "gta6" | "doble" | "trump" | "calm" | "bitcoin" | "smart" | "own" | "compound" | "btcsave" | "bold" | "reserve" | "private" | "accessible" | "gift";
export type HeroVariant = { title: string; sub: string; theme?: HeroTheme; cta?: string };

export const HERO_VARIANTS: readonly HeroVariant[] = [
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
  { title: "Genera intereses en dólares sin hacer trading.", sub: "Conviértete en proveedor de liquidez con un solo clic. Genera comisiones en cada intercambio y acumula valor con el mercado.", theme: "bold" },
  { title: "Crea tu propia reserva de Bitcoin.", sub: "Los gobiernos y corporaciones acumulan Bitcoin. Con Bóveda Market utilizamos Bitcoin de Coinbase para activar tu reserva personal desde $20 en dólares digitales (USDC): totalmente descentralizado y generando intereses con cada movimiento del mercado.", theme: "reserve", cta: "Crear mi reserva personal" },
  { title: "Tu reserva privada de Bitcoin. Sin intermediarios, sin bancos y a tu nombre.", sub: "Protegida por tu propia huella digital y acceso con Google. Empiezas en segundos y retiras cuando quieras.", theme: "private", cta: "Crear mi reserva privada" },
  { title: "No necesitas comprar un Bitcoin entero para tener tu propia reserva estratégica activada.", sub: "Comienza desde $20. Entras con tu correo de Google, añades saldo en dólares y el sistema arma tu reserva privada que genera intereses las 24 horas del día.", theme: "accessible", cta: "Empezar con $20" },
  { title: "Regala una tarjeta digital. Un comienzo en Bitcoin.", sub: "Desde $10 (más costos de red). Añade una dedicatoria y comparte el enlace. Tu ser querido recibe los dólares gratis y después puede activar su reserva, sin descargar nada.", theme: "gift", cta: "Regalar una tarjeta" },
  { title: "Pon a trabajar tu Bitcoin de Coinbase (cbBTC) desde $20.", sub: "Entras con tu email o Google, añades dólares digitales y el sistema prepara tu reserva con cbBTC, respaldado 1:1 por Bitcoin en Coinbase. Si autorizas el piloto automático, hace los ajustes por ti. Intereses variables; puedes perder capital.", theme: "reserve" },
];

/** Own address of each home version (same order as HERO_VARIANTS). Append only: old ?v=N links depend on this order. */
export const HERO_SLUGS = ["clasica", "gta6", "trump", "doble-o-nada", "sin-ansiedad", "bitcoin", "bovedas-inteligentes", "trae-tus-monedas", "interes-compuesto", "intereses-tuyos", "gana-dinero", "reserva-bitcoin", "reserva-privada", "reserva-accesible", "regala-bitcoin", "bitcoin-coinbase"] as const;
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

export const DEFAULT_HERO = heroIndex("reserva-accesible");
export const ROTATING_HOME_SLUGS = ["reserva-accesible"] as const;
export type HomeRotationSlug = (typeof ROTATING_HOME_SLUGS)[number];
export type HomeRotationSource = "rotation" | "direct";
export type HomeRotationState = { slug: HomeRotationSlug; assignedAt: number; engaged: boolean; source: HomeRotationSource };
export const HOME_ROTATION_MS = 30 * 60 * 1000;
export const HERO_KEY = "boveda:home-rotation-v1";
export const HERO_WEIGHTS: readonly number[] = HERO_VARIANTS.map((_, i) => (ROTATING_HOME_SLUGS as readonly string[]).includes(HERO_SLUGS[i] ?? "") ? 1 / ROTATING_HOME_SLUGS.length : 0);

export function isHomeRotationSlug(value: string | undefined): value is HomeRotationSlug {
  return (ROTATING_HOME_SLUGS as readonly string[]).includes(value ?? "");
}

/** Validate stored display state; it is never used for identity, access or financial authorization. */
export function parseHomeRotation(raw: string | null): HomeRotationState | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const candidate = value as Record<string, unknown>;
    const slug = candidate["slug"];
    const assignedAt = candidate["assignedAt"];
    const engaged = candidate["engaged"];
    const source = candidate["source"];
    if (typeof slug !== "string" || !isHomeRotationSlug(slug)) return null;
    if (typeof assignedAt !== "number" || !Number.isFinite(assignedAt) || assignedAt < 0) return null;
    if (typeof engaged !== "boolean" || (source !== "rotation" && source !== "direct")) return null;
    return { slug, assignedAt, engaged, source };
  } catch {
    return null;
  }
}

/** A reload keeps its variant for 30 minutes; after that, an unengaged visit rotates without immediate repetition. */
export function resolveHomeRotation(raw: string | null, now: number, rand: number): HomeRotationState {
  const previous = parseHomeRotation(raw);
  if (previous?.engaged) return previous;
  if (previous && now >= previous.assignedAt && now - previous.assignedAt < HOME_ROTATION_MS) return previous;
  const choices = ROTATING_HOME_SLUGS.filter((slug) => slug !== previous?.slug);
  const position = Math.min(choices.length - 1, Math.max(0, Math.floor(Math.max(0, Math.min(rand, 0.999999999)) * choices.length)));
  return { slug: choices[position] ?? ROTATING_HOME_SLUGS[0], assignedAt: now, engaged: false, source: "rotation" };
}

/** A main action or completed account access pins the selected version on this browser. */
export function engageHomeRotation(raw: string | null, slug: HomeRotationSlug, now: number, source: HomeRotationSource = "direct"): HomeRotationState {
  const previous = parseHomeRotation(raw);
  if (previous?.slug === slug) return { ...previous, engaged: true };
  return { slug, assignedAt: now, engaged: true, source };
}

function readHomeRotation(): string | null {
  try { return localStorage.getItem(HERO_KEY); } catch { return null; }
}
function writeHomeRotation(state: HomeRotationState): void {
  try { localStorage.setItem(HERO_KEY, JSON.stringify(state)); } catch { /* Storage may be blocked; rotation still works for this render. */ }
}

/** Browser-only entry point called after hydration on the rotating home. */
export function selectHomeRotation(now = Date.now(), rand = Math.random()): HomeRotationState {
  const next = resolveHomeRotation(readHomeRotation(), now, rand);
  writeHomeRotation(next);
  return next;
}

export function engageHomeVariant(slug: HomeRotationSlug, source: HomeRotationSource = "direct"): HomeRotationState {
  const next = engageHomeRotation(readHomeRotation(), slug, Date.now(), source);
  writeHomeRotation(next);
  return next;
}

/** Completed account access engages the last assigned variant without creating one on unrelated entry paths. */
export function engageStoredHomeVariant(): { state: HomeRotationState; changed: boolean } | null {
  const previous = parseHomeRotation(readHomeRotation());
  if (!previous) return null;
  const next = { ...previous, engaged: true };
  writeHomeRotation(next);
  return { state: next, changed: !previous.engaged };
}

/** Preview host or a forced link: show the full landing (no returning-user shortcut) so variants can be reviewed. */
export function isHeroReview(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return h.includes("id-preview") || h === "localhost" || new URLSearchParams(window.location.search).has("v");
}
