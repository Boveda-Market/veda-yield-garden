import christmasIcon from "@/assets/icon-christmas-magic.png.asset.json";

// Temporary Christmas season icon; restore "/icon-512.png" after the holidays.
const BRAND_ICON = christmasIcon.url;

/**
 * Official BÓVEDA MARKET lockup: festive icon + frost-to-gold wordmark + shimmering neon
 * MARKET seal with a holly edge + live 24/7 line. The wordmark treatment is temporary for the
 * holiday season (see .brand-word / .brand-seal--snow in src/styles.css).
 */
export function BrandLogo({ size = "md", live = true }: { size?: "sm" | "md" | "lg"; live?: boolean }) {
  const icon = size === "lg" ? "h-16 w-16 rounded-2xl" : size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
  const word = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";
  const seal = size === "lg" ? "text-sm px-2 py-1" : size === "sm" ? "text-[11px] px-1.5 py-0.5" : "text-xs px-1.5 py-0.5";
  // Sparkles only where the lockup is big enough to carry them without crowding the phone header.
  const spark = size === "lg"
    ? <><span aria-hidden className="brand-sparkle pointer-events-none absolute -left-1 -top-3 leading-none text-brand-gold text-base">✦</span><span aria-hidden className="brand-sparkle pointer-events-none absolute -right-2 top-2 leading-none text-brand-frost text-sm [animation-delay:1.4s]">❄</span></>
    : size === "md"
      ? <span aria-hidden className="brand-sparkle pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 leading-none text-brand-gold text-xs">✦</span>
      : null;
  return <span className={`relative inline-flex items-center gap-2.5 ${size === "lg" ? "flex-col" : ""}`}>
    {spark}
    <img src={BRAND_ICON} alt="" className={`${icon} shrink-0 shadow-[0_0_12px_color-mix(in_oklab,var(--color-primary)_35%,transparent)] ring-1 ring-primary/40`} />
    <span className={`flex flex-col leading-none ${size === "lg" ? "items-center" : ""}`}>
      <span className="flex items-center gap-1.5">
        <span className={`brand-word font-display font-bold tracking-wide ${word}`}>BÓVEDA</span>
        <span className={`brand-seal relative -rotate-2 overflow-hidden rounded-md bg-primary font-extrabold leading-none tracking-[0.12em] text-primary-foreground shadow-[0_0_10px_color-mix(in_oklab,var(--color-primary)_45%,transparent)] ${size === "lg" ? "brand-seal--snow" : ""} ${seal}`}>MARKET</span>
      </span>
      {live && <span className="mt-1 flex items-center gap-1 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" /></span>LIVE · 24/7
      </span>}
    </span>
  </span>;
}
