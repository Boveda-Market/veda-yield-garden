import { Gift, Sparkles } from "lucide-react";
import { useT } from "@/lib/i18n";
import trumpLogo from "@/assets/trump-logo.png";
import { giftVaultCopy, giftVaultId, type GiftVaultId } from "@/lib/gift-vaults";

const AURA_CLASS: Record<GiftVaultId, string> = {
  btc: "gift-card-aura-btc",
  trump: "gift-card-aura-trump",
  nvda: "gift-card-aura-nvda",
};

const RIBBON_CLASS: Record<GiftVaultId, string> = {
  btc: "gift-card-ribbon-btc",
  trump: "gift-card-ribbon-trump",
  nvda: "gift-card-ribbon-nvda",
};

/** Coin mark of a gift vault: the official logo of Bitcoin, TRUMP or NVIDIA. */
export function GiftVaultIcon({ vaultId, size = 20 }: { vaultId: string; size?: number }) {
  const id = giftVaultId(vaultId);
  return (
    <img
      src={id === "trump" ? trumpLogo : `/tokens/${id}.svg`}
      alt=""
      width={size}
      height={size}
      className="shrink-0 object-contain"
      style={{ width: size, height: size }}
    />
  );
}

/** Read-only gift presentation; never infers funding, activation or spendable balance. */
export function DigitalGiftCard({
  amount,
  vaultId,
  recipient,
  sender,
  message,
  compact = false,
  illustration = false,
}: {
  amount: string;
  vaultId: string;
  recipient?: string;
  sender?: string;
  message?: string;
  compact?: boolean;
  illustration?: boolean;
}) {
  const t = useT();
  const id = giftVaultId(vaultId);
  const hasNote = Boolean(recipient?.trim() || sender?.trim() || message?.trim());
  return (
    <figure
      aria-label={t(illustration ? "Ejemplo de tarjeta de regalo" : "Tarjeta de regalo digital")}
      className={`gift-card-surface relative isolate w-full overflow-hidden rounded-3xl border text-left ${compact ? "p-4" : "p-5 sm:p-6"}`}
    >
      <div aria-hidden className={`absolute inset-x-0 top-0 h-1.5 ${RIBBON_CLASS[id]}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-gift-card-ink">
            <Gift aria-hidden size={14} className="shrink-0 text-primary" />
            BÓVEDA MARKET
          </p>
          <p className="mt-0.5 text-xs text-gift-card-muted">{t("Tarjeta de regalo digital")}</p>
        </div>
        <div className="shrink-0 text-right">
          <p
            className={`font-display font-extrabold leading-none tracking-tight tabular-nums text-gift-card-ink ${compact ? "text-2xl" : "text-3xl sm:text-4xl"}`}
          >
            {amount}
          </p>
          {illustration && (
            <span className="mt-1.5 inline-block rounded-full bg-gift-card-badge px-2 py-0.5 text-[10px] font-semibold text-gift-card-muted">
              {t("Ejemplo")}
            </span>
          )}
        </div>
      </div>

      <div className={`relative flex flex-col items-center justify-center ${compact ? "py-5" : "py-7 sm:py-8"}`}>
        <div
          aria-hidden
          className={`pointer-events-none absolute rounded-full blur-2xl ${AURA_CLASS[id]} ${compact ? "size-36" : "size-48"}`}
        />
        <div
          aria-hidden
          className={`pointer-events-none absolute rounded-full border border-gift-card-border/70 ${compact ? "size-24" : "size-32"}`}
        />
        <div
          className={`gift-card-medallion relative grid place-items-center rounded-full ${compact ? "size-16" : "size-20"}`}
        >
          <GiftVaultIcon vaultId={id} size={compact ? 40 : 50} />
        </div>
        <p className="relative mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-gift-card-badge/90 px-3 py-1 text-xs font-semibold text-gift-card-ink">
          <Sparkles aria-hidden size={13} className="shrink-0 text-primary" />
          {t(giftVaultCopy(id).forYou)}
        </p>
      </div>

      {hasNote && (
        <div className="border-t border-gift-card-border/80 pt-3">
          {(recipient?.trim() || sender?.trim()) && (
            <p className="break-words text-xs font-medium text-gift-card-muted">
              {sender?.trim()
                ? t("De {name}", { name: sender.trim() })
                : t("Para {name}", { name: recipient?.trim() || "" })}
            </p>
          )}
          {message?.trim() && (
            <figcaption className="mt-1 whitespace-pre-wrap break-words text-sm font-medium leading-5 text-gift-card-ink">
              {message.trim()}
            </figcaption>
          )}
        </div>
      )}
    </figure>
  );
}
