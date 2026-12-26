import { OriginHomeLink } from "@/components/origin-home-link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Banknote, Headset, Menu, RotateCcw, Send, Wallet, Vault } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { ActionSuccess } from "@/components/action-success";
import { FlowSteps, WorkingLine } from "@/components/move-steps";
import { SofiaTour, type Station } from "@/components/app-tour";
import { WALLET_STATIONS } from "@/components/wallet-journey";
import { FIRST_FUND_STEPS } from "@/lib/sofia-guide";
import { useI18n, useT } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { dispatchTestAccount, getTestAccount, initialTestAccount, subscribeTestAccount, testAmounts, type TestOperation } from "@/lib/test-account";
import { BrandLogo } from "@/components/brand-logo";
import { BottomNav, type AppView } from "@/components/app-nav";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { LanguageMenu } from "@/components/language-menu";
import { ThemeToggle } from "@/components/theme-toggle";

const usd = (micro: bigint) => (Number(micro) / 1e6).toFixed(2);
const names: Record<TestOperation, string> = { deposit: "Depósito simulado", receive: "Recarga simulada", send: "Envío simulado", withdraw: "Retiro simulado", exit: "Liquidación simulada" };
// Reuse the actual tour text, without its real sign-in action or persistent journey drafts.
const stations: Station[] = WALLET_STATIONS.map(({ login: _login, ...station }) => station);
const presets = [20n, 50n, 100n, 250n] as const;
const serverSnapshot = initialTestAccount();

function SofiaLine({ children }: { children: React.ReactNode }) {
  return <div className="flex items-start gap-2.5 border-y border-sofia-text/20 bg-sofia-surface/50 px-3 py-3"><Headset size={20} className="mt-0.5 shrink-0 text-sofia-text" /><p className="text-sm leading-5">{children}</p></div>;
}

