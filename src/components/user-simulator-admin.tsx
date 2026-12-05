import { useReducer } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronRight, CircleDollarSign, Headset, RotateCcw, ShieldCheck, Smartphone, Sparkles, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/google-button";
import { Switch } from "@/components/ui/switch";
import { useT } from "@/lib/i18n";
import { ACTIVATION_FEE_MICRO } from "@/lib/gas-refill";
import { initialUserSimulator, simulatorFundingTotal, USER_SIMULATOR_PRESETS, USER_SIMULATOR_TOUR_STEPS, userSimulatorTransition, type UserSimulatorStage } from "@/lib/user-simulator";

const usd = (micro: bigint) => `$${(Number(micro) / 1e6).toFixed(2)}`;
const stages: { key: UserSimulatorStage; label: string }[] = [
  { key: "visitor", label: "Visita" },
  { key: "tour", label: "Tour" },
  { key: "funding", label: "Google y piloto" },
  { key: "waiting", label: "Recarga" },
  { key: "review", label: "Revisión" },
  { key: "success", label: "Comprobante" },
];
const stageIndex = (stage: UserSimulatorStage) => stage === "catalog" ? 1 : stages.findIndex((item) => item.key === stage);

function Pilot({ active }: { active: boolean }) {
  const t = useT();
  return <p role="status" className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary"><span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-live shadow-[0_0_6px_var(--live)] motion-reduce:animate-none" />{active ? t("Piloto automático activado") : t("Piloto automático incluido")}</p>;
}

