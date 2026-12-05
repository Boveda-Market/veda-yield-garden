import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Switch } from "@/components/ui/switch";
import { useAutopilot } from "@/components/autopilot-toggle";
import { useT } from "@/lib/i18n";
import { autopilotStatus, enableAutopilot } from "@/lib/autopilot.functions";

const dot = "h-2 w-2 shrink-0 animate-pulse rounded-full bg-live shadow-[0_0_6px_var(--live)] motion-reduce:animate-none";

/** Compact deposit indicator. New Google users explicitly grant the same rebalance-only permission; no withdrawal or transfer authority is added. */
export function DepositAutopilot({ authorization = false, onAuthorizedChange }: { authorization?: boolean; onAuthorizedChange?: (ready: boolean) => void }) {
  const t = useT();
  const { session, wallet, status } = useAutopilot();
  const enable = useServerFn(enableAutopilot);
  const verify = useServerFn(autopilotStatus);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const active = status?.enabled === true;
  useEffect(() => { onAuthorizedChange?.(active); }, [active, onAuthorizedChange]);
  const authorize = async () => {
    if (!session.autopilot || !wallet || busy || active) return;
    setBusy(true); setError(false);
    try {
      await session.autopilot.grant();
      await enable({ data: { wallet } });
      const verified = await verify({ data: { wallet } });
      if (!verified.enabled || !verified.permissionGranted) throw new Error("permission-not-active");
      queryClient.setQueryData(["autopilot", wallet], verified);
      await queryClient.invalidateQueries({ queryKey: ["autopilot", wallet] });
    } catch { setError(true); }
    finally { setBusy(false); }
  };
  if (authorization && session.autopilot && !active) return <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
    <div className="flex min-h-11 items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-sm font-semibold"><span aria-hidden className={dot} /><span>{t("Acepto los")} <a href="/terminos" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{t("términos y condiciones")}</a></span></span>
      <Switch checked={false} disabled={busy || !wallet || !status} onCheckedChange={(checked) => { if (checked) void authorize(); }} aria-label={t("Aceptar términos y condiciones")} />
    </div>
    {busy && <Loader2 size={16} className="ml-6 animate-spin text-primary motion-reduce:animate-none" aria-hidden />}
    {error && <p role="alert" className="mt-1 text-xs text-destructive">{t("No se pudo verificar el permiso. Inténtalo de nuevo; no se movieron fondos.")}</p>}
  </div>;
  return <p role="status" className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary"><span aria-hidden className={dot} />{active ? t("Piloto automático activado") : t("Piloto automático incluido")}</p>;
}
