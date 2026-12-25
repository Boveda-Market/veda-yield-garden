import { useEffect, useRef, useState } from "react";
import { ClientOnly, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Gift, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { HostedSession } from "@/components/session-host";
import { GiftClaimCard, GiftClaimReceipt } from "@/components/gift-claim-card";
import { Button } from "@/components/ui/button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { ActivationSheet, useActivationGate } from "@/components/advanced-activation";
import { useT } from "@/lib/i18n";
import {
  activateGift,
  claimGift,
  GiftActivationError,
  giftAmountText,
  type GiftActivationJournal,
  type GiftActivationPhase,
  type GiftActivationServices,
} from "@/lib/gift-activation";
import { pilotDepositStatus, preparePilotDeposit } from "@/lib/pilot-deposit.functions";
import {
  confirmVaultGiftClaim,
  getVaultGiftByToken,
  prepareVaultGiftClaim,
  resumeVaultGiftClaim,
} from "@/lib/vault-gifts.functions";
import type { PublicVaultGift } from "@/lib/vault-gifts";
import { isGiftVaultId } from "@/lib/gift-vaults";

const TOKEN_KEY = "boveda:gift-claim-token";
const TOKEN_RE = /^[A-Za-z0-9_-]{43,128}$/;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** The secret lives in the #hash (never sent to servers by the browser); kept for the session so a Google return still finds it. */
function readToken(): string | null {
  const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("c");
  try {
    if (fromHash && TOKEN_RE.test(fromHash)) {
      sessionStorage.setItem(TOKEN_KEY, fromHash);
      return fromHash;
    }
    const saved = sessionStorage.getItem(TOKEN_KEY);
    return saved && TOKEN_RE.test(saved) ? saved : null;
  } catch {
    return fromHash && TOKEN_RE.test(fromHash) ? fromHash : null;
  }
}

export function GiftClaimPage() {
  const t = useT();
  const loading = (
    <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
      <Loader2 className="animate-spin motion-reduce:animate-none" size={16} />
      {t("Abriendo tu regalo…")}
    </p>
  );
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8">
      <ClientOnly fallback={loading}>
        <HostedSession fallback={loading}>
          <ClaimFlow />
        </HostedSession>
      </ClientOnly>
    </main>
  );
}

function ClaimFlow() {
  const t = useT();
  const navigate = useNavigate();
  const session = useBovedaSession();
  const lookup = useServerFn(getVaultGiftByToken),
    resume = useServerFn(resumeVaultGiftClaim),
    prepare = useServerFn(prepareVaultGiftClaim),
    confirm = useServerFn(confirmVaultGiftClaim);
  const [token] = useState(readToken);
  const [gift, setGift] = useState<PublicVaultGift | null>(null);
  const prepareDeposit = useServerFn(preparePilotDeposit),
    confirmDeposit = useServerFn(pilotDepositStatus);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<"idle" | GiftActivationPhase>("idle");
  const activation = useActivationGate();
  const [activating, setActivating] = useState(false);
  const [journal, setJournal] = useState<GiftActivationJournal | null>(null);
  const [running, setRunning] = useState(false);
  const runningRef = useRef(false);
  const [uncertain, setUncertain] = useState(false);
  const key =
    token && session.walletAddress
      ? `boveda:gift-activation:${session.walletAddress}:${token}`
      : null;
  useEffect(() => {
    setJournal(null);
    if (!key) return;
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (!saved || typeof saved !== "object") return;
      const j = saved as GiftActivationJournal;
      if (
        j.wallet !== session.walletAddress ||
        !isGiftVaultId(j.vaultId) ||
        !/^\d+$/.test(j.amountMicro)
      )
        return;
      // Stored progress never proves confirmation: check both signatures again on resuming.
      setJournal({ ...j, claimConfirmed: false, depositConfirmed: false });
    } catch {
      /* No saved progress. */
    }
  }, [key, session.walletAddress]);
  const [error, setError] = useState<string | null>(null);
  const [recovery, setRecovery] = useState<{ key: string; allowed: boolean } | null>(null);
  const recoveryKey = key && session.authenticated ? `${session.userId ?? ""}:${key}` : null;

  useEffect(() => {
    if (!token || !key || !recoveryKey || !session.walletAddress || session.tradeBlock) return;
    let cancelled = false;
    const wallet = session.walletAddress;
    setRecovery(null);
    resume({ data: { token, wallet } }).then((restored) => {
      if (cancelled) return;
      if (restored) {
        setJournal((saved) => {
          // Keep any uncertain/submitted deposit, but trust only the server's claim fields.
          const next = { ...saved, ...restored };
          try { sessionStorage.setItem(key, JSON.stringify(next)); } catch { /* Recovery works without storage. */ }
          return next;
        });
      }
      setRecovery({ key: recoveryKey, allowed: !!restored });
    }, () => {
      if (!cancelled) {
        setRecovery({ key: recoveryKey, allowed: false });
        setError(t("No pudimos abrir el regalo. Inténtalo de nuevo."));
      }
    });
    return () => { cancelled = true; };
  }, [token, key, recoveryKey, session.walletAddress, session.tradeBlock, resume, t]);

  useEffect(() => {
    if (!token) {
      setGift({ state: "unavailable", vaultId: "", amountMicro: "0", message: "", senderName: "" });
      return;
    }
    lookup({ data: { token } }).then(setGift, () =>
      setError(t("No pudimos abrir el regalo. Inténtalo de nuevo.")),
    );
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  function servicesFor(progress: GiftActivationJournal): GiftActivationServices {
    if (!token || !key) throw new GiftActivationError("claim");
    return {
      prepareClaim: () => prepare({ data: { token, wallet: progress.wallet } }),
      confirmClaim: (signature) => confirm({ data: { token, signature } }),
      prepareDeposit: (amount, vaultId, position) => {
        if (!isGiftVaultId(vaultId)) throw new Error("Unsupported gift vault");
        return prepareDeposit({
          data: { wallet: progress.wallet, vaultId, amount, ...(position ? { position } : {}) },
        });
      },
      confirmDeposit: (signature) => confirmDeposit({ data: { signature } }),
      sign: (bytes) => session.signAndSend(bytes),
      save: (next) => {
        sessionStorage.setItem(key, JSON.stringify(next));
        setJournal(next);
      },
      phase: setBusy,
      wait: () => wait(2500),
    };
  }

  function refresh(wallet: string, includeVault: boolean) {
    const names = includeVault
      ? ["real-solana", "my-wallet", "my-wallet-tokens", "meteora-history"]
      : ["real-solana", "my-wallet", "my-wallet-tokens"];
    for (const name of names) void queryClient.invalidateQueries({ queryKey: [name, wallet] });
  }

  async function receive() {
    if (
      !token ||
      !gift ||
      !session.walletAddress ||
      !key ||
      runningRef.current ||
      session.tradeBlock ||
      journal?.claimConfirmed
    )
      return;
    runningRef.current = true;
    setError(null);
    setUncertain(false);
    setRunning(true);
    setBusy("claim");
    const progress: GiftActivationJournal = journal ?? {
      wallet: session.walletAddress,
      vaultId: gift.vaultId,
      amountMicro: gift.amountMicro,
    };
    try {
      const result = await claimGift(progress, servicesFor(progress));
      setJournal(result);
      setBusy("idle");
      refresh(progress.wallet, false);
    } catch (cause) {
      setBusy("idle");
      const kind =
        cause instanceof GiftActivationError
          ? cause.kind
          : progress.claimSignature
            ? "pending"
            : "claim";
      setError(
        t(
          kind === "pending"
            ? "Seguimos verificando la operación. Continuar revisa su estado sin repetir el envío."
            : "No se completó el reclamo. Puedes continuar para intentarlo de nuevo.",
        ),
      );
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  }

  async function activate() {
    // Opening the vault is a deposit: own-wallet accounts activate first. Receiving the gift and a deposit already sent never wait on this.
    if (!journal?.depositSignature && activation.open) { setActivating(true); return; }
    if (!journal?.claimConfirmed || runningRef.current || session.tradeBlock) return;
    if (gift?.state === "claimed" && (recovery?.key !== recoveryKey || !recovery?.allowed)) return;
    runningRef.current = true;
    setError(null);
    setUncertain(false);
    setRunning(true);
    setBusy("deposit");
    const progress = journal;
    try {
      const result = await activateGift(progress, servicesFor(progress));
      setJournal(result);
      refresh(progress.wallet, true);
    } catch (cause) {
      setBusy("idle");
      const kind =
        cause instanceof GiftActivationError
          ? cause.kind
          : progress.depositSignature
            ? "pending"
            : "deposit";
      setUncertain(kind === "uncertain");
      setError(
        t(
          kind === "uncertain"
            ? "No pudimos verificar la última autorización. Revisa tu Billetera antes de volver a depositar."
            : kind === "pending"
              ? "Seguimos verificando la operación. Continuar revisa su estado sin repetir el envío."
              : "Tu regalo ya está en tu Billetera. No se pudo activar la Bóveda; puedes continuar desde aquí.",
        ),
      );
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  }

  if (!gift)
    return error ? (
      <p role="alert" className="text-center text-sm text-destructive">
        {error}
      </p>
    ) : (
      <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="animate-spin motion-reduce:animate-none" size={16} />
        {t("Abriendo tu regalo…")}
      </p>
    );

  if (
    gift.state === "unavailable" ||
    gift.state === "cancelled" ||
    (gift.state === "claimed" && session.authenticated && recovery?.key === recoveryKey &&
      !recovery.allowed && busy !== "done")
  ) {
    const text =
      gift.state === "cancelled"
        ? t("Quien lo envió canceló este regalo y recuperó sus fondos.")
        : gift.state === "claimed"
          ? t("Este regalo ya fue reclamado.")
          : t("Este enlace de regalo no es válido.");
    return (
      <section className="rounded-lg border border-border bg-card p-6 text-center">
        <Gift aria-hidden className="mx-auto text-muted-foreground" size={32} />
        <h1 className="mt-3 font-display text-xl font-bold">{text}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("Puedes conocer Bóveda Market y abrir tu propia Bóveda cuando quieras.")}
        </p>
        <Button asChild className="mt-5 w-full">
          <Link to="/">{t("Conocer Bóveda Market")}</Link>
        </Button>
      </section>
    );
  }

  if (busy === "done" && journal?.depositSignature)
    return (
      <GiftClaimReceipt
        signature={journal.depositSignature}
        amount={giftAmountText(journal.amountMicro)}
        vaultId={journal.vaultId}
        onClose={() => {
          if (key) sessionStorage.removeItem(key);
          sessionStorage.removeItem(TOKEN_KEY);
        }}
      />
    );
  const shownGift =
    journal?.claimSignature && gift.state === "claimed"
      ? { ...gift, vaultId: journal.vaultId, amountMicro: journal.amountMicro }
      : gift;
  const readyToContinue =
    !!session.walletAddress &&
    !session.creatingWallet &&
    !session.tradeBlock &&
    !running &&
    !uncertain;
  return (<>
    {activating && <ActivationSheet onDone={() => { activation.done(); setActivating(false); }} onClose={() => setActivating(false)} />}
    <GiftClaimCard
      gift={shownGift}
      authenticated={session.authenticated}
      ready={session.ready}
      claimed={!!journal?.claimConfirmed}
      claimSubmitted={!!journal?.claimSignature}
      depositSubmitted={!!journal?.depositSignature}
      canReceive={
        readyToContinue &&
        !journal?.claimConfirmed &&
        (gift.state === "pending" || !!journal?.claimSignature)
      }
      canActivate={readyToContinue && !!journal?.claimConfirmed &&
        (gift.state !== "claimed" || (recovery?.key === recoveryKey && recovery.allowed))}
      phase={busy === "claim" || busy === "deposit" ? busy : "idle"}
      error={error}
      onGoogle={() => session.login("google")}
      onEmail={() => session.login("email")}
      onReceive={() => void receive()}
      onActivate={() => void activate()}
      onWallet={() => void navigate({ to: "/wallet" })}
    />
  </>);
}