/** Private visual rehearsal: never mounts real financial views or receives a wallet signer. */
export function TestAccountExperience({ view }: { view: AppView }) {
  const t = useT();
  const { lang } = useI18n();
  const session = useBovedaSession();
  const navigate = useNavigate();
  const state = useSyncExternalStore(subscribeTestAccount, getTestAccount, () => serverSnapshot);
  const [tour, setTour] = useState(false);
  const [menu, setMenu] = useState(false);
  const [method, setMethod] = useState("Coinbase");
  const send = dispatchTestAccount;
  const labels = { wallet: "Billetera", vaults: "Bóvedas", portfolio: "Mi Portafolio", activity: "Actividad de mi billetera" };
  const title = view === "wallet" || view === "vaults" || view === "portfolio" || view === "activity" ? labels[view] : "Cuenta de prueba";
  const firstLine = FIRST_FUND_STEPS[0];
  const amounts = testAmounts(state.operation, state.amount);
  const open = (operation: TestOperation) => { setTour(false); send({ type: "open", operation }); };
  const reset = () => { setTour(false); send({ type: "reset" }); void navigate({ to: "/wallet" }); };
  useEffect(() => {
    if (state.stage !== "working") return;
    const id = window.setTimeout(() => send({ type: "complete" }), 900);
    return () => window.clearTimeout(id);
  }, [state.stage]);

  return <div className="min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5"><OriginHomeLink aria-label={t("Bóveda Market · Ir al inicio")}><BrandLogo /></OriginHomeLink><Button variant="outline" onClick={() => setMenu(true)} aria-label={t("Abrir menú")}><Menu size={18} />{t("Menú")}</Button></header>
    <Sheet open={menu} onOpenChange={setMenu}><SheetContent><SheetTitle>{t("Cuenta de prueba")}</SheetTitle><div className="mt-5 grid gap-2"><Button variant="ghost" asChild><Link to="/actividad" onClick={() => setMenu(false)}>{t("Actividad")}</Link></Button><Button variant="ghost" asChild><Link to={lang === "en" ? "/en/guides" : "/guias"} onClick={() => setMenu(false)}>{t("Guías")}</Link></Button><Button variant="ghost" onClick={() => { setMenu(false); setTour(true); }}>{t("Tomar tour")}</Button><LanguageMenu /><ThemeToggle /><Button variant="outline" onClick={() => { send({ type: "reset" }); void session.logout().then(() => navigate({ to: "/" })); }}>{t("Cerrar sesión")}</Button></div></SheetContent></Sheet>
    <main className="mx-auto max-w-2xl space-y-4 px-5 pb-28">
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border py-2"><p className="text-xs font-semibold text-primary">{t("Cuenta de prueba · fondos ficticios")}</p><Button variant="ghost" size="sm" disabled={state.stage === "working"} onClick={reset}><RotateCcw size={14} />{t("Reiniciar como usuario nuevo")}</Button></div>
      <h1 className="font-display text-3xl font-semibold">{t(title)}</h1>
      {view === "wallet" && <>
        {state.invested === 0n && <section data-journey="reserve" className="border-y border-sofia-text/20 bg-sofia-surface/50 py-4">
          <div className="flex items-center gap-2"><Headset size={22} className="text-sofia-text" /><div><p className="text-xs font-semibold text-sofia-text">{t("¡Hola! Soy Sofía")}</p><p className="text-xs text-muted-foreground">{t("Te acompaño en todos los pasos para crear tu primera bóveda inteligente.")}</p></div></div>
          <h2 className="mt-3 flex items-start gap-2 font-display text-2xl font-bold leading-tight"><img src="/tokens/btc.svg" alt="" width={26} height={26} className="mt-0.5 shrink-0" />{t("Tu primera reserva personal de Bitcoin desde $20")}</h2>
          <Button className="sofia-fab mt-4 min-h-12 w-full whitespace-normal text-sofia-foreground" onClick={() => setTour(true)}><Headset size={18} />{t("Crear billetera y empezar mi reserva")}<ArrowRight size={16} /></Button>
          <p data-journey="access" className="mt-2 text-center text-xs text-muted-foreground">{t("Tu billetera está activa. Explora antes de depositar.")}</p>
        </section>}
        <div data-journey="vaults" className="grid grid-cols-3 gap-2">{([ ["/app", "Bóvedas", Vault], ["/portfolio", "Mi Portafolio", Wallet], ["/guias", "Guías", Headset] ] as const).map(([to, label, Icon]) => <Button key={to} variant="outline" className="h-auto min-h-12 whitespace-normal px-2 text-xs" asChild><Link to={to}><Icon size={16} className="shrink-0" />{t(label)}</Link></Button>)}</div>
        <section className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("Balance ficticio")}</p><p className="mt-1 font-display text-4xl">${usd(state.available + state.invested)}</p>
          <p className="mt-2 text-xs text-muted-foreground">{t("Disponible")}: ${usd(state.available)} · {t("Bóveda Bitcoin")}: ${usd(state.invested)}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">{([ ["receive", "Depositar USDC", Wallet], ["withdraw", "Retirar", Banknote], ["send", "Enviar", Send] ] as const).map(([operation, label, Icon]) => <Button key={operation} variant="outline" className="h-auto min-h-12 flex-col gap-1 px-2 text-xs" onClick={() => open(operation)}><Icon size={18} />{t(label)}</Button>)}</div>
        </section>
      </>}
      {(view === "vaults" || view === "portfolio") && <>
        <SofiaLine>{t(state.invested ? "Esta es tu reserva de prueba. Puedes cerrarla y ver los dólares ficticios disponibles." : "Aquí está la Bóveda Bitcoin. Comenzaremos con $20 y seguiré contigo paso a paso.")}</SofiaLine>
        <article className="rounded-lg border border-border bg-card p-4"><h2 className="flex items-center gap-2 font-display text-xl font-bold"><img src="/tokens/btc.svg" alt="" width={26} height={26} />{t("Bóveda Bitcoin")}</h2><p className="mt-4 font-display text-4xl">${usd(state.invested)}</p><p className="mt-2 text-xs text-muted-foreground">{t("Importes ilustrativos · sin intereses ni cotizaciones reales")}</p><Button className="mt-4 min-h-12 w-full" onClick={() => open("deposit")}>{t(state.invested ? "Depositar más" : "Comenzar con $20")}<ArrowRight size={16} /></Button>{state.invested > 0n && <Button variant="outline" className="mt-2 min-h-11 w-full" onClick={() => open("exit")}>{t("Cerrar y Liquidar")}</Button>}</article>
      </>}
      {view === "activity" && <section className="divide-y divide-border">{state.history.length ? state.history.map((row, index) => <div key={index} className="flex justify-between gap-3 py-3 text-sm"><span>{t(names[row.operation])}</span><span>${usd(row.amount)}</span></div>) : <p className="text-sm text-muted-foreground">{t("Todavía no hay movimientos simulados.")}</p>}</section>}
      {!["wallet", "vaults", "portfolio", "activity"].includes(view) && <p className="text-sm text-muted-foreground">{t("Esta cuenta ensaya la recarga y tu primera reserva. Las demás operaciones reales están fuera de esta prueba.")}</p>}
      <p className="text-xs leading-5 text-muted-foreground">{t("Simulación: no envíes dinero a esta cuenta para probar. No se solicitan firmas ni se activan permisos reales.")}</p>
    </main>
    <BottomNav active={view} guest={false} onSelect={() => {}} />
    <SofiaTour open={tour} onClose={() => setTour(false)} stations={stations} finishLabel={t("Continuar")} onFinish={() => { setTour(false); void navigate({ to: "/app" }); }} />
    <Dialog open={state.stage !== "idle"} onOpenChange={o => { if (!o) send({ type: "close" }); }}>
      <ActionSheetContent onInteractOutside={e => { if (state.stage === "working") e.preventDefault(); }} onEscapeKeyDown={e => { if (state.stage === "working") e.preventDefault(); }}>
        <DialogTitle className="pr-8 font-display text-xl">{t(names[state.operation])}</DialogTitle>
        <DialogDescription>{t("Fondos ficticios · no es una operación real")}</DialogDescription>
        {state.stage === "amount" && <div className="space-y-4">
          <SofiaLine>{state.operation === "deposit" && firstLine ? (lang === "en" ? firstLine.en : firstLine.es) : t("Elige una cantidad de prueba. Ningún dinero real entrará ni saldrá.")}</SofiaLine>
          <p className="text-center font-display text-4xl font-bold">${usd(state.amount)}</p>
          <div className="grid grid-cols-4 gap-2">{presets.map(n => <Button variant={state.amount === n * 1_000_000n ? "default" : "outline"} key={String(n)} onClick={() => send({ type: "amount", amount: n * 1_000_000n })}>${String(n)}</Button>)}</div>
          {state.operation === "deposit" && <label className="flex min-h-11 items-center gap-3 text-sm"><Checkbox checked={state.pilot} onCheckedChange={checked => { if (checked === true) send({ type: "accept" }); }} disabled={state.pilot} aria-label={t("Aceptar términos y condiciones")} /><span>{t("Acepto los")} <Link to={lang === "en" ? "/en/terms" : "/terminos"} target="_blank" className="underline">{t("términos y condiciones")}</Link> · {t("Piloto simulado")}</span></label>}
          {(state.operation === "send" || state.operation === "withdraw") && <p className="text-xs text-muted-foreground">{t("Disponible")}: ${usd(state.available)} · {t("Destino de prueba, sin dirección real")}</p>}
          <Button className="min-h-12 w-full" disabled={(state.operation === "deposit" && !state.pilot) || ((state.operation === "send" || state.operation === "withdraw") && state.available < state.amount)} onClick={() => send({ type: "continue" })}>{t("Continuar")}<ArrowRight size={16} /></Button>
        </div>}
        {state.stage === "funding" && <div className="space-y-4">
          <SofiaLine>{t("Aquí eliges cómo añadir dólares. En esta prueba simularemos su llegada sin abrir otra app.")}</SofiaLine>
          <div className="grid grid-cols-2 gap-2">{["Coinbase", t("Transferir desde otra app")].map(label => <Button className="h-auto min-h-12 whitespace-normal" key={label} variant={method === label ? "default" : "outline"} onClick={() => setMethod(label)}>{label === "Coinbase" && <img src="/brands/coinbase.svg" alt="" width={20} height={20} />}{label}</Button>)}</div>
          <p className="text-center font-display text-4xl">${usd(state.amount)}</p>
          <p className="text-xs text-muted-foreground">{t("No hay una dirección de recepción real en esta prueba.")}</p>
          <Button className="min-h-12 w-full" onClick={() => send({ type: "fund" })}>{t("Simular llegada de {amount}", { amount: `$${usd(state.amount)}` })}</Button>
        </div>}
        {state.stage === "review" && <div className="space-y-4">
          <FlowSteps current={1} /><SofiaLine>{t("Ya están disponibles. Revisemos el importe antes de confirmar la simulación.")}</SofiaLine>
          <dl className="space-y-2 text-sm"><div className="flex justify-between"><dt>{t("Importe ficticio")}</dt><dd>${usd(amounts.gross)}</dd></div><div className="flex justify-between"><dt>{t("Recibes")}</dt><dd className="font-semibold">${usd(amounts.net)}</dd></div></dl>
          <p className="text-xs text-muted-foreground">{t("Ejemplo simplificado: la activación, la reserva y los cambios de precio se calculan solo en operaciones reales.")}</p>
          <Button className="min-h-12 w-full" onClick={() => send({ type: "confirm" })}>{t("Confirmar simulación")}</Button>
        </div>}
        {state.stage === "working" && <div className="space-y-4"><FlowSteps current={2} /><WorkingLine text={t("Completando la simulación…")} /></div>}
        {state.stage === "receipt" && <ActionSuccess title={t("Simulación completada")} body={t("No hubo una operación real. El resultado aparece únicamente en tu cuenta de prueba.")} amount={{ value: usd(state.receiptAmount), unit: "$" }} details={[{ label: t("Operación"), value: t(names[state.operation]) }]} signature={null} destination={state.operation === "deposit" ? "/portfolio" : "/wallet"} onClose={() => send({ type: "close" })} />}
      </ActionSheetContent>
    </Dialog>
  </div>;
}