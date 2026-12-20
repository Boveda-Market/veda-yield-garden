import { useI18n, useT } from "@/lib/i18n";
import type { Vault } from "@/lib/vaults";
// Title lettering for GTA6 is pre-rendered artwork; DCTY uses the token's own coin logo plus display lettering.
import gtaTitleEs from "@/assets/gta6-vault-title.png";
import gtaTitleEn from "@/assets/gta6-vault-title-en.png";
import dctyLogo from "@/assets/dcty-logo.png";
import trumpLogo from "@/assets/trump-logo.png";

/** CSS skin that re-colours the shared high-octane (--hot) tokens per vault; GTA6 keeps the default sunset palette. */
export const vaultSkin = (id: string | undefined) => (id === "dcty" ? "vault-dcty" : id === "trump" ? "vault-trump" : id === "btc" ? "vault-btc" : id === "nvda" ? "vault-nvda" : "");

/** DacityCoin night city: neon skyline over the water with a pink speedboat crossing (original art, no game assets). */
export function DctySkyline() {
  const towers = [[0, 52, 22], [24, 38, 16], [42, 60, 26], [70, 30, 14], [86, 46, 20], [108, 66, 18], [128, 40, 24], [154, 54, 16], [172, 34, 22], [196, 62, 20], [218, 44, 14], [234, 70, 24], [260, 36, 18], [280, 58, 22], [304, 42, 16], [322, 74, 20], [344, 48, 24], [370, 32, 30]] as const;
  return <svg aria-hidden="true" viewBox="0 0 400 100" preserveAspectRatio="xMaxYMax slice" className="pointer-events-none absolute inset-0 h-full w-full">
    <defs>
      <linearGradient id="dcty-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--hot-3)" stopOpacity="0" /><stop offset="1" stopColor="var(--hot)" stopOpacity="0.55" /></linearGradient>
      <linearGradient id="dcty-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--hot-2)" stopOpacity="0.5" /><stop offset="1" stopColor="var(--hot-surface)" stopOpacity="0.9" /></linearGradient>
    </defs>
    <rect width="400" height="84" fill="url(#dcty-sky)" />
    {towers.map(([x, h, w]) => <g key={x}>
      <rect x={x} y={84 - h} width={w} height={h} fill="var(--hot-surface)" opacity="0.7" />
      {Array.from({ length: Math.floor(h / 10) }, (_, r) => <rect key={r} x={x + 3} y={84 - h + 4 + r * 10} width={w - 6} height="2" fill={r % 2 ? "var(--hot-2)" : "var(--hot)"} opacity="0.3" />)}
    </g>)}
    <rect y="84" width="400" height="16" fill="url(#dcty-water)" />
    <g className="dcty-boat"><path d="M0 88 h26 l-5 5 h-18 z" fill="var(--hot)" /><path d="M-30 92 h28" stroke="var(--hot-foreground)" strokeOpacity="0.5" strokeWidth="1" /></g>
  </svg>;
}


/** TRUMP presidential flag: navy canton with stars and waving red/white stripes (original vector art). */
export function TrumpFlag() {
  return <svg aria-hidden="true" viewBox="0 0 400 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full"><rect y="96" width="400" height="4" fill="var(--hot)" /></svg>;
}

