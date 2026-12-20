export type Vault = {
  id: string;
  name: string;
  pair: string;
  pool: string;
  apy: number; // estimated annual %, illustrative
  risk: "Medio" | "Alto" | "Muy alto";
  blurb: string;
  /** Bold label shown instead of the plain risk chip (high-octane vaults). */
  badge?: string;
  /** Fine print shown under the blurb. */
  note?: string;
  /** Official token links (website, GMGN chart). */
  links?: { web: string; gmgn: string };
};

export const VAULTS: Vault[] = [
  { id: "sol", name: "Bóveda SOL", pair: "SOL/USDC", pool: "8Pm2kZpnxD3hoMmt4bjStX2Pw2Z9abpbHzZxMPqxPmie", apy: 18.4, risk: "Medio", blurb: "Gana intereses por intercambios entre SOL y USDC. Intereses constantes con riesgo medio." },
  { id: "gta6", name: "Bóveda GTA6", pair: "GTA6/USDC", pool: "99bL7ZdcQxcrkdJDKGoGpAhqZUMYEHzhMvtNadiZJpE8", apy: 0, risk: "Muy alto", badge: "⚡ Alto Octanaje · Rango Activo", blurb: "Intereses brutales impulsados por el volumen de GTA6. Tu dinero trabaja concentrado en la zona caliente de intercambio: mientras el precio esté en rango, cosechas a máxima velocidad. Si el mercado se mueve fuerte, el piloto automático rebalancea y reinvierte tus ganancias para mantenerte en la jugada.", note: "Moneda comunitaria de alta volatilidad sin vínculo con Rockstar Games.", links: { web: "https://stonkfun.xyz/token/4kjruqGHDsSqkMdFfCjV7Vb62HPFhtXyWc2t6JpQzDnz", gmgn: "https://gmgn.ai/sol/token/bvdapp_4kjruqGHDsSqkMdFfCjV7Vb62HPFhtXyWc2t6JpQzDnz" } },
  { id: "dcty", name: "Bóveda DCTY", pair: "DCTY/USDC", pool: "F7jNbQWivmiBDjzHDxQq32oWLW6cju4CdGyVw9RZV6tX", apy: 0, risk: "Muy alto", badge: "⚡ Alto Octanaje · Rango Activo", blurb: "Intereses brutales impulsados por el volumen de DacityCoin, la cripto que viste en GTA 6. Tu dinero trabaja concentrado en la zona caliente de intercambio: mientras el precio esté en rango, cosechas a máxima velocidad. Si el mercado se mueve fuerte, el piloto automático rebalancea y reinvierte tus ganancias para mantenerte en la jugada.", note: "Moneda comunitaria independiente de alta volatilidad, sin vínculo con Rockstar Games ni Take-Two Interactive.", links: { web: "https://dcty.xyz/", gmgn: "https://gmgn.ai/sol/token/bvdapp_9hjBLBrc7WZW2H8UQvBAvG5WiTZotXUv2Bdcn4f4pump" } },
  { id: "trump", name: "Bóveda TRUMP", pair: "TRUMP/USDC", pool: "3C5YE97HADPDxZehYq9Cis8AXr9aNyrUsczKzE1nDbW9", apy: 0, risk: "Muy alto", badge: "⚡ Alto Octanaje · Rango Activo", blurb: "Intereses impulsados por el volumen de la moneda OFFICIAL TRUMP, una de las más negociadas del mercado. Tu dinero trabaja concentrado en la zona caliente de intercambio: mientras el precio esté en rango, cosechas a máxima velocidad. Si el mercado se mueve fuerte, el piloto automático rebalancea y reinvierte tus ganancias para mantenerte en la jugada.", note: "Moneda meme de alta volatilidad; su precio puede subir o bajar con fuerza en minutos.", links: { web: "https://gettrumpmemes.com/", gmgn: "https://gmgn.ai/sol/token/bvdapp_6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN" } },
  { id: "btc", name: "Bóveda Bitcoin", pair: "cbBTC/USDC", pool: "7ubS3GccjhQY99AYNKXjNJqnXjaokEdfdV915xnCb96r", apy: 0, risk: "Alto", badge: "Bitcoin · Rango Activo", blurb: "Intereses impulsados por el volumen de Bitcoin, la moneda digital original y la más negociada del mundo. Tu dinero trabaja concentrado en la zona más activa de intercambio: mientras el precio esté en rango, cosechas a máxima velocidad. Si el mercado se mueve fuerte, el piloto automático rebalancea y reinvierte tus ganancias para mantenerte en la jugada.", note: "Usa Bitcoin de Coinbase (cbBTC), respaldado 1:1 por bitcoin real. Su precio puede subir o bajar con fuerza.", links: { web: "https://bitcoin.org/es/", gmgn: "https://gmgn.ai/sol/token/bvdapp_cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij" } },
  { id: "met", name: "Bóveda MET", pair: "MET/USDC", pool: "BnztueWcXv93mgW7yJe8WYpnCxpz34nujPhfjQT6SLu1", apy: 34.2, risk: "Alto", blurb: "Más intereses por intereses con exposición a MET. Mayor volatilidad y riesgo alto." },
];

