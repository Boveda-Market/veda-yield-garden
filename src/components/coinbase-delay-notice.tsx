import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { useT } from "@/lib/i18n";
import { COINBASE_STATUS_INTERVAL, COINBASE_STATUS_PAGE, readCoinbaseFundingDelay } from "@/lib/coinbase-status";

// Browser-only finished result; never share pending requests or fetch during SSR.
let lastRead: { at: number; delayed: boolean } | null = null;
export function CoinbaseDelayNotice({ withdrawal = false }: { withdrawal?: boolean }) {
  const t = useT();
  const [delayed, setDelayed] = useState(false);
  useEffect(() => {
    let active = true;
    let controller: AbortController | null = null;
    async function check() {
      if (lastRead && Date.now() - lastRead.at < COINBASE_STATUS_INTERVAL) { setDelayed(lastRead.delayed); return; }
      controller?.abort();
      const request = new AbortController(); controller = request;
      const timeout = setTimeout(() => request.abort(), 5_000);
      const next = await readCoinbaseFundingDelay(request.signal);
      clearTimeout(timeout);
      if (!active || request.signal.aborted) { if (active) setDelayed(false); return; }
      lastRead = { at: Date.now(), delayed: next }; setDelayed(next);
    }
    void check();
    const interval = setInterval(() => void check(), COINBASE_STATUS_INTERVAL);
    return () => { active = false; controller?.abort(); clearInterval(interval); };
  }, []);
  if (!delayed) return null;
  return <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/60 p-3 text-xs leading-5" data-testid="coinbase-delay-notice">
    <Info size={16} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
    <div className="min-w-0"><p className="font-semibold">{t("Coinbase reporta demoras")}</p><p className="text-muted-foreground">{t(withdrawal ? "Coinbase puede tardar más de lo habitual en recibir tu retiro. Si aparece pendiente, no lo repitas." : "La llegada de tus USDC puede tardar más de lo habitual. Si tu compra aparece pendiente en Coinbase, no la repitas.")}</p><a className="font-medium underline underline-offset-2" href={COINBASE_STATUS_PAGE} target="_blank" rel="noopener noreferrer">{t("Ver estado de Coinbase")}</a></div>
  </div>;
}
