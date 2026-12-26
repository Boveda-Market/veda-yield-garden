/** Device-only navigation preference; never identity, permissions or financial state. */
export const ORIGIN_HOME_KEY = "boveda:origin-home:v1";
export const ORIGIN_HOME_TTL = 24 * 60 * 60_000;
export const ORIGIN_HOME_PATHS = [
  "/", "/en", "/alcancia-digital", "/en/digital-piggy-bank", "/paracaidas-financiero", "/en/financial-parachute",
  "/ahorro-bitcoin", "/en/bitcoin-savings", "/clasica", "/en/clasica", "/gta6", "/en/gta6", "/trump", "/en/trump",
  "/doble-o-nada", "/en/doble-o-nada", "/sin-ansiedad", "/en/sin-ansiedad", "/bitcoin", "/en/bitcoin",
  "/bovedas-inteligentes", "/en/smart-vaults", "/trae-tus-monedas", "/en/bring-your-coins", "/interes-compuesto", "/en/compound-interest",
  "/intereses-tuyos", "/en/your-interest", "/gana-dinero", "/en/make-money", "/reserva-bitcoin", "/en/bitcoin-reserve",
  "/reserva-privada", "/en/private-reserve", "/reserva-accesible", "/en/accessible-reserve", "/regala-bitcoin", "/en/gift-bitcoin",
  "/bitcoin-coinbase", "/en/coinbase-bitcoin",
  "/consultoria-web", "/en/web-consulting",
] as const;
export type OriginHomePath = (typeof ORIGIN_HOME_PATHS)[number];
export type OriginHome = { path: OriginHomePath; at: number };
export const normalizeHomePath = (path: string) => path === "/" ? path : path.replace(/\/+$/, "");
export function isOriginHomePath(path: string): path is OriginHomePath {
  return (ORIGIN_HOME_PATHS as readonly string[]).includes(path);
}
export function parseOriginHome(raw: string | null, now = Date.now()): OriginHome | null {
  try {
    const v: unknown = JSON.parse(raw ?? "null");
    if (!v || typeof v !== "object") return null;
    const d = v as Record<string, unknown>;
    const path = d["path"], at = d["at"];
    return typeof path === "string" && isOriginHomePath(path) && typeof at === "number" && Number.isFinite(at) && at >= 0 && at <= now && now - at < ORIGIN_HOME_TTL ? { path, at } : null;
  } catch { return null; }
}
export function resolveOriginHome(raw: string | null, pathname: string, direct: boolean, now = Date.now()): OriginHome | null {
  const previous = parseOriginHome(raw, now), path = normalizeHomePath(pathname);
  return isOriginHomePath(path) && (direct || !previous) ? { path, at: now } : previous;
}
let fallback: string | null = null;
const listeners = new Set<() => void>();
function readRaw() {
  try { return localStorage.getItem(ORIGIN_HOME_KEY); } catch { return fallback; }
}
export function originHomeSnapshot(): OriginHomePath | null {
  return parseOriginHome(readRaw())?.path ?? null;
}
export function rememberOriginHome(path: string, direct = false) {
  const next = resolveOriginHome(readRaw(), path, direct);
  if (!next) return;
  fallback = JSON.stringify(next);
  try { localStorage.setItem(ORIGIN_HOME_KEY, fallback); } catch { /* This tab still remembers when storage is blocked. */ }
  listeners.forEach((fn) => fn());
}
export function subscribeOriginHome(fn: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const sync = () => {
    clearTimeout(timer);
    const current = parseOriginHome(readRaw());
    if (current) timer = setTimeout(sync, Math.max(1, current.at + ORIGIN_HOME_TTL - Date.now()));
    fn();
  };
  listeners.add(sync);
  sync();
  const changed = (e: StorageEvent) => { if (!e.key || e.key === ORIGIN_HOME_KEY) sync(); };
  window.addEventListener("storage", changed);
  return () => { clearTimeout(timer); listeners.delete(sync); window.removeEventListener("storage", changed); };
}
