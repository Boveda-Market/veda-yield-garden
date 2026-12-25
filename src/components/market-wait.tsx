import { Loader2 } from "lucide-react";
import { useT } from "@/lib/i18n";

/** Calm pending feedback; no invented progress and no motion when reduced motion is requested. */
export function MarketWait({ text, className = "", spinning = true }: { text: string; className?: string; spinning?: boolean }) {
  const t = useT();
  return <div role="status" className={`flex items-center gap-2 text-xs ${className}`}>
    {spinning && <Loader2 aria-hidden size={16} className="shrink-0 motion-safe:animate-spin" />}
    <span>{t(text)}</span>
  </div>;
}