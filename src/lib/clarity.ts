/** Public project ID only; no identifiers or account data are sent to Clarity. */
export const CLARITY_PROJECT_ID = "zp2d9y7niz";
export function clarityAllowedPath(path: string) {
  return !/^\/(admin|cuenta|seguridad|acceso|actividad|notificaciones)(\/|$)/.test(path) && path !== "/en/sign-in";
}
declare global { interface Window { clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] } } }