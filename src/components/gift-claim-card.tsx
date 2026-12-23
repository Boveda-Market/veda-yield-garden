import { Check, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { DigitalGiftCard } from "@/components/digital-gift-card";
import { ActionSuccess } from "@/components/action-success";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/google-button";
import { useT } from "@/lib/i18n";
import type { PublicVaultGift } from "@/lib/vault-gifts";
import { giftVaultCopy, giftVaultId } from "@/lib/gift-vaults";

function GiftProgressBar({ value, text, label }: { value: number; text: string; label: string }) {
  return (
    <div className="grid gap-2" aria-live="polite">
      <div className="flex items-center justify-between gap-3 text-xs">
        <p role="status" className="font-medium text-foreground">
          {text}
        </p>
        <span className="shrink-0 font-semibold tabular-nums text-primary">{value}%</span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <div
          className={`relative h-full overflow-hidden rounded-full bg-primary transition-[width] duration-700 ease-out motion-reduce:transition-none ${value < 100 ? "wait-bar" : ""}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

/** Presentation shared by the live claim flow and isolated screenshot checks; no signing or session logic. */
export function GiftClaimCard({
  gift,
  authenticated,
  ready,
  claimed,
  claimSubmitted,
  depositSubmitted,
  canReceive,
  canActivate,
  phase,
  error,
  onGoogle,
  onEmail,
  onReceive,
  onActivate,
  onWallet,
}: {
  gift: PublicVaultGift;
  authenticated: boolean;
  ready: boolean;
  claimed: boolean;
  claimSubmitted: boolean;
  depositSubmitted: boolean;
  canReceive: boolean;
  canActivate: boolean;
  phase: "idle" | "claim" | "deposit";
  error: string | null;
  onGoogle: () => void;
  onEmail: () => void;
  onReceive: () => void;
  onActivate: () => void;
  onWallet: () => void;
}) {
  const t = useT();
  const amount = `$${(Number(gift.amountMicro) / 1e6).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const busy = phase !== "idle";
  const progress =
    phase === "claim"
      ? {
          value: claimSubmitted ? 75 : 30,
          text: t(
            claimSubmitted
              ? "Confirmando la llegada de tu regalo…"
              : "Verificando el regalo y preparando tu cuenta…",
          ),
        }
      : {
          value: depositSubmitted ? 80 : 40,
          text: t(
            depositSubmitted ? "Confirmando la apertura de tu Bóveda…" : "Preparando tu Bóveda…",
          ),
        };
  return (
    <section className="flex w-full flex-col gap-4" aria-label={t("Tu regalo")}>
      <h1 className="text-center font-display text-xl font-bold">
        {t("Te regalaron un nuevo comienzo")}
      </h1>
      <DigitalGiftCard
        amount={amount}
        vaultId={gift.vaultId}
        sender={gift.senderName || t("Un amigo")}
        message={gift.message.trim() || t(giftVaultCopy(gift.vaultId).start)}
      />
      {giftVaultId(gift.vaultId) === "nvda" && (
        <p className="rounded-lg border border-border bg-muted p-3 text-center text-xs leading-5 text-muted-foreground">
          {t(
            "NVDAx es una acción tokenizada de NVIDIA: su precio sigue al de la acción y su emisor puede pausar o congelar la moneda.",
          )}
        </p>
      )}
      {busy ? (
        <div className="grid gap-3">
          <ol aria-label={t("Progreso de tu regalo")} className="grid grid-cols-2 gap-2 text-xs">
            {[t("Recibir regalo"), t("Activar Bóveda")].map((label, i) => (
              <li
                key={label}
                className={`flex min-h-10 items-center justify-center gap-2 rounded-lg border ${phase === "deposit" || i === 0 ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
              >
                {i === 0 && phase === "deposit" ? <Check size={14} /> : <span>{i + 1}</span>}
                {label}
              </li>
            ))}
          </ol>
          <GiftProgressBar
            value={progress.value}
            text={progress.text}
            label={t(phase === "claim" ? "Progreso del reclamo" : "Progreso de la apertura")}
          />
        </div>
      ) : claimed ? (
        <>
          <div className="grid gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
            <h2 className="flex items-center justify-center gap-2 text-center text-base font-semibold text-primary">
              <Check size={19} strokeWidth={2.5} />
              {t("¡Regalo de {amount} recibido!", { amount })}
            </h2>
            <GiftProgressBar
              value={100}
              text={t("Tus fondos ya llegaron")}
              label={t("Reclamo completado")}
            />
            <p className="text-center text-sm leading-5 text-muted-foreground">
              {t(
                "Tus dólares y la reserva de operaciones ya están en tu Billetera. Continúa para activar tu Bóveda.",
              )}
            </p>
          </div>
          <Button
            size="lg"
            className="min-h-12 w-full px-3"
            disabled={!canActivate}
            onClick={onActivate}
          >
            {t(error ? "Continuar" : "Continuar y activar mi Bóveda")}
          </Button>
          {!canActivate && !error && (
            <p className="text-center text-xs text-muted-foreground">
              {t("Preparando tu billetera…")}
            </p>
          )}
        </>
      ) : !authenticated ? (
        <>
          <p className="text-center text-sm leading-5 text-muted-foreground">
            {t(
              "Entra con Google o usa tu correo. Primero recibirás el regalo; después podrás activar tu Bóveda. Su valor puede subir o bajar.",
            )}
          </p>
          <GoogleButton className="min-h-12 w-full" disabled={!ready} onClick={onGoogle}>
            {t("Continuar con Google")}
          </GoogleButton>
          <Button variant="ghost" disabled={!ready} onClick={onEmail}>
            <Mail size={16} />
            {t("Usar mi correo")}
          </Button>
        </>
      ) : (
        <>
          <p className="text-center text-sm leading-5 text-muted-foreground">
            {t(
              "Recibe el regalo en tu Billetera. Después podrás activar tu Bóveda. Su valor puede subir o bajar.",
            )}
          </p>
          <Button
            size="lg"
            className="min-h-12 w-full px-3"
            disabled={!canReceive}
            onClick={onReceive}
          >
            {t(error || claimSubmitted ? "Continuar" : "Recibir mi regalo")}
          </Button>
          {!canReceive && !error && (
            <p className="text-center text-xs text-muted-foreground">
              {t("Preparando tu billetera…")}
            </p>
          )}
        </>
      )}
      <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
        <ShieldCheck size={15} className="shrink-0 text-primary" />
        {t("Gratis para ti: la reserva de operaciones ya viene pagada.")}
      </p>
      {error && (
        <div className="grid gap-2">
          <p role="alert" className="text-center text-sm text-destructive">
            {error}
          </p>
          <Button variant="outline" onClick={onWallet}>
            {t("Ver mi Billetera")}
          </Button>
        </div>
      )}
    </section>
  );
}

export function GiftClaimReceipt({
  amount,
  vaultId,
  signature,
  onClose,
}: {
  amount: string;
  vaultId: string;
  signature: string | null;
  onClose: () => void;
}) {
  const t = useT();
  return (
    <div className="relative w-full">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-5 -top-3 z-10 flex justify-between text-gift-gold motion-safe:animate-ping motion-safe:[animation-iteration-count:1] motion-safe:[animation-duration:1200ms]"
      >
        <Sparkles size={18} />
        <Sparkles size={24} className="mt-5 text-primary" />
        <Sparkles size={18} />
      </div>
      <ActionSuccess
        title={t("¡Tu Bóveda está activa!")}
        body={t(
          "Tu regalo quedó depositado. Consulta tu balance y los intereses generados en Mi Portafolio.",
        )}
        amount={{ value: amount, unit: "$" }}
        signature={signature}
        details={[
          {
            label: t("Destino"),
            value: t(giftVaultCopy(vaultId).name),
          },
        ]}
        doneLabel={t("Ver mi Portafolio")}
        onClose={onClose}
      />
    </div>
  );
}