/** Bitcoin: a glowing chain of blocks over a dark ground (original vector art on the bitcoin.org orange). */
export function BitcoinBlocks() {
  return <svg aria-hidden="true" viewBox="0 0 400 100" preserveAspectRatio="xMaxYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
    <g fill="none" stroke="var(--hot-foreground)" strokeOpacity="0.28" strokeWidth="2">
      {[0, 1, 2, 3].map((i) => <rect key={i} x={222 + i * 44} y={i % 2 ? 50 : 30} width="30" height="30" rx="5" />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M${252 + i * 44} ${i % 2 ? 65 : 45} L${266 + i * 44} ${i % 2 ? 45 : 65}`} />)}
    </g>
    <text x="360" y="92" textAnchor="middle" fontSize="70" fontWeight="900" fill="var(--hot-foreground)" fillOpacity="0.12" transform="rotate(14 360 70)">₿</text>
  </svg>;
}

/** NVIDIA pilot: a processor with circuit traces running off the card (original vector art, no brand logo). */
export function NvdaCircuit() {
  const pins = [0, 1, 2, 3, 4];
  return <svg aria-hidden="true" viewBox="0 0 400 100" preserveAspectRatio="xMaxYMid slice" className="pointer-events-none absolute inset-0 h-full w-full opacity-50">
    <g fill="none" stroke="var(--hot-surface)" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round">
      {pins.map((i) => <path key={`l${i}`} d={`M292 ${30 + i * 10} H${250 - i * 14} V${i % 2 ? 100 : 0}`} />)}
      {pins.map((i) => <path key={`r${i}`} d={`M348 ${30 + i * 10} H${372 + i * 6}`} />)}
      {pins.map((i) => <path key={`t${i}`} d={`M${300 + i * 10} 22 V${6 + (i % 2) * 6}`} />)}
      {pins.map((i) => <path key={`b${i}`} d={`M${300 + i * 10} 78 V${90 + (i % 2) * 6}`} />)}
    </g>
    <rect x="292" y="22" width="56" height="56" rx="8" fill="var(--hot-surface)" fillOpacity="0.85" stroke="var(--hot)" strokeOpacity="0.8" strokeWidth="2" />
    <rect x="304" y="34" width="32" height="32" rx="4" fill="var(--hot)" fillOpacity="0.28" stroke="var(--hot-2)" strokeOpacity="0.7" />
    {pins.map((i) => <circle key={`n${i}`} cx={250 - i * 14} cy={i % 2 ? 96 : 4} r="2" fill="var(--hot-2)" fillOpacity="0.7" />)}
  </svg>;
}

/** Small processor mark for the NVIDIA pilot title (original art; the coin has no bundled logo). */
export function ChipMark({ className = "h-[115%] w-auto shrink-0 drop-shadow-[0_0_10px_var(--hot)]" }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 40 40" className={className}>
    <g stroke="var(--hot-2)" strokeWidth="2.5" strokeLinecap="round">{[12, 20, 28].map((p) => <path key={p} d={`M${p} 2 V8 M${p} 32 V38 M2 ${p} H8 M32 ${p} H38`} />)}</g>
    <rect x="7" y="7" width="26" height="26" rx="5" fill="var(--hot-surface)" stroke="var(--hot)" strokeWidth="2.5" />
    <rect x="14" y="14" width="12" height="12" rx="2" fill="var(--hot)" />
  </svg>;
}

/** Per-vault title lettering used by banners, cards and the deposit sheet. */
export function VaultTitle({ vault, className = "h-8 sm:h-9" }: { vault: Pick<Vault, "id" | "name">; className?: string }) {
  const t = useT();
  const { lang } = useI18n();
  if (vault.id === "trump") return <span className={`flex items-center gap-1.5 ${className}`}>
    <img src={trumpLogo} alt="" aria-hidden width={160} height={160} className="h-[115%] w-auto shrink-0 rounded-full ring-2 ring-hot-2 drop-shadow-[0_0_10px_var(--hot-2)]" />
    <span className="-rotate-2 whitespace-nowrap font-display text-[1.35em] font-black italic uppercase leading-none tracking-tight text-hot-foreground [text-shadow:0_2px_0_var(--hot-surface),0_0_8px_var(--hot-surface)]">{lang === "en" ? <><span className="trump-gold">TRUMP</span> Vault</> : <>Bóveda <span className="trump-gold">TRUMP</span></>}<span className="mt-1 flex w-fit rotate-0 rounded-sm bg-[color:var(--trump-blue,#111c35)] px-1.5 py-px text-[0.45em] font-bold not-italic tracking-[0.35em] text-[color:var(--trump-gold,#caa75e)] [text-shadow:none] ring-1 ring-[color:var(--trump-gold,#caa75e)]/60">{lang === "en" ? "OFFICIAL" : "OFICIAL"}</span></span>
    <span className="sr-only">{t(vault.name)}</span>
  </span>;
  if (vault.id === "btc") return <span className={`flex items-center gap-1.5 ${className}`}>
    <img src="/tokens/btc.svg" alt="" aria-hidden width={160} height={160} className="h-[115%] w-auto shrink-0 rounded-full ring-2 ring-hot-2 drop-shadow-[0_0_10px_var(--hot)]" />
    <span className="-rotate-2 whitespace-nowrap font-display text-[1.35em] font-black italic uppercase leading-none tracking-tight text-hot-foreground [text-shadow:0_2px_0_var(--hot-surface),0_0_8px_var(--hot-surface)]">{lang === "en" ? <><span className="text-hot [text-shadow:0_2px_0_var(--hot-surface),0_0_10px_var(--hot-surface)]">Bitcoin</span> Vault</> : <>Bóveda <span className="text-hot [text-shadow:0_2px_0_var(--hot-surface),0_0_10px_var(--hot-surface)]">Bitcoin</span></>}</span>
    <span className="sr-only">{t(vault.name)}</span>
  </span>;
  if (vault.id === "nvda") return <span className={`flex items-center gap-1.5 ${className}`}>
    <ChipMark />
    <span className="-rotate-2 whitespace-nowrap font-display text-[1.35em] font-black italic uppercase leading-none tracking-tight text-hot-foreground [text-shadow:0_2px_0_var(--hot-surface),0_0_8px_var(--hot-surface)]">{lang === "en" ? <><span className="text-hot-surface [text-shadow:0_1px_0_var(--hot-2)]">NVIDIA</span> Vault</> : <>Bóveda <span className="text-hot-surface [text-shadow:0_1px_0_var(--hot-2)]">NVIDIA</span></>}</span>
    <span className="sr-only">{t(vault.name)}</span>
  </span>;
  if (vault.id === "dcty") return <span className={`flex items-center gap-1.5 ${className}`}>
    <img src={dctyLogo} alt="" aria-hidden width={160} height={160} className="h-[115%] w-auto shrink-0 rounded-full ring-2 ring-hot-2 drop-shadow-[0_0_10px_var(--hot-2)]" />
    <span className="-rotate-2 whitespace-nowrap font-display text-[1.35em] font-black italic uppercase leading-none tracking-tight text-hot-foreground [text-shadow:0_2px_0_var(--hot-surface),0_0_8px_var(--hot-surface)]">{lang === "en" ? <><span className="text-hot-2 [text-shadow:0_0_10px_var(--hot-2),0_2px_0_var(--hot-surface)]">DCTY</span> Vault</> : <>Bóveda <span className="text-hot-2 [text-shadow:0_0_10px_var(--hot-2),0_2px_0_var(--hot-surface)]">DCTY</span></>}</span>
    <span className="sr-only">{t(vault.name)}</span>
  </span>;
  return <img src={lang === "en" ? gtaTitleEn : gtaTitleEs} alt={t(vault.name)} width={lang === "en" ? 935 : 1074} height={lang === "en" ? 233 : 228} className={`w-auto max-w-full -rotate-2 ${className}`} />;
}
