import { useEffect, useState } from "react";
import { ClientOnly, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Gift, Loader2, Mail } from "lucide-react";
import { HostedSession } from "@/components/session-host";
import { GoogleButton } from "@/components/google-button";
import { Button } from "@/components/ui/button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useT } from "@/lib/i18n";
import { saveResumeDeposit } from "@/lib/resume-deposit";
import { confirmVaultGiftClaim, getVaultGiftByToken, prepareVaultGiftClaim } from "@/lib/vault-gifts.functions";
import type { PublicVaultGift } from "@/lib/vault-gifts";
import trumpLogo from "@/assets/trump-logo.png";

const TOKEN_KEY = "boveda:gift-claim-token";
const TOKEN_RE = /^[A-Za-z0-9_-]{43,128}$/;
const usd = (micro: string) => `$${(Number(micro) / 1e6).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The secret lives in the #hash (never sent to servers by the browser); kept for the session so a Google return still finds it. */
function readToken(): string | null {
  const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("c");
  try {
    if (fromHash && TOKEN_RE.test(fromHash)) { sessionStorage.setItem(TOKEN_KEY, fromHash); return fromHash; }
    const saved = sessionStorage.getItem(TOKEN_KEY);
    return saved && TOKEN_RE.test(saved) ? saved : null;
  } catch { return fromHash && TOKEN_RE.test(fromHash) ? fromHash : null; }
}

export function GiftClaimPage() {
  const t = useT();
  const loading = <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground"><Loader2 className="animate-spin motion-reduce:animate-none" size={16} />{t("Abriendo tu regalo…")}</p>;
  return <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8">
    <ClientOnly fallback={loading}><HostedSession fallback={loading}><ClaimFlow /></HostedSession></ClientOnly>
  </main>;
}

function ClaimFlow() {
  const t = useT();
  const navigate = useNavigate();
  const session = useBovedaSession();
  const lookup = useServerFn(getVaultGiftByToken), prepare = useServerFn(prepareVaultGiftClaim), confirm = useServerFn(confirmVaultGiftClaim);
  const [token] = useState(readToken);
  const [gift, setGift] = useState<PublicVaultGift | null>(null);
  const [opened, setOpened] = useState(false);
  const [busy, setBusy] = useState<"idle" | "signing" | "confirming" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) { setGift({ state: "unavailable", vaultId: "", amountMicro: "0", message: "", senderName: "" }); return; }
    lookup({ data: { token } }).then(setGift, () => setError(t("No pudimos abrir el regalo. Inténtalo de nuevo.")));
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  async function claim() {
    if (!token || !session.walletAddress || busy !== "idle") return;
    setError(null); setBusy("signing");
    try {
      const prepared = await prepare({ data: { token, wallet: session.walletAddress } });
      const signature = await session.signAndSend(Uint8Array.from(prepared.transaction));
      setBusy("confirming");
      for (let i = 0; i < 40; i++) {
        const receipt = await confirm({ data: { token, signature } });
        if (receipt.state === "confirmed") {
          setBusy("done");
          try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
          // Billetera opens the normal deposit card for this vault once the gifted dollars show up.
          saveResumeDeposit({ vaultId: prepared.vaultId, amount: (Number(prepared.amountMicro) / 1e6).toString(), baseline: prepared.baselineMicro });
          await wait(1200);
          void navigate({ to: "/wallet" });
          return;
        }
        if (receipt.state !== "pending") throw new Error(receipt.state);
        await wait(2500);
      }
      throw new Error("timeout");
    } catch {
      setBusy("idle");
      setError(t("No se pudo reclamar el regalo. No se movió dinero. Inténtalo de nuevo."));
      if (token) lookup({ data: { token } }).then(setGift, () => {});
    }
  }

  if (!gift) return error ? <p role="alert" className="text-center text-sm text-destructive">{error}</p> : <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground"><Loader2 className="animate-spin motion-reduce:animate-none" size={16} />{t("Abriendo tu regalo…")}</p>;

  if (gift.state === "unavailable" || gift.state === "cancelled" || (gift.state === "claimed" && busy !== "done")) {
    const text = gift.state === "cancelled" ? t("Quien lo envió canceló este regalo y recuperó sus fondos.") : gift.state === "claimed" ? t("Este regalo ya fue reclamado.") : t("Este enlace de regalo no es válido.");
    return <section className="rounded-lg border border-border bg-card p-6 text-center">
      <Gift aria-hidden className="mx-auto text-muted-foreground" size={32} />
      <h1 className="mt-3 font-display text-xl font-bold">{text}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("Puedes conocer Bóveda Market y abrir tu propia Bóveda cuando quieras.")}</p>
      <Button asChild className="mt-5 w-full"><Link to="/">{t("Conocer Bóveda Market")}</Link></Button>
    </section>;
  }

  const vaultName = t(gift.vaultId === "trump" ? "Bóveda TRUMP" : "Bóveda Bitcoin");
  const from = gift.senderName || t("Un amigo");
  return <section className="flex flex-col gap-5">
    <button type="button" onClick={() => setOpened(true)} aria-expanded={opened} aria-label={opened ? vaultName : t("Abrir mi regalo")}
      className="gift-banner relative isolate overflow-hidden rounded-lg border border-gift-gold/60 p-6 text-center text-gift-foreground">
      <span aria-hidden className={`gift-banner-seal mx-auto grid size-16 place-items-center rounded-full border border-gift-gold/40 text-gift-gold transition-transform duration-500 motion-reduce:transition-none ${opened ? "scale-75" : "motion-safe:animate-pulse"}`}><Gift className="!size-8" strokeWidth={1.5} /></span>
      <span className="mt-3 block text-sm text-gift-muted">{t("{name} te envió un regalo", { name: from })}</span>
      {opened ? <span className="block motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95">
        <span className="mt-2 block font-display text-5xl font-extrabold tabular-nums">{usd(gift.amountMicro)}</span>
        <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gift-gold"><img src={gift.vaultId === "trump" ? trumpLogo : "/tokens/btc.svg"} alt="" width={18} height={18} />{vaultName}</span>
        <span className="mt-3 block break-words text-base leading-6">{gift.message.trim() || t(gift.vaultId === "trump" ? "Un comienzo en TRUMP." : "Un comienzo en Bitcoin.")}</span>
      </span> : <span className="mt-3 block font-display text-2xl font-extrabold">{t("Toca para abrir")}</span>}
    </button>

    {opened && <div className="flex flex-col gap-3">
      {busy === "done" ? <p role="status" className="rounded-lg border border-primary/40 bg-primary/10 p-4 text-center text-sm font-semibold">{t("¡Regalo reclamado! Abriendo tu Bóveda…")}</p>
      : !session.authenticated ? <>
        <p className="text-center text-sm text-muted-foreground">{t("Crea tu cuenta gratis en segundos para recibirlo. No pagas nada.")}</p>
        <GoogleButton className="h-12 w-full" disabled={!session.ready} onClick={() => session.login("google")}>{t("Reclamar con Google")}</GoogleButton>
        <Button variant="ghost" disabled={!session.ready} onClick={() => session.login("email")}><Mail aria-hidden />{t("Usar mi correo")}</Button>
      </> : !session.walletAddress ? <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="animate-spin motion-reduce:animate-none" size={16} />{t("Preparando tu billetera…")}</p>
      : session.tradeBlock ? <p className="text-center text-sm text-muted-foreground">{t("Entra con tu cuenta de Google o correo para reclamar este regalo.")}</p>
      : gift.state === "claiming" && busy === "idle" ? <p className="text-center text-sm text-muted-foreground">{t("Este regalo se está reclamando. Vuelve a intentarlo en unos minutos.")}</p>
      : <>
        <Button size="lg" className="h-12 w-full text-base" disabled={busy !== "idle"} onClick={claim}>
          {busy === "idle" ? t("Reclamar mis {amount}", { amount: usd(gift.amountMicro) }) : <><Loader2 className="animate-spin motion-reduce:animate-none" />{t(busy === "signing" ? "Autorizando…" : "Confirmando…")}</>}
        </Button>
        <p className="text-center text-xs text-muted-foreground">{t("Gratis para ti: la reserva de operaciones ya viene pagada.")}</p>
      </>}
      {error && <p role="alert" className="text-center text-sm text-destructive">{error}</p>}
    </div>}
  </section>;
}
