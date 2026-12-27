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
      className={`gift-card-surface relative isolate flex w-full flex-col overflow-hidden rounded-2xl border text-left ${hasNote ? "" : "aspect-[1.586/1]"} ${compact ? "min-h-[190px] p-4" : "min-h-[215px] p-5 sm:p-6"}`}
    >
      <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 opacity-40 ${AURA_CLASS[id]}`} />
      <div aria-hidden className={`absolute inset-x-0 top-0 h-1 ${RIBBON_CLASS[id]}`} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-gift-card-ink">
            <Gift aria-hidden size={14} className="shrink-0 text-gift-card-ink" />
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

      <div className={`relative flex flex-1 items-center justify-between gap-3 ${compact ? "py-3" : "py-4"}`}>
        <p className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold leading-5 text-gift-card-ink">
          <Sparkles aria-hidden size={13} className="shrink-0 text-gift-card-muted" />
          {t(giftVaultCopy(id).forYou)}
        </p>
        <div
          className={`gift-card-medallion relative grid shrink-0 place-items-center rounded-full ${compact ? "size-14" : "size-16"}`}
        >
          <GiftVaultIcon vaultId={id} size={compact ? 34 : 42} />
        </div>
      </div>

      {hasNote && (
        <div className="relative border-t border-gift-card-border/80 pt-3">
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