/**
 * Pilot vaults: never in VAULTS, so they stay out of the public catalog, home, sitemap, agents API and announcements.
 * Screens add them for an operator session or for someone who received one as a confirmed gift (pilotVaultVisible); the server refuses every operation and read for any other wallet.
 */
export const OPERATOR_PILOT_VAULTS: Vault[] = [
  { id: "nvda", name: "Bóveda NVIDIA", pair: "NVDAx/USDC", pool: "8Xx3VeN92DsZksHs2nXMiJUcR5JBofqmbXqacoeUTj2g", apy: 0, risk: "Alto", badge: "🎁 Exclusiva de regalo · Rango Activo", blurb: "Intereses impulsados por el volumen de NVDAx, la acción tokenizada de NVIDIA que se intercambia las 24 horas, incluso cuando Wall Street está cerrado. Tu dinero trabaja concentrado en la zona más activa de intercambio: mientras el precio esté en rango, cosechas a máxima velocidad. Si el mercado se mueve fuerte, el piloto automático rebalancea y reinvierte tus ganancias para mantenerte en la jugada.", note: "Bóveda exclusiva: por ahora solo se abre con una tarjeta de regalo. NVDAx es una acción tokenizada de xStocks (Backed); su emisor puede pausar o congelar la moneda y su precio sigue al de la acción de NVIDIA.", links: { web: "https://xstocks.fi/", gmgn: "https://gmgn.ai/sol/token/bvdapp_Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh" } },
];
export const isPilotVaultCard = (id: string) => OPERATOR_PILOT_VAULTS.some((v) => v.id === id);
/** A pilot joins someone's Bóvedas list for an operator session, when their wallet read says they may open it (confirmed gift), or when they already hold it. */
export const pilotVaultVisible = (id: string, operatorSession: boolean, wallet: { positions: { vaultId: string }[]; pilotVaults?: string[] } | null | undefined) =>
  operatorSession || !!wallet?.pilotVaults?.includes(id) || !!wallet?.positions.some((p) => p.vaultId === id);
/** Public vaults plus operator pilots: only for resolving a vault the person already holds or was shown. */
export const ALL_VAULTS: Vault[] = [...VAULTS, ...OPERATOR_PILOT_VAULTS];
export const findVault = (id: string | null | undefined) => ALL_VAULTS.find((v) => v.id === id);

/**
 * Display order of the vault buttons: Bitcoin and TRUMP first, side by side,
 * then the rest. Keep in sync with the vaults below.
 */
export const VAULT_DISPLAY_ORDER = ["btc", "trump", "gta6", "dcty", "sol", "met"];
/** Position of a vault in VAULT_DISPLAY_ORDER; unknown vaults go last. */
export const vaultRank = (id: string) => {
  const i = VAULT_DISPLAY_ORDER.indexOf(id);
  return i < 0 ? VAULT_DISPLAY_ORDER.length : i;
};

export type Position = { id: string; vaultId: string; principal: number; openedAt: number; claimed: number };

/** Accrued fees in USDC since opening, minus what was already harvested. */
export function accrued(p: Position, apy: number, now: number) {
  const years = Math.max(0, now - p.openedAt) / (365 * 24 * 3600 * 1000);
  return Math.max(0, p.principal * (apy / 100) * years - p.claimed);
}
