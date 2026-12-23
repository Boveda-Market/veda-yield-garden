import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Checkbox } from "@/components/ui/checkbox";
import { useAutopilot } from "@/components/autopilot-toggle";
import { useT } from "@/lib/i18n";
import { isTestAccount } from "@/lib/test-account";
import { autopilotStatus, enableAutopilot } from "@/lib/autopilot.functions";

const dot = "h-2 w-2 shrink-0 animate-pulse rounded-full bg-live shadow-[0_0_6px_var(--live)] motion-reduce:animate-none";

/** Compact deposit indicator. New Google users explicitly grant the same rebalance-only permission; no withdrawal or transfer authority is added. */
export function DepositAutopilot({ authorization = false, hideStatus = false, onAuthorizedChange }: { authorization?: boolean; hideStatus?: boolean; onAuthorizedChange?: (ready: boolean) => void }) {
  const t = useT();
  const { session, wallet, status } = useAutopilot();
  const enable = useServerFn(enableAutopilot);
  const verify = useServerFn(autopilotStatus);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [testOk, setTestOk] = useState(false);
  const test = isTestAccount(session);
  const active = status?.enabled === true;
  // Granted + enrolled counts as accepted even while an operator pauses Autopilot globally, so first deposits never get stuck.
  const accepted = testOk || active || (status?.permissionGranted === true && status?.enrolled === true);
  useEffect(() => { onAuthorizedChange?.(accepted); }, [accepted, onAuthorizedChange]);
  const authorize = async () => {
    if (test) { setTestOk(true); return; } // Test account never signs: accept locally so the normal deposit flow continues.
    if (!session.autopilot || !wallet || busy || accepted) return;
    setBusy(true); setError(false);
    try {
      await session.autopilot.grant();
      await enable({ data: { wallet } });
      const verified = await verify({ data: { wallet } });
      if (!verified.permissionGranted || !verified.enrolled) throw new Error("permission-not-active");
      queryClient.setQueryData(["autopilot", wallet], verified);
      await queryClient.invalidateQueries({ queryKey: ["autopilot", wallet] });
    } catch { setError(true); }
    finally { setBusy(false); }
  };
  if (authorization && session.autopilot && !accepted) return <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <Checkbox checked={false} disabled={busy || (!test && (!wallet || !status))} onCheckedChange={(checked) => { if (checked === true) void authorize(); }} aria-label={t("Aceptar términos y condiciones")} className="size-6 shrink-0 rounded-[5px] border-2" />
      <span className="text-sm font-semibold">{t("Acepto los")} <a href="/terminos" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{t("términos y condiciones")}</a></span>
    </label>
    {busy && <Loader2 size={16} className="ml-6 animate-spin text-primary motion-reduce:animate-none" aria-hidden />}
    {error && <p role="alert" className="mt-1 text-xs text-destructive">{t("No se pudo verificar el permiso. Inténtalo de nuevo; no se movieron fondos.")}</p>}
  </div>;
  if (hideStatus) return null;
  return <p role="status" className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary"><span aria-hidden className={dot} />{active ? t("Piloto automático activado") : t("Piloto automático incluido")}</p>;
}
