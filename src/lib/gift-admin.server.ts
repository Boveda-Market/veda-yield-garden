/** Server-side gate while gifts are in private testing: only the owner's Privy account may create, fund or cancel. */
const APP_ID = "cmw6ftcf900ge0hl0jyw3rc75";
export const GIFT_ADMIN_EMAIL = "locbassman@gmail.com";
const allowed = new Map<string, number>();

export async function assertGiftAdmin(privyUserId: string): Promise<void> {
  const at = allowed.get(privyUserId);
  if (at && Date.now() - at < 5 * 60_000) return;
  const secret = process.env["PRIVY_APP_SECRET"];
  if (!secret) throw new Error("gift admin configuration");
  const res = await fetch(`https://api.privy.io/v1/users/${encodeURIComponent(privyUserId)}`, {
    headers: { Authorization: `Basic ${btoa(`${APP_ID}:${secret}`)}`, "privy-app-id": APP_ID },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error("gift admin lookup");
  const body = (await res.json()) as { linked_accounts?: { type?: string; address?: string; email?: string }[] };
  const ok = (body.linked_accounts ?? []).some((a) => (a.type === "email" ? a.address : a.type === "google_oauth" ? a.email : undefined)?.trim().toLowerCase() === GIFT_ADMIN_EMAIL);
  if (!ok) throw new Error("gifts are in private testing");
  allowed.set(privyUserId, Date.now());
}
