import { useEffect, useRef, useState } from "react";
import { ClientOnly, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Gift, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { HostedSession } from "@/components/session-host";
import { GiftClaimCard, GiftClaimReceipt } from "@/components/gift-claim-card";
import { Button } from "@/components/ui/button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useT } from "@/lib/i18n";
import { activateGift, GiftActivationError, giftAmountText, type GiftActivationJournal, type GiftActivationPhase } from "@/lib/gift-activation";
import { pilotDepositStatus, preparePilotDeposit } from "@/lib/pilot-deposit.functions";
import { confirmVaultGiftClaim, getVaultGiftByToken, prepareVaultGiftClaim } from "@/lib/vault-gifts.functions";
import type { PublicVaultGift } from "@/lib/vault-gifts";


const TOKEN_KEY = "boveda:gift-claim-token";
const AUTO_KEY = "boveda:gift-auto-activate";
const AUTO_MS = 10 * 60 * 1000;
const TOKEN_RE = /^[A-Za-z0-9_-]{43,128}$/;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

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
  const prepareDeposit = useServerFn(preparePilotDeposit), confirmDeposit = useServerFn(pilotDepositStatus);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<"idle" | GiftActivationPhase>("idle");
  const [journal, setJournal] = useState<GiftActivationJournal | null>(null);
  const [running, setRunning] = useState(false);
  const runningRef = useRef(false);
  const [uncertain, setUncertain] = useState(false);
  const key = token && session.walletAddress ? `boveda:gift-activation:${session.walletAddress}:${token}` : null;
  useEffect(() => {
    setJournal(null);
    if (!key) return;
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (!saved || typeof saved !== "object") return;
      const j = saved as GiftActivationJournal;
      if (j.wallet !== session.walletAddress || !["btc", "trump"].includes(j.vaultId) || !/^\d+$/.test(j.amountMicro)) return;
      // Stored progress never proves confirmation: check both signatures again on resuming.
      setJournal({ ...j, claimConfirmed: false, depositConfirmed: false });
    } catch { /* No saved progress. */ }
  }, [key, session.walletAddress]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) { setGift({ state: "unavailable", vaultId: "", amountMicro: "0", message: "", senderName: "" }); return; }
    lookup({ data: { token } }).then(setGift, () => setError(t("No pudimos abrir el regalo. Inténtalo de nuevo.")));
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  async function claim() {
    if (!token || !gift || !session.walletAddress || !key || runningRef.current || session.tradeBlock) return;
    runningRef.current = true;
    setError(null); setRunning(true);
    let progress: GiftActivationJournal = journal ?? { wallet: session.walletAddress, vaultId: gift.vaultId, amountMicro: gift.amountMicro };
    try {
      // A just-created account can take a moment to register its wallet: retry a failed preparation
      // silently (never after a claim was signed) before showing the retry message.
      const run = () => activateGift(progress, {
        prepareClaim: () => prepare({ data: { token, wallet: progress.wallet } }),
        confirmClaim: signature => confirm({ data: { token, signature } }),
        prepareDeposit: (amount, vaultId, position) => {
          if (vaultId !== "btc" && vaultId !== "trump") throw new Error("Unsupported gift vault");
          return prepareDeposit({ data: { wallet: progress.wallet, vaultId, amount, ...(position ? { position } : {}) } });
        },
        confirmDeposit: signature => confirmDeposit({ data: { signature } }),
        sign: bytes => session.signAndSend(bytes),
        save: next => { sessionStorage.setItem(key, JSON.stringify(next)); setJournal(next); progress = next; },
        phase: setBusy,
        wait: () => wait(2500),
      });
      let result: GiftActivationJournal;
      try { result = await run(); } catch (first) {
        if (!(first instanceof GiftActivationError && first.kind === "claim" && !progress.claimSignature)) throw first;
        setBusy("claim"); await wait(2500);
        result = await run();
      }
      setJournal(result);
      for (const name of ["real-solana", "my-wallet", "my-wallet-tokens", "meteora-history"]) void queryClient.invalidateQueries({ queryKey: [name, progress.wallet] });
    } catch (cause) {
      setBusy("idle");
      const kind = cause instanceof GiftActivationError ? cause.kind : progress.claimConfirmed ? "deposit" : "pending";
      setUncertain(kind === "uncertain");
      setError(t(kind === "uncertain" ? "No pudimos verificar la última autorización. Revisa tu Billetera antes de volver a depositar."
        : kind === "pending" ? "Seguimos verificando la operación. Continuar revisa su estado sin repetir el envío."
        : progress.claimConfirmed ? "Tu regalo ya está en tu Billetera. No se pudo activar la Bóveda; puedes continuar desde aquí."
        : "No se completó el reclamo. Puedes continuar para intentarlo de nuevo."));
    } finally { runningRef.current = false; setRunning(false); }
  }

  // One tap: signing in from this page (Google or email) is the authorization to receive and activate the gift.
  useEffect(() => {
    if (!token || !gift || !session.authenticated || !session.walletAddress || session.creatingWallet || session.tradeBlock || running || error || uncertain) return;
    if (!(gift.state === "pending" || journal?.claimSignature) || busy === "done") return;
    let at = 0;
    try { const saved = JSON.parse(sessionStorage.getItem(AUTO_KEY) ?? "null") as { token?: string; at?: number } | null; if (saved?.token === token) at = Number(saved.at) || 0; } catch { /* none */ }
    if (!at || Date.now() - at > AUTO_MS) return;
    try { sessionStorage.removeItem(AUTO_KEY); } catch { /* ignore */ }
    void claim();
  }, [token, gift, session.authenticated, session.walletAddress, session.creatingWallet, session.tradeBlock, running, error, uncertain, journal, busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const armAuto = () => { try { if (token) sessionStorage.setItem(AUTO_KEY, JSON.stringify({ token, at: Date.now() })); } catch { /* ignore */ } };

  if (!gift) return error ? <p role="alert" className="text-center text-sm text-destructive">{error}</p> : <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground"><Loader2 className="animate-spin motion-reduce:animate-none" size={16} />{t("Abriendo tu regalo…")}</p>;

  if (gift.state === "unavailable" || gift.state === "cancelled" || (gift.state === "claimed" && busy !== "done" && !journal?.claimSignature)) {
    const text = gift.state === "cancelled" ? t("Quien lo envió canceló este regalo y recuperó sus fondos.") : gift.state === "claimed" ? t("Este regalo ya fue reclamado.") : t("Este enlace de regalo no es válido.");
    return <section className="rounded-lg border border-border bg-card p-6 text-center">
      <Gift aria-hidden className="mx-auto text-muted-foreground" size={32} />
      <h1 className="mt-3 font-display text-xl font-bold">{text}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("Puedes conocer Bóveda Market y abrir tu propia Bóveda cuando quieras.")}</p>
      <Button asChild className="mt-5 w-full"><Link to="/">{t("Conocer Bóveda Market")}</Link></Button>
    </section>;
  }

  if (busy === "done" && journal?.depositSignature) return <GiftClaimReceipt
    signature={journal.depositSignature} amount={giftAmountText(journal.amountMicro)} vaultId={journal.vaultId}
    onClose={() => { if (key) sessionStorage.removeItem(key); sessionStorage.removeItem(TOKEN_KEY); }}
  />;
  const shownGift = journal?.claimSignature && gift.state === "claimed" ? { ...gift, vaultId: journal.vaultId, amountMicro: journal.amountMicro } : gift;
  return <GiftClaimCard gift={shownGift} authenticated={session.authenticated} ready={session.ready}
    canActivate={!!session.walletAddress && !session.tradeBlock && !running && !uncertain && (gift.state === "pending" || !!journal?.claimSignature)}
    phase={busy === "claim" || busy === "deposit" ? busy : "idle"} error={error}
    onGoogle={() => { armAuto(); session.login("google"); }} onEmail={() => { armAuto(); session.login("email"); }}
    onActivate={() => void claim()} onWallet={() => void navigate({ to: "/wallet" })} />;
}