function StepDots({ step }: { step: 1 | 2 | 3 }) {
  const t = useT();
  return <div className="flex items-center gap-2" aria-label={t("Paso {n} de 3", { n: String(step) })}>{[1, 2, 3].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-primary" : "bg-muted"}`} />)}<span className="shrink-0 text-xs font-semibold text-muted-foreground">{t("Paso {n} de 3", { n: String(step) })}</span></div>;
}

function SofiaLine({ children }: { children: string }) {
  return <div className="flex items-start gap-2.5 rounded-2xl border border-sofia-text/25 bg-sofia-surface/50 p-3"><span className="sofia-fab grid size-9 shrink-0 place-items-center rounded-full text-sofia-foreground"><Headset size={18} /></span><p className="pt-1 text-sm leading-5">{children}</p></div>;
}

/** Interactive operator-only dummy app. The reducer never receives a credential and this component invokes no server or wallet API. */
export function UserSimulatorAdmin() {
  const t = useT();
  const [state, send] = useReducer(userSimulatorTransition, undefined, initialUserSimulator);
  const reset = () => send({ type: "reset" });
  const total = simulatorFundingTotal(state.amountMicro);
  const tour = [
    { area: "Tu reserva de Bitcoin", text: "Puedes comenzar desde $20 hasta $5,000. Te acompaño a conocer las bóvedas inteligentes y a revisar cada paso." },
    { area: "Tu billetera", text: "Con Google se crea una billetera de autocustodia con tecnología de Privy. Bóveda Market no custodia tus llaves ni tus fondos." },
    { area: "Explorar bóvedas", text: "Oprime Continuar para comenzar tu primera reserva estratégica personal de Bitcoin. Seguiré contigo paso a paso." },
  ];
  const currentTour = tour[state.tourStep] ?? tour[0]!;
  const currentStage = stageIndex(state.stage);
  return <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_390px] xl:items-start">
    <div className="space-y-4">
      <div className="rounded-2xl border border-primary/40 bg-primary/5 p-4">
        <p className="flex items-center gap-2 font-semibold"><Smartphone size={18} className="text-primary" />{t("Simulador de usuario nuevo")}</p>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">{t("Recorre la experiencia sin Google, sin correos y sin dinero real. Todo ocurre solo en esta pantalla.")}</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-3"><div><h3 className="font-display font-semibold">{t("Control de la simulación")}</h3><p className="mt-1 text-xs text-muted-foreground">{t("Reinicia para volver a la primera visita.")}</p></div><Button type="button" variant="outline" className="min-h-11" onClick={reset}><RotateCcw size={16} />{t("Reiniciar como usuario nuevo")}</Button></div>
        <ol aria-label={t("Progreso de la simulación")} className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">{stages.map((item, index) => <li key={item.key} className={`rounded-xl border px-2 py-2 text-center text-[11px] font-semibold ${index < currentStage ? "border-primary/30 bg-primary/5 text-primary" : index === currentStage ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}><span className="mx-auto mb-1 grid size-5 place-items-center rounded-full bg-muted">{index < currentStage ? <Check size={12} /> : index + 1}</span>{t(item.label)}</li>)}</ol>
        <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
          <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">{t("Cuenta")}</dt><dd className="mt-1 font-semibold">{state.account ? t("Simulada") : t("Visitante")}</dd></div>
          <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">{t("Disponible")}</dt><dd className="mt-1 font-semibold tabular-nums">{usd(state.balanceMicro)}</dd></div>
          <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">{t("Bóveda")}</dt><dd className="mt-1 font-semibold tabular-nums">{state.stage === "success" ? usd(state.amountMicro) : "$0.00"}</dd></div>
        </dl>
      </div>
      <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-primary" />{t("El simulador no crea cuentas, no abre Google, no guarda datos y no solicita firmas. Los importes son ejemplos ilustrativos.")}</p>
    </div>

    <div data-simulator-phone className="mx-auto w-full max-w-[390px] overflow-hidden rounded-[2rem] border-4 border-foreground/15 bg-background shadow-2xl">
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2 text-[10px] font-semibold text-muted-foreground"><span>{t("Vista de demostración")}</span><span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-primary" />{t("Sin dinero real")}</span></div>
      <div className="min-h-[650px] p-4" aria-live="polite">
        {state.stage === "visitor" && <div className="space-y-4">
          <div className="flex items-center gap-2 font-display text-lg font-bold"><Wallet size={20} className="text-primary" />{t("Billetera")}</div>
          <SofiaLine>{t("¡Hola! Soy Sofía. Te acompaño a crear tu primera reserva personal de Bitcoin.")}</SofiaLine>
          <div><h2 className="font-display text-2xl font-bold leading-tight">{t("Tu reserva personal de Bitcoin desde $20")}</h2><p className="mt-2 text-sm leading-5 text-muted-foreground">{t("Conoce las bóvedas y decide cada paso. Esta vista es una simulación.")}</p></div>
          <Button className="sofia-fab min-h-12 w-full text-sofia-foreground" onClick={() => send({ type: "start-tour" })}><Headset size={18} />{t("Hacer el tour guiado con Sofía")}<ArrowRight size={16} /></Button>
          <GoogleButton className="min-h-12 w-full" onClick={() => send({ type: "google" })}>{t("Crear tu wallet con Google")}</GoogleButton>
          <p className="text-center text-xs text-muted-foreground">{t("Aquí Google se simula: no se abrirá ninguna ventana.")}</p>
        </div>}

        {state.stage === "tour" && <div className="space-y-4">
          <div className="flex items-center justify-between"><p className="text-xs font-semibold text-sofia-text">{t("Tour con Sofía")}</p><Button variant="ghost" size="sm" className="min-h-11" onClick={() => send({ type: "close-tour" })}>{t("Cerrar")}</Button></div>
          <div className="flex gap-1" aria-hidden>{tour.map((item, index) => <span key={item.area} className={`h-1.5 flex-1 rounded-full ${index <= state.tourStep ? "bg-sofia-text" : "bg-muted"}`} />)}</div>
          <SofiaLine>{t(currentTour.text)}</SofiaLine>
          <div className="rounded-2xl border border-sofia-text/25 bg-card p-4"><p className="text-xs font-semibold uppercase tracking-wide text-sofia-text">{t(currentTour.area)}</p><div className="mt-4 grid place-items-center rounded-xl bg-sofia-surface/50 py-10"><Headset size={48} className="text-sofia-text" /></div><p className="mt-3 text-center text-xs text-muted-foreground">{t("Ejemplo ilustrativo del recorrido real")}</p></div>
          <div className="grid grid-cols-[auto_1fr] gap-2"><Button variant="outline" className="min-h-11" disabled={state.tourStep === 0} onClick={() => send({ type: "tour-back" })} aria-label={t("Atrás")}><ArrowLeft size={17} /></Button><Button className="min-h-11" onClick={() => send({ type: "tour-next" })}>{state.tourStep + 1 === USER_SIMULATOR_TOUR_STEPS ? t("Explorar bóvedas") : t("Siguiente")}<ArrowRight size={16} /></Button></div>
        </div>}

        {state.stage === "catalog" && <div className="space-y-4">
          <SofiaLine>{t("Aquí está la Bóveda Bitcoin. Comenzaremos con $20 y seguiré contigo paso a paso.")}</SofiaLine>
          <div className="overflow-hidden rounded-2xl border border-hot/40 bg-[image:var(--gradient-hot-surface)] text-hot-foreground shadow-[var(--shadow-hot)]">
            <div className="bg-[image:var(--gradient-hot)] p-4"><p className="flex items-center gap-2 font-display text-xl font-black"><img src="/tokens/btc.svg" alt="" width={26} height={26} />{t("Bóveda Bitcoin")}</p></div>
            <div className="space-y-3 p-4"><p className="text-sm text-hot-muted">{t("Tu primera reserva estratégica personal")}</p><p className="font-display text-4xl font-black">$20</p><Pilot active={false} /><GoogleButton className="min-h-12 w-full" onClick={() => send({ type: "google" })}>{t("Crear tu wallet con Google")}</GoogleButton></div>
          </div>
        </div>}

        {state.stage === "funding" && <div className="space-y-4">
          <StepDots step={1} />
          <div><p className="text-xs font-semibold text-primary">{t("Cuenta simulada lista · apertura automática")}</p><h2 className="mt-1 font-display text-xl font-bold">{t("¿Con cuánto quieres comenzar en Bóveda Bitcoin?")}</h2></div>
          <div className="rounded-2xl border border-border p-4 text-center"><p className="text-xs text-muted-foreground">{t("Cantidad ($)")}</p><p className="mt-1 font-display text-4xl font-bold tabular-nums">{usd(state.amountMicro)}</p><div className="mt-3 grid grid-cols-4 gap-2">{USER_SIMULATOR_PRESETS.map((amount) => <Button key={amount.toString()} type="button" size="sm" variant={state.amountMicro === amount ? "default" : "secondary"} onClick={() => send({ type: "amount", amountMicro: amount })}>${Number(amount / 1_000_000n)}</Button>)}</div></div>
          <dl className="grid gap-2 rounded-xl bg-muted p-4 text-sm"><div className="flex justify-between"><dt className="text-muted-foreground">{t("Para tu bóveda")}</dt><dd>{usd(state.amountMicro)}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">{t("Activación de cuenta digital (única vez)")}</dt><dd>+{usd(ACTIVATION_FEE_MICRO)}</dd></div><div className="flex justify-between border-t border-border pt-2 font-semibold"><dt>{t("Total a fondear")}</dt><dd>{usd(total)}</dd></div></dl>
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-3"><div className="flex min-h-11 items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm font-semibold"><span className="h-2 w-2 animate-pulse rounded-full bg-live shadow-[0_0_6px_var(--live)] motion-reduce:animate-none" /><span>{t("Acepto los")} <a href="/terminos" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{t("términos y condiciones")}</a></span></span><Switch checked={state.autopilot} disabled={state.autopilot} onCheckedChange={(checked) => { if (checked) send({ type: "authorize-autopilot" }); }} aria-label={t("Aceptar términos y condiciones")} /></div></div>
          <div className="grid grid-cols-[auto_1fr] gap-2"><Button variant="outline" className="min-h-11" onClick={reset}>{t("Cancelar")}</Button><Button className="min-h-11" disabled={!state.autopilot} onClick={() => send({ type: "continue-funding" })}>{t("Continuar")}<ChevronRight size={16} /></Button></div>
        </div>}

        {state.stage === "waiting" && <div className="space-y-4">
          <StepDots step={2} />
          <div><h2 className="font-display text-xl font-bold">{t("Añade {amount} a tu billetera", { amount: usd(total) })}</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">{t("Cuando lleguen los dólares, revisarás una cotización nueva antes de autorizar.")}</p></div>
          <Pilot active />
          <div className="rounded-2xl border border-border bg-card p-4"><div className="flex items-center gap-3"><img src="/brands/coinbase.svg" alt="" className="size-10" /><div><p className="font-semibold">Coinbase</p><p className="text-xs text-muted-foreground">{t("Compra simulada de dólares")}</p></div><span className="ml-auto rounded-full bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary">{t("Recomendado")}</span></div><p className="mt-4 font-display text-3xl font-bold">{usd(total)}</p></div>
          <Button className="min-h-12 w-full" onClick={() => send({ type: "funds-arrived" })}><CircleDollarSign size={18} />{t("Simular llegada de {amount}", { amount: usd(total) })}</Button>
          <Button variant="outline" className="min-h-11 w-full" onClick={reset}>{t("Cancelar simulación")}</Button>
        </div>}

        {state.stage === "review" && <div className="space-y-4">
          <StepDots step={3} />
          <div><h2 className="font-display text-xl font-bold">{t("Revisa tu depósito")}</h2><p className="mt-1 text-sm text-muted-foreground">{t("Cotización de demostración. Nada se enviará.")}</p></div>
          <Pilot active />
          <dl className="grid gap-3 rounded-2xl border border-border bg-card p-4 text-sm"><div className="flex justify-between"><dt className="text-muted-foreground">{t("Depósito")}</dt><dd>{usd(state.amountMicro)}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">{t("Activación de cuenta digital (única vez)")}</dt><dd>{usd(ACTIVATION_FEE_MICRO)}</dd></div><div className="flex justify-between border-t border-border pt-3 font-semibold"><dt>{t("Sale de tu billetera")}</dt><dd>{usd(total)}</dd></div><div className="flex justify-between"><dt className="font-semibold">{t("Llega a tu bóveda")}</dt><dd className="font-display text-lg font-bold text-primary">{usd(state.amountMicro)}</dd></div></dl>
          <Button className="min-h-12 w-full" onClick={() => send({ type: "authorize-deposit" })}><Sparkles size={18} />{t("Autorizar depósito de demostración")}</Button>
          <Button variant="outline" className="min-h-11 w-full" onClick={reset}>{t("Cancelar")}</Button>
        </div>}

        {state.stage === "success" && <div className="grid justify-items-center gap-4 py-5 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground"><CheckCircle2 size={36} /></span>
          <div><h2 className="font-display text-2xl font-bold">{t("¡Reserva de demostración creada!")}</h2><p className="mt-2 text-sm leading-5 text-muted-foreground">{t("Así se ve el comprobante final. No hubo una operación real.")}</p></div>
          <p className="font-display text-4xl font-bold">{usd(state.amountMicro)}</p>
          <Pilot active />
          <dl className="grid w-full gap-2 rounded-xl border border-border p-4 text-left text-sm"><div className="flex justify-between"><dt className="text-muted-foreground">{t("Operación")}</dt><dd>{t("Depósito simulado")}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">{t("Destino")}</dt><dd>{t("Bóveda Bitcoin")}</dd></div></dl>
          <Button className="min-h-12 w-full" onClick={reset}><RotateCcw size={17} />{t("Reiniciar como usuario nuevo")}</Button>
        </div>}
      </div>
      <div className="border-t border-border bg-card px-4 py-3 text-center text-[10px] text-muted-foreground">{t("Simulación privada del operador · sin conexión")}</div>
    </div>
  </section>;
}
