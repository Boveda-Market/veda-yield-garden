import { Gift } from "lucide-react";
import { useT } from "@/lib/i18n";
import trumpLogo from "@/assets/trump-logo.png";
import { ChipMark } from "@/components/vault-skin";
import { giftVaultCopy, giftVaultId } from "@/lib/gift-vaults";

/** Coin mark of a gift vault: official logos for Bitcoin and TRUMP, the original processor art for NVIDIA. */
export function GiftVaultIcon({ vaultId, size = 20 }: { vaultId: string; size?: number }) {
  const id = giftVaultId(vaultId);
  if (id === "nvda")
    return (
      <span className="vault-nvda inline-flex shrink-0" style={{ width: size, height: size }}>
        <ChipMark className="size-full" />
      </span>
    );
  return (
    <img
      src={id === "trump" ? trumpLogo : "/tokens/btc.svg"}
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
  return (
    <figure
      aria-label={t(illustration ? "Ejemplo de tarjeta de regalo" : "Tarjeta de regalo digital")}
      className={`gift-banner relative isolate w-full overflow-hidden rounded-2xl border border-gift-gold/60 text-left text-gift-foreground ${compact ? "p-4" : "p-5 sm:p-6"}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-16 -z-10 size-52 rounded-full border border-gift-gold/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-6 -z-10 size-64 rounded-full border border-gift-gold/20"
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold tracking-wide text-gift-gold">BÓVEDA MARKET</p>
        <Gift aria-hidden size={20} className="shrink-0 text-gift-gold" />
      </div>
      <p className="mt-2 text-xs text-gift-muted">{t("Tarjeta de regalo digital")}</p>
      <p
        className={`mt-2 font-display font-extrabold tabular-nums ${compact ? "text-3xl" : "text-4xl"}`}
      >
        {amount}
      </p>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-gift-gold/25 pt-3">
        <p className="flex items-center gap-2 text-xs font-semibold text-gift-gold">
          <GiftVaultIcon vaultId={vaultId} />
          {t(giftVaultCopy(vaultId).forYou)}
        </p>
        {illustration && (
          <span className="text-[10px] font-semibold text-gift-muted">{t("Ejemplo")}</span>
        )}
      </div>
      {(recipient?.trim() || sender?.trim()) && (
        <p className="mt-3 break-words text-xs text-gift-muted">
          {sender?.trim()
            ? t("De {name}", { name: sender.trim() })
            : t("Para {name}", { name: recipient?.trim() || "" })}
        </p>
      )}
      {message?.trim() && (
        <figcaption className="mt-2 whitespace-pre-wrap break-words text-sm leading-5">
          {message.trim()}
        </figcaption>
      )}
    </figure>
  );
}
