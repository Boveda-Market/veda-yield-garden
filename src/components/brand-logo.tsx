import christmasIcon from "@/assets/icon-christmas-magic-192.webp.asset.json";
import { useT } from "@/lib/i18n";

// Temporary Christmas season icon (transparent background, no tile); restore "/icon-512.png" after the holidays.
const BRAND_ICON = christmasIcon.url;

/**
 * Official BÓVEDA MARKET lockup: festive vault on a transparent background (no box, no ring) +
 * frost-to-gold wordmark + shimmering neon MARKET seal with a holly edge + tagline line.
 * The wordmark treatment is temporary for the holiday season (see .brand-word in src/styles.css).
 */
export function BrandLogo({ size = "md", tagline = true, beta = false }: { size?: "sm" | "md" | "lg"; tagline?: boolean; beta?: boolean }) {
  const t = useT();
  // No frame anymore, so the artwork itself can carry the size.
  const icon = size === "lg" ? "h-24 w-24" : size === "sm" ? "h-10 w-10" : "h-12 w-12";
  const word = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";
  const seal = size === "lg" ? "text-sm px-2 py-1" : size === "sm" ? "text-[11px] px-1.5 py-0.5" : "text-xs px-1.5 py-0.5";
  const glow = size === "lg" ? "drop-shadow-[0_0_18px_color-mix(in_oklab,var(--color-primary)_45%,transparent)]" : "drop-shadow-[0_0_10px_color-mix(in_oklab,var(--color-primary)_35%,transparent)]";
  // Sparkles only where the lockup is big enough to carry them without crowding the phone header.
  const spark = size === "lg"
    ? <><span aria-hidden className="brand-sparkle pointer-events-none absolute -left-2 -top-4 leading-none text-brand-gold text-lg">✦</span><span aria-hidden className="brand-sparkle pointer-events-none absolute -right-3 top-3 leading-none text-brand-frost text-base [animation-delay:1.4s]">❄</span></>
    : size === "md"
      ? <span aria-hidden className="brand-sparkle pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 leading-none text-brand-gold text-xs">✦</span>
      : null;
  return <span className={`relative inline-flex items-center gap-3 ${size === "lg" ? "flex-col gap-1" : ""}`}>
    {spark}
    <img src={BRAND_ICON} alt="" width={96} height={96} decoding="async" className={`${icon} ${glow} shrink-0 object-contain`} />
    <span className={`flex flex-col leading-none ${size === "lg" ? "items-center" : ""}`}>
      <span className="flex items-center gap-1.5">
        <span className={`brand-word font-display font-bold tracking-wide ${word}`}>BÓVEDA</span>
        <span className={`brand-seal relative -rotate-2 overflow-hidden rounded-md bg-primary font-extrabold leading-none tracking-[0.12em] text-primary-foreground shadow-[0_0_10px_color-mix(in_oklab,var(--color-primary)_45%,transparent)] ${size === "lg" ? "brand-seal--snow" : ""} ${seal}`}>MARKET</span>
      </span>
      {beta && <span className="mt-1 w-fit rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold leading-none tracking-wide text-muted-foreground" title={t("En desarrollo activo")}>{t("Beta")}</span>}
      {tagline && <span className="mt-1 flex items-center gap-1 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        <span className="inline-flex h-1.5 w-1.5 rounded-full bg-primary" />{t("Liquidez inteligente")}
      </span>}
    </span>
  </span>;
}
