import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Eye, EyeOff, Headset, Loader2, ShieldCheck, Unplug, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useI18n } from "@/lib/i18n";
import { autopilotStatus, disableAutopilot, enableAutopilot } from "@/lib/autopilot.functions";
import { autopilotReminderDue } from "@/lib/advanced-wallet";
import { useAutopilot } from "@/components/autopilot-toggle";
import { Input } from "@/components/ui/input";
import { prepareImportKey, walletImportFailure } from "@/lib/wallet-import";

/** Only server-confirmed permission enables the receipt; import itself is not authorization. */
export function AdvancedAutopilot({ reminder = false, onOpen }: { reminder?: boolean; onOpen?: () => void }) {
  const session = useBovedaSession();
  const { lang } = useI18n();
  const en = lang === "en";
  const { status } = useAutopilot();
  const enable = useServerFn(enableAutopilot);
  const verify = useServerFn(autopilotStatus);
  const disable = useServerFn(disableAutopilot);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const keyInput = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const revokedWallet = useRef<string | null>(null);
  useEffect(() => () => { if (keyInput.current) keyInput.current.value = ""; }, []);
  useEffect(() => { revokedWallet.current = null; setDismissed(false); setError(null); setFormOpen(false); setShowKey(false); setDisconnectOpen(false); if (keyInput.current) keyInput.current.value = ""; }, [session.walletAddress, session.loginCount]);
  const active = status?.enabled === true;
  const canDisconnect = !!session.autopilot && (status?.permissionGranted === true || active);
  if (reminder && (!session.externalWallet || dismissed || !autopilotReminderDue(session.loginCount ?? 0, active))) return null;
  const activate = async () => {
    const permission = session.autopilot;
    const wallet = session.walletAddress;
    if (!permission || !wallet || busy) return;
    setBusy(true); setError(null);
    try {
      await permission.grant();
      await enable({ data: { wallet } });
      const verified = await verify({ data: { wallet } });
      if (!verified.enabled) throw new Error("permission-not-active");
      queryClient.setQueryData(["autopilot", wallet], verified);
      // Re-read the signer and global state instead of treating a completed dialog as proof.
      await queryClient.invalidateQueries({ queryKey: ["autopilot", wallet] });
    } catch { setError(en ? "Authorization could not be verified. Try again; no funds were moved." : "No se pudo verificar la autorización. Inténtalo de nuevo; no se movieron fondos."); }
    finally { setBusy(false); }
  };
  const disconnect = async () => {
    const permission = session.autopilot;
    const wallet = session.walletAddress;
    if (!permission || !wallet || inFlight.current) return;
    inFlight.current = true; setBusy(true); setError(null);
    try {
      if (revokedWallet.current !== wallet) {
      await disable({ data: { wallet } });
      await queryClient.cancelQueries({ queryKey: ["autopilot", wallet] });
      queryClient.setQueryData(["autopilot", wallet], (old: typeof status) => old ? { ...old, enabled: false, enrolled: true } : old);
      await permission.revoke();
      const verified = await verify({ data: { wallet } });
      if (verified.permissionGranted !== false || verified.enabled || !verified.enrolled) throw new Error("permission-not-revoked");
      queryClient.setQueryData(["autopilot", wallet], verified);
      await queryClient.invalidateQueries({ queryKey: ["strategy-pilot", wallet] });
      revokedWallet.current = wallet;
      }
      await session.logout({ throwOnError: true });
      await navigate({ to: en ? "/en" : "/", replace: true });
      setDisconnectOpen(false);
    } catch {
      setError(revokedWallet.current === wallet ? (en ? "Autopilot's permission was removed, but sign-out could not be completed. Try again to sign out." : "El permiso del piloto se retiró, pero no se pudo cerrar la sesión. Inténtalo de nuevo para salir.") : (en ? "Disconnection could not be verified. Try again; this action does not move funds." : "No se pudo verificar la desconexión. Inténtalo de nuevo; esta acción no mueve fondos."));
    } finally { inFlight.current = false; setBusy(false); }
  };
  const importAndAuthorize = async () => {
    const importWallet = session.importWallet;
    const wallet = session.walletAddress;
    const input = keyInput.current;
    if (!importWallet || !wallet || !input || inFlight.current) return;
    let key = input.value.trim();
    input.value = "";
    setShowKey(false);
    const prepared = prepareImportKey(key, wallet);
    key = "";
    const valid = prepared.status;
    if (valid !== "valid") {
      key = "";
      setError(valid === "different_wallet" ? (en ? "This key belongs to a different wallet. Use the key for the connected wallet." : "Esta llave pertenece a otra billetera. Usa la llave de la billetera conectada.") : (en ? "The key is not valid. Copy the private key exported by your wallet, not a recovery phrase." : "La llave no es válida. Copia la llave privada exportada por tu billetera, no una frase de recuperación."));
      return;
    }
    inFlight.current = true; setBusy(true); setError(null);
    let stage: "import" | "enable" | "verify" = "import";
    try {
      if (prepared.status !== "valid") return;
      const pending = importWallet(prepared.privateKey);
      prepared.privateKey = "";
      await pending;
      stage = "enable";
      await enable({ data: { wallet } });
      stage = "verify";
      const verified = await verify({ data: { wallet } });
      if (!verified.enabled) throw new Error("permission-not-active");
      queryClient.setQueryData(["autopilot", wallet], verified);
      await queryClient.invalidateQueries({ queryKey: ["autopilot", wallet] });
      setFormOpen(false);
    } catch (failure) {
      setError(walletImportFailure(failure, stage, en));
    } finally { key = ""; if (prepared.status === "valid") prepared.privateKey = ""; inFlight.current = false; setBusy(false); }
  };
  return <div className="relative space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4" role={active ? "status" : undefined}>
    {reminder && <Button variant="ghost" size="icon" className="absolute right-1 top-1 size-11" aria-label={en ? "Dismiss" : "Cerrar"} onClick={() => setDismissed(true)}><X size={16} /></Button>}
    <div className={`flex items-start gap-3 ${reminder ? "pr-8" : ""}`}>
      {active ? <CheckCircle2 size={22} className="shrink-0 text-primary" /> : <Headset size={22} className="shrink-0 text-sofia-text" />}
      <div className="min-w-0"><h3 className="font-display text-base font-semibold">{active ? (en ? "Autopilot authorized" : "Piloto automático autorizado") : (en ? "Let your account work while you rest" : "Tu cuenta trabaja mientras descansas")}</h3>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">{active ? (en ? "Your permission has been verified. Eligible vaults are monitored around the clock and recentered when safety checks allow." : "Verificamos tu permiso. Las bóvedas compatibles se supervisan las 24 horas y se recentran cuando los controles lo permiten.") : session.autopilot ? (en ? "Authorize Autopilot to manage eligible vaults, even when the app is closed." : "Autoriza al piloto automático para gestionar tus bóvedas compatibles, incluso con la app cerrada.") : (en ? "Connect your wallet with Privy to authorize Autopilot to manage eligible vaults while the app is closed." : "Conecta tu billetera con Privy para autorizar el piloto automático para gestionar tus bóvedas compatibles con la app cerrada.")}</p>
      </div>
    </div>
    <p className="flex items-start gap-2 text-xs leading-4 text-muted-foreground"><ShieldCheck size={14} className="shrink-0 text-primary" />{en ? "Limited to eligible rebalances. This permission does not allow withdrawals or transfers; losses remain possible." : "Limitado al recentrado de bóvedas compatibles. Este permiso no permite retiros ni envíos; puedes perder capital."}</p>
    {!reminder && (canDisconnect || disconnectOpen) && (disconnectOpen ? <div className="space-y-2">
      <p className="text-sm leading-5 text-muted-foreground">{en ? "Remove Autopilot's permission and sign out on this device? No funds move and your vaults stay open. This does not delete your account or imported wallet in Privy. An already submitted transaction may still finish." : "¿Retirar el permiso del piloto y cerrar sesión en este dispositivo? No se mueven fondos y tus bóvedas permanecen abiertas. Esto no elimina tu cuenta ni la billetera importada en Privy. Una operación ya enviada puede terminar."}</p>
      <Button variant="destructive" className="min-h-11 w-full" disabled={busy} onClick={() => void disconnect()}>{busy ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" /> : <Unplug size={16} />}{busy ? (en ? "Disconnecting and verifying…" : "Desconectando y verificando…") : (en ? "Confirm disconnection" : "Confirmar desconexión")}</Button>
      <Button variant="ghost" className="min-h-11 w-full" disabled={busy} onClick={() => { setDisconnectOpen(false); setError(null); }}>{en ? "Cancel" : "Cancelar"}</Button>
    </div> : <Button variant="outline" className="min-h-11 w-full" disabled={busy} onClick={() => { setDisconnectOpen(true); setError(null); }}><Unplug size={16} />{en ? "Disconnect and sign out" : "Desconectar y cerrar sesión"}</Button>)}
    {!active && !disconnectOpen && (reminder ? <Button className="min-h-11 w-full" onClick={onOpen}>{en ? "View advanced options" : "Ver opciones avanzadas"}</Button> : session.autopilot ? <Button className="min-h-11 w-full" disabled={busy || !status} onClick={() => void activate()}>{busy && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" />}{busy ? (en ? "Verifying authorization…" : "Verificando autorización…") : (en ? "Authorize Autopilot" : "Autorizar piloto automático")}</Button> : session.importWallet ? formOpen ? <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); void importAndAuthorize(); }}>
      <label className="block text-xs font-medium" htmlFor="autopilot-private-key">{en ? "Connected wallet's private key" : "Llave privada de la billetera conectada"}</label>
      <div className="relative">
        <Input ref={keyInput} id="autopilot-private-key" type={showKey ? "text" : "password"} className="min-h-11 pr-12" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} disabled={busy} maxLength={100} placeholder={en ? "Paste the exported private key" : "Pega la llave privada exportada"} />
        <Button type="button" variant="ghost" size="icon" className="absolute right-0 top-1/2 size-11 -translate-y-1/2" disabled={busy} aria-label={showKey ? (en ? "Hide private key" : "Ocultar llave privada") : (en ? "Show private key" : "Mostrar llave privada")} title={showKey ? (en ? "Hide private key" : "Ocultar llave privada") : (en ? "Show private key" : "Mostrar llave privada")} onClick={() => setShowKey((shown) => !shown)}>
          {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
        </Button>
      </div>
      <p className="text-xs leading-4 text-muted-foreground">{en ? "Base58 or Base64: the format is detected automatically." : "Base58 o Base64: el formato se detecta automáticamente."}</p>
      <p className="text-xs leading-4 text-muted-foreground">{en ? "The key passes temporarily through this page to Privy's SDK. We do not save it or send it to Bóveda's server. An unsafe browser can expose it." : "La llave pasa temporalmente por esta página al SDK de Privy. No la guardamos ni la enviamos al servidor de Bóveda. Un navegador inseguro puede exponerla."}</p>
      <Button type="submit" className="min-h-11 w-full" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" />}{busy ? (en ? "Importing and verifying…" : "Importando y verificando…") : (en ? "Import and authorize Autopilot" : "Importar y autorizar piloto automático")}</Button>
      {!busy && <Button type="button" variant="ghost" className="min-h-11 w-full" onClick={() => { if (keyInput.current) keyInput.current.value = ""; setShowKey(false); setFormOpen(false); setError(null); }}>{en ? "Cancel" : "Cancelar"}</Button>}
    </form> : <Button className="min-h-11 w-full" onClick={() => setFormOpen(true)}>{en ? "Import my wallet" : "Importar mi billetera"}</Button> : <p className="text-xs text-muted-foreground">{en ? "Connect your wallet to import it. Never send your key to support or an AI agent." : "Conecta tu billetera para importarla. Nunca envíes tu llave a soporte ni a un agente de IA."}</p>)}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}