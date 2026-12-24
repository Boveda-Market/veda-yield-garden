import { canTrack } from "@/lib/consent";
import { isTestAccount } from "@/lib/test-account";
import { readJourneyDraft } from "@/lib/journey-attribution";
import { recordJourneyObservation } from "@/lib/journey-analytics.functions";
import { useT } from "@/lib/i18n";
import { SignalErrorCard } from "@/components/signal-error";
import { useEffect, useState , useRef} from "react";
import { createPortal } from "react-dom";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ActivationSheet } from "@/components/gas-refill-card";
import { LoaderCircle, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionSuccess } from "@/components/action-success";
import { DepositProgress, FundedDepositProgress } from "@/components/deposit-progress";
import { InstallAppBanner } from "@/components/install-app";
import { markTrumpTouched } from "@/lib/weekly-ad";
import { useBovedaSession, type SignStage } from "@/hooks/use-boveda-session";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { preparePilotDeposit, trackSentTransaction } from "@/lib/pilot-deposit.functions";
import { sentProof, trustedStatus } from "@/lib/sent-transactions";
import { prepareGasRefill } from "@/lib/gas-refill.functions";
import { getRealWallet } from "@/lib/solana.functions";
import { prepareRealRebalance } from "@/lib/rebalance.functions";
import { decimalToUnits, unitsToDecimal } from "@/lib/onboarding";
import { DEPOSIT_VAULTS, pilotInput, transientPreparation, type TrackedStatus } from "@/lib/pilot-deposit";
import { fitToBalance, retryRead } from "@/lib/deposit-fit";
import { fundedDeposit } from "@/lib/deposit-funding";
import { isDlmmVault } from "@/lib/solana-data";
import { notify } from "@/lib/notify";

// "waiting": the deposit was sent and its outcome is still unknown; it is checked quietly, never signed again.
type Step = "idle" | "activating" | "preparing" | "signing" | "confirming" | "waiting" | "done" | "error";
// Bounded read/preparation retries; never wrap signAndSend or a broadcast.
const READ_RETRY_DELAYS = [800, 2_000, 4_000, 6_000, 8_000, 10_000] as const;
const CONFIRMATION_ATTEMPTS = 180;
const RESERVE_DISCOVERY_ATTEMPTS = 60;
const WAITING_CHECKS = 60;
const WAITING_EVERY_MS = 5_000;
/** Polls after which the wait text admits the network is slow (about 15 seconds). */
const SLOW_AFTER = 12;
const labels: Record<Step, string> = { idle: "", activating: "Preparando tu cuenta…", preparing: "Preparando tu depósito…", signing: "Aprueba en tu billetera…", confirming: "Aprobado. Confirmando tu depósito…", waiting: "", done: "", error: "" };

/** Selected real deposit with fresh simulation and owner signature. */
export function PilotDeposit({ vaultId, amount: typedAmount, position: givenPosition, migrate, usdc, autoStart = false, allowFundingFit = false, onAutoStart, onBusyChange, onClose, onDoneChange, onAmountFit, onInterventionChange, hideAutomaticConfirm = false, confirmLabel, disabled = false }: { disabled?: boolean; hideAutomaticConfirm?: boolean; onInterventionChange?: (needed: boolean) => void; confirmLabel?: string; onAmountFit?: (amount: string) => void; autoStart?: boolean; allowFundingFit?: boolean; onAutoStart?: (() => boolean) | undefined; usdc?: bigint | undefined; vaultId: string; amount: string; position?: string | undefined; migrate?: boolean; onBusyChange: (busy: boolean) => void; onClose?: () => void; onDoneChange?: (done: boolean) => void }) {
  const t = useT();
  const session = useBovedaSession();
  const { walletAddress, signAndSend } = session;
  const prepare = useServerFn(preparePilotDeposit);
  const prepareRebalance = useServerFn(prepareRealRebalance);
  const reportAffiliate = useAffiliateReport();
  const track = useServerFn(trackSentTransaction);
  /** Read-only: an unreadable status counts as pending. With the bytes this tab sent, the server can also answer "expired". */
  const readSent = async (sig: string): Promise<TrackedStatus> => {
    const signed = sentProof(sig);
    return trustedStatus(sig, (await track({ data: { signature: sig, ...(signed ? { signed } : {}) } }).catch(() => ({ status: "pending" as TrackedStatus }))).status);
  };
  const [slow, setSlow] = useState(false);
  const prepareGas = useServerFn(prepareGasRefill);
  const readWallet = useServerFn(getRealWallet);
  // Activation already paid in this tap: a later failure must say so instead of "no money moved".
  const [activated, setActivated] = useState(false);
  const paidRef = useRef(false);
  const runningRef = useRef(false);
  const sentRef = useRef<string | null>(null);
  // Closing the card after sending never aborts the already-running confirmation loop.
  const dismissed = useRef(false);
  const depositedPosition = useRef<string | null>(null);
  const queryClient = useQueryClient();
  const [needsReserve, setNeedsReserve] = useState(false);
  const [fundingChecked, setFundingChecked] = useState(false);
  // Discovery and reserve confirmation stay on stage 2 until deposit preparation succeeds.
  const [reserveResolved, setReserveResolved] = useState(false);
  const [veilTarget, setVeilTarget] = useState<HTMLElement | null>(null);
  useEffect(() => { setVeilTarget(document.body); }, []);
  // One position per vault: when the server reports this vault is already open, the dollars go into that position.
  const [foundPosition, setFoundPosition] = useState<string | null>(null);
  const position = givenPosition ?? foundPosition ?? undefined;
  // After the activation is paid from the same dollars, the deposit shrinks to what is left.
  const [fitted, setFitted] = useState<string | null>(null);
  useEffect(() => { setFitted(null); }, [typedAmount]);
  const amount = fitted ?? typedAmount;
  const [charge, setCharge] = useState<{ feeMicro: bigint; reserveMicro: bigint } | null>(null);
  const runRef = useRef<(auto?: boolean) => Promise<void>>(async () => {});
  const [step, setStep] = useState<Step>("idle");
  const [signStage, setSignStage] = useState<SignStage>("connecting");
  const signAbortRef = useRef<AbortController | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  function signWithStages(bytes: Uint8Array): Promise<string> {
    const controller = new AbortController();
    signAbortRef.current = controller;
    setSignStage("connecting");
    return signAndSend(bytes, { onStage: setSignStage, signal: controller.signal }).finally(() => {
      if (signAbortRef.current === controller) signAbortRef.current = null;
    });
  }
  /** The embedded wallet shows no prompt, so a signature that timed out was never sent: sign freshly prepared bytes once before asking for a tap. */
  async function signPatiently(first: string, again: () => Promise<string | null>): Promise<string> {
    const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    try { return await signWithStages(bytes(first)); }
    catch (error) {
      if (!(error instanceof Error) || error.name !== "SignTimeout" || session.externalWallet) throw error;
      const next = await again().catch(() => null);
      if (!next) throw error;
      return signWithStages(bytes(next));
    }
  }
  function signErrorText(error: unknown, fallback: string, suffix: string): string {
    if (error instanceof Error && (error.name === "SignTimeout" || error.name === "SignerNotReady")) return `${t(error.message)}${suffix}`;
    if (error instanceof Error && error.name === "SendTimeout") return t(error.message);
    return `${t(fallback)}${suffix}`;
  }
  const [signature, setSignature] = useState<string | null>(null);
  const [status, setStatus] = useState<TrackedStatus | null>(null);
  const eligible = (DEPOSIT_VAULTS as readonly string[]).includes(vaultId);
  const busy = step === "activating" || step === "preparing" || step === "signing" || step === "confirming";
  const depositMicro = decimalToUnits(amount.replace(/,/g, "") || "0", 6) ?? undefined;
  const valid = pilotInput.safeParse({ wallet: walletAddress, vaultId, amount, ...(position ? { position } : {}), ...(migrate ? { migrate: true } : {}) });
  useEffect(() => { setMessage(null); }, [typedAmount, walletAddress]);
  useEffect(() => { onBusyChange(busy); }, [busy, onBusyChange]);
  useEffect(() => { onDoneChange?.(step === "done"); }, [step, onDoneChange]);

  // Migration step 2 runs on its own: the user already approved the move.
  const autoRan = useRef(false);
  const [autoDeclined, setAutoDeclined] = useState(false);
  useEffect(() => { if (autoStart && !disabled && !autoRan.current && walletAddress && valid.success && step === "idle") { autoRan.current = true; if (!onAutoStart || onAutoStart()) void run(true); else setAutoDeclined(true); } }); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { onInterventionChange?.(autoDeclined || needsReserve || step === "error" || step === "waiting"); }, [autoDeclined, needsReserve, step, onInterventionChange]);

  /** Same tap as the deposit: pays the account activation from the same dollars and returns the amount that still fits. "sheet" = dollars fall short or no quote, so the add-funds sheet takes over. */
  async function activateInline(want: string): Promise<{ amount: string } | "sheet" | null> {
    if (!walletAddress) return null;
    const base = { wallet: walletAddress, activation: true as const, vault: vaultId, ...(migrate ? { migrate: true as const } : {}) };
    // Quote and balance are reads: a hiccup retries on its own instead of sending the person to add funds.
    const [q, w] = await Promise.all([retryRead(() => prepareGas({ data: { ...base, quoteOnly: true } }), (r) => r.success || r.ready === true, READ_RETRY_DELAYS), retryRead(() => readWallet({ data: { wallet: walletAddress } }), (r) => r.success, READ_RETRY_DELAYS)]);
    // Reserve already in the wallet (it landed a moment ago): nothing to pay, go straight to the deposit.
    if (q && !q.success && q.ready) return { amount: want };
    if (!q?.success || !w?.success) return "sheet";
    const quoted = BigInt(q.chargeMicro), balance = decimalToUnits(w.data.usdc, 6) ?? 0n, wanted = decimalToUnits(want.replace(/,/g, ""), 6) ?? 0n;
    if (quoted === 0n) return { amount: want };
    if (balance < quoted + 500_000n) return "sheet";
    setStep("activating");
    // Preparing bytes is safe to repeat; balance/permission failures stop immediately.
    const r = await retryRead(() => prepareGas({ data: base }),
      (r) => r.success || r.ready === true || !/verifica|verificar|verificación|no está disponible|no se pudo preparar/i.test(r.error) || /suficientes|saldo|permiso|cancel/i.test(r.error), READ_RETRY_DELAYS);
    if (r && !r.success && r.ready) return { amount: want };
    if (!r?.success || !r.transaction) { setStep("error"); setMessage(`${r && !r.success ? t(r.error) : t("No se pudo preparar la activación.")} ${t("No se movió dinero.")}`); return null; }
    // The final reserve price must still leave the minimum BEFORE signing the refill.
    if (balance < BigInt(r.chargeMicro) + 500_000n) { setStep("error"); setMessage(t("El saldo recibido no alcanza para la reserva y el depósito mínimo. No hemos cobrado la reserva.")); return null; }
    let sig: string;
    // The reserve really signed: the first preparation, or the fresh one after a signature that timed out.
    let paid = r;
    try {
      sig = await signPatiently(r.transaction, async () => {
        const next = await prepareGas({ data: base });
        // Same guard as the first attempt: the refreshed price must still leave the minimum deposit.
        if (!next.success || !next.transaction || balance < BigInt(next.chargeMicro) + 500_000n) return null;
        paid = next;
        return next.transaction;
      });
    }
    catch (error) { console.error("[pilot-deposit] activation", error instanceof Error ? error.message.slice(0, 160) : ""); setStep("error"); setMessage(signErrorText(error, "No se completó la aprobación.", ` ${t("No se movió dinero.")}`)); return null; }
    let reserveConfirmed = false;
    setCharge({ feeMicro: 0n, reserveMicro: BigInt(paid.chargeMicro) }); setActivated(true); paidRef.current = true;
    for (let attempt = 0; attempt < CONFIRMATION_ATTEMPTS; attempt++) {
      const next = await readSent(sig);
      if (next === "failed") { setActivated(false); paidRef.current = false; setCharge(null); setStep("error"); setMessage(t("La red rechazó la activación. Tu dinero sigue en tu billetera.")); return null; }
      // Never landed and never will: nothing was charged, so a new approval is safe.
      if (next === "expired") { setActivated(false); paidRef.current = false; setCharge(null); setStep("error"); setMessage(t("La red estaba congestionada y no procesó la activación a tiempo. No se cobró nada: toca «Presiona para continuar».")); return null; }
      if (next !== "pending") { reserveConfirmed = true; break; }
      await new Promise((resolve) => setTimeout(resolve, attempt < 3 ? 400 : attempt < 8 ? 800 : 2_000));
    }
    if (!reserveConfirmed) { setStep("error"); setMessage(t("La confirmación tarda más de lo habitual. Revisa tu billetera antes de intentarlo otra vez.")); return null; }
    // The price can move between the quote and the signed refill: fit to what was really charged, never to the earlier estimate.
    const total = BigInt(paid.chargeMicro);
    const fit = balance - total < wanted ? (balance - total > 0n ? balance - total : 0n) : wanted;
    setCharge({ feeMicro: 0n, reserveMicro: total }); setActivated(true); paidRef.current = true;
    void queryClient.invalidateQueries({ queryKey: ["real-solana", walletAddress] }, { cancelRefetch: false });
    const amount = unitsToDecimal(fit, 6);
    if (fit !== wanted) { setFitted(amount); onAmountFit?.(amount); }
    return { amount };
  }

  /** Applies a status read of the sent deposit. True once it is settled (done, rejected or expired); false while still on its way. */
  function settleSent(sig: string, next: TrackedStatus): boolean {
    setStatus(next);
    if (next === "pending") return false;
    if (next === "failed" || next === "expired") {
      if (dismissed.current) notify("info", t("Tu depósito no se completó"), t("Revisa tu saldo en Billetera antes de volver a depositar."));
      // Nothing was deposited, so the next tap may prepare a fresh deposit instead of re-reading this one forever.
      sentRef.current = null; setSignature(null); setStep("error");
      setMessage(t(next === "failed" ? "La red rechazó el depósito. Tu dinero sigue en tu billetera." : "La red estaba congestionada y no procesó tu depósito a tiempo. Tu dinero sigue seguro en tu billetera: toca «Presiona para continuar» para aprobarlo otra vez."));
      for (const k of ["real-solana", "my-wallet"]) void queryClient.invalidateQueries({ queryKey: [k, walletAddress] });
      return true;
    }
    setStep("done");
    if (dismissed.current) notify("success", t("¡Depósito exitoso!"), t("Puedes ver tu bóveda en Mi Portafolio."));
    if (!migrate && !isTestAccount(session)) {
      void (async () => {
        if (!(await canTrack("analytics"))) return;
        const token = await session.getAccessToken?.(); if (!token) return;
        const draft = readJourneyDraft();
        const verified = await recordJourneyObservation({ data: { token, moment: "deposit", source: draft?.source ?? "other", guided: !!draft?.eligible, completed: !!draft?.completed, wallet: walletAddress!, signature: sig, vaultId: vaultId as never } });
        if (!verified.ok) return;
        const properties = { vault: vaultId, guided: verified.guided === true };
        window.__lovableEvents?.track?.("project.vault_deposit_verified", properties);
        window.gtag?.("event", "vault_deposit_verified", properties);
        window.clarity?.("event", "vault_deposit_verified");
      })().catch(() => {});
    }
    void reportAffiliate(sig, "deposit", { amountUsd: amount.replace(/,/g, ""), vault: vaultId.toUpperCase().slice(0, 20) });
    for (const k of ["real-solana", "my-wallet", "my-wallet-tokens", "meteora-history", "start-guide"]) void queryClient.invalidateQueries({ queryKey: [k, walletAddress] });
    return true;
  }

  // While the outcome is unknown, keep looking on our own for a few minutes; the button stays as a manual check.
  useEffect(() => {
    if (step !== "waiting") return;
    let checks = 0, stopped = false;
    const id = setInterval(() => {
      const sig = sentRef.current;
      if (stopped || !sig || ++checks > WAITING_CHECKS) { clearInterval(id); return; }
      void readSent(sig).then((next) => { if (!stopped && sentRef.current === sig) settleSent(sig, next); });
    }, WAITING_EVERY_MS);
    return () => { stopped = true; clearInterval(id); };
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  runRef.current = (a?: boolean) => run(a);
  async function run(auto = false) {
    if (!walletAddress || busy || runningRef.current || disabled || !eligible || !valid.success) return;
    if (sentRef.current) {
      // Already sent: only look at that same operation. A new approval is offered only once it is known not to have moved money.
      const next = await readSent(sentRef.current);
      if (!settleSent(sentRef.current, next) && step !== "waiting") setStep("waiting");
      return;
    }
    runningRef.current = true;
    setMessage(null); setSignature(null); setStatus(null); setSlow(false); setStep("preparing");
    // Paid in this same tap: later messages must not claim that no money moved.
    const unmoved = () => (activated || paidRef.current ? "" : ` ${t("No se movió dinero.")}`);
    try {
      let data = valid.data;
      if (allowFundingFit) {
        // Fresh read-only preflight, never pay the reserve before checking that a vault can open.
        const [q, w] = await Promise.all([
          isDlmmVault(vaultId) ? retryRead(() => prepareGas({ data: { wallet: walletAddress, activation: true, vault: vaultId, quoteOnly: true } }), (r) => r.success || r.ready === true, READ_RETRY_DELAYS) : Promise.resolve({ success: false as const, ready: true }),
          retryRead(() => readWallet({ data: { wallet: walletAddress } }), (r) => r.success, READ_RETRY_DELAYS),
        ]);
        if (!q || (!q.success && !q.ready) || !w?.success) throw new Error("funding-preflight");
        const reserve = q.success ? BigInt(q.chargeMicro) : 0n;
        const wanted = decimalToUnits(data.amount, 6) ?? 0n;
        const fit = fundedDeposit(wanted, decimalToUnits(w.data.usdc, 6) ?? 0n, reserve);
        if (fit == null) { setStep("error"); setMessage(t("El saldo recibido no alcanza para la reserva y el depósito mínimo. No hemos cobrado la reserva.")); return; }
        if (fit !== wanted) { const next = unitsToDecimal(fit, 6); data = { ...data, amount: next }; setFitted(next); onAmountFit?.(next); }
        setFundingChecked(true);
      }
      /** Fresh simulation only (nothing is signed): network hiccups and a busy market retry on their own. */
      const simulate = async () => {
        let out: Awaited<ReturnType<typeof prepare>> | null = null;
        for (let attempt = 0; attempt <= READ_RETRY_DELAYS.length; attempt++) {
          try {
            out = await prepare({ data });
            // A gap of a cent or less never sends anyone to add funds: deposit what is there, never more than authorized.
            if (!out.success && out.availableMicro != null) {
              const wanted = decimalToUnits(data.amount.replace(/,/g, ""), 6) ?? 0n;
              const fit = allowFundingFit ? fundedDeposit(wanted, BigInt(out.availableMicro), 0n) : fitToBalance(wanted, BigInt(out.availableMicro));
              if (fit == null || fit === wanted) return out;
              const next = unitsToDecimal(fit, 6);
              data = { ...data, amount: next }; setFitted(next); onAmountFit?.(next);
              continue;
            }
            // Only the sanitized upstream read failure is transient at the pool stage;
            // ownership, locked positions and real shortfalls must stop immediately.
            if (!transientPreparation(out)) return out;
          } catch (error) { if (attempt === READ_RETRY_DELAYS.length) throw error; }
          const delay = READ_RETRY_DELAYS[attempt];
          if (delay != null) await new Promise((resolve) => setTimeout(resolve, delay));
        }
        if (!out) throw new Error("prepare");
        return out;
      };
      let prepared = await simulate();
      if (!prepared.success && prepared.existingPosition && !data.position) {
        setFoundPosition(prepared.existingPosition);
        data = { ...data, position: prepared.existingPosition };
        prepared = await simulate();
      }
      const target = data.position;
      // Out-of-range position: re-centre it first (one approval), then add the new dollars to the centred position.
      if (!prepared.success && prepared.outOfRange && target) {
        // Preparing the re-centring signs nothing: a hiccup retries on its own.
        const rb = await retryRead(() => prepareRebalance({ data: { wallet: walletAddress, position: target, vaultId: vaultId as never, prepare: true } }), (r) => r.success && !!r.prepared);
        if (!rb?.success || !rb.prepared) { setStep("error"); setMessage(`${rb ? t(rb.message) : t("No se pudo preparar el depósito.")} ${t("No se movió dinero.")}`); return; }
        setStep("signing");
        let rbSig: string;
        try { rbSig = await signWithStages(Uint8Array.from(atob(rb.prepared.transaction), (c) => c.charCodeAt(0))); }
        catch (error) { setStep("error"); setMessage(signErrorText(error, "Cancelaste la aprobación.", ` ${t("No se movió dinero.")}`)); return; }
        setStep("confirming"); 
        let ok = false;
        for (let attempt = 0; attempt < CONFIRMATION_ATTEMPTS && !ok; attempt++) {
          const next = await readSent(rbSig);
          if (next === "expired") { setStep("error"); setMessage(t("La red estaba congestionada y no procesó el recentrado a tiempo. Tu dinero sigue en tu bóveda: toca «Presiona para continuar».")); return; }
          if (next === "failed") { setStep("error"); setMessage(t("La red rechazó el recentrado. Tu dinero sigue en tu billetera.")); return; }
          if (next !== "pending") ok = true; else await new Promise((resolve) => setTimeout(resolve, attempt < 3 ? 400 : attempt < 8 ? 800 : 2_000));
        }
        if (!ok) { setStep("error"); setMessage(t("La confirmación tarda más de lo habitual. Revisa tu billetera antes de intentarlo otra vez.")); return; }
        for (const k of ["real-solana", "my-wallet"]) void queryClient.invalidateQueries({ queryKey: [k, walletAddress] });
        setStep("preparing");
        prepared = await simulate();
      }
      if (!prepared.success && prepared.stage === "reserve") {
        // One tap: activation and deposit run back to back in this same card, never in a second sheet.
        const inline = activated ? { amount: data.amount } : await activateInline(data.amount);
        if (inline === "sheet") { setStep("idle"); setNeedsReserve(true); return; }
        if (!inline) return;
        data = { ...data, amount: inline.amount };
        setStep("preparing");
        // The reserve can take a few seconds to show on the network: keep checking with the bar moving instead of stopping.
        for (let attempt = 0; attempt < RESERVE_DISCOVERY_ATTEMPTS; attempt++) {
          prepared = await simulate();
          if (prepared.success || prepared.stage !== "reserve") break;
          await new Promise((resolve) => setTimeout(resolve, 2_000));
        }
        if (!prepared.success && prepared.stage === "reserve") { setStep("error"); setMessage(t("Tu reserva todavía se está confirmando. Espera unos segundos y vuelve a intentar.")); return; }
      }
      if (!prepared.success || !prepared.prepared) { setStep("error"); setMessage(`${t(prepared.message)}${unmoved()}`); return; }
      setReserveResolved(true);
      depositedPosition.current = prepared.prepared.position;
      setStep("signing");
      let sig: string;
      try {
        sig = await signPatiently(prepared.prepared.transaction, async () => {
          setStep("preparing");
          const next = await simulate();
          if (!next.success || !next.prepared) return null;
          depositedPosition.current = next.prepared.position;
          setStep("signing");
          return next.prepared.transaction;
        });
      }
      catch (error) {
        const detail = error instanceof Error ? error.message.slice(0, 160) : "";
        console.error("[pilot-deposit] wallet", detail);
        setStep("error"); setMessage(signErrorText(error, "Cancelaste la aprobación.", unmoved())); return;
      }
      sentRef.current = sig; setSignature(sig); setStep("confirming");
      await new Promise((resolve) => setTimeout(resolve, 400));
      for (let attempt = 0; attempt < CONFIRMATION_ATTEMPTS; attempt++) {
        if (settleSent(sig, await readSent(sig))) return;
        if (attempt === SLOW_AFTER) setSlow(true);
        await new Promise((resolve) => setTimeout(resolve, attempt < 3 ? 400 : attempt < 8 ? 800 : 2_000));
      }
      // Outcome still unknown: free the screen and keep checking quietly. Never an error, never a second approval.
      setStep("waiting");
    } catch { setStep("error"); setMessage(`${t("No se pudo preparar el depósito.")}${unmoved()}`); }
    finally { runningRef.current = false; }
  }

  const signingText = signStage === "sending" ? t("Enviando a la red…") : signStage === "connecting" ? t("Conectando tu billetera…") : session.externalWallet ? t("Aprueba en tu billetera…") : t("Firmando autorización…");
  const waitText = step === "signing" ? signingText : step === "confirming" && slow ? t("La red está tardando un poco. Seguimos confirmando tu depósito…") : t(labels[step]);
  const canCancelSign = step === "signing" && signStage !== "sending";
  if (!eligible) return <p className="border-t border-border pt-4 text-xs text-muted-foreground">{t("Los depósitos no están disponibles para esta bóveda.")}</p>;
  if (step === "done" && vaultId === "trump") markTrumpTouched();
  if (step === "done") return <>
    <p role="status" className="sr-only">{t("Depósito confirmado en la red (")}{t(status === "finalized" ? "finalizado" : "confirmado")}).</p>
    <ActionSuccess expectedPosition={depositedPosition.current ? { address: depositedPosition.current, vaultId } : undefined} title={migrate ? t("¡Cambio de bóveda listo!") : t("¡Depósito exitoso!")} body={migrate ? t("Lo que moviste ya está generando en la nueva bóveda.") : t("Tu bóveda ya está generando intereses. Síguela cuando quieras en Mi Portafolio: balance, ganancias y lo que tienes por cosechar.")} {...(migrate ? {} : { doneLabel: t("Ver mi bóveda en Mi Portafolio") })} amount={{ value: amount, unit: "$" }} details={[{ label: t("Operación"), value: migrate ? t("Cambio de bóveda") : t("Depósito en bóveda") }, { label: t("Destino"), value: t("Bóveda {v}", { v: vaultId.toUpperCase() }) }, ...(charge ? [...(charge.feeMicro > 0n ? [{ label: t("Cargo por servicio de activación"), value: `$${(Number(charge.feeMicro) / 1e6).toFixed(2)}` }] : []), { label: t("Reserva de operaciones"), value: `$${(Number(charge.reserveMicro) / 1e6).toFixed(2)}` }] : [])]} signature={signature} onClose={() => { if (onClose) onClose(); else setStep("idle"); }} />
    {/* Best moment to suggest the app: money just started working. Hidden inside the installed app. */}
    {!migrate && <div className="mt-3"><InstallAppBanner text={t("Instala Bóveda Market y mira crecer tus intereses en 1 toque.")} /></div>}
  </>;
  return <section aria-labelledby="pilot-title" className="grid gap-3 text-sm">
    <h3 id="pilot-title" className="sr-only">{t("Confirmar depósito")}</h3>
    {!walletAddress ? <p className="text-xs text-muted-foreground">{t("Inicia sesión con una wallet para firmar.")}</p> : <>
      {busy && (allowFundingFit && veilTarget ? createPortal(<div data-testid="funded-deposit-veil" className="fixed inset-0 z-[100] grid place-items-center bg-background/95 p-5 backdrop-blur-sm"><FundedDepositProgress adding={!!position} stage={!fundingChecked ? 1 : !reserveResolved ? 2 : 3} text={waitText} onClose={step === "confirming" && signature && onClose ? () => { dismissed.current = true; onClose(); } : undefined} /></div>, veilTarget) : <DepositProgress stage={step === "confirming" ? 3 : step === "signing" ? 2 : 1} text={waitText} />)}
      {step === "waiting" && <div role="status" data-testid="deposit-on-its-way" className="grid gap-2 rounded-2xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-sm font-semibold">{t("Tu depósito sigue en camino")}</p>
        <div aria-hidden="true" className="wait-bar relative h-2 overflow-hidden rounded-full bg-primary/40" />
        <p className="text-xs leading-5 text-muted-foreground">{t("La red está tardando más de lo normal. Lo seguimos comprobando por ti: no tienes que aprobar nada otra vez y tu dinero está seguro.")}</p>
      </div>}
      {step === "error" && message && <SignalErrorCard message={message} charged={activated} compactDeposit />}
      {step === "error" && activated && <p role="status" className="rounded-xl bg-primary/10 px-3 py-2 text-xs font-medium">{t("Tu cuenta ya quedó activada. Presiona para continuar con tu depósito.")}</p>}
      {!(allowFundingFit && (busy || (hideAutomaticConfirm && step === "idle" && !autoDeclined && !needsReserve))) && <Button size="lg" disabled={disabled || busy || !valid.success} onClick={() => void run()}>{busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" /> : <PenLine className="mr-2 h-4 w-4" />}{busy ? waitText : step === "error" ? t("Presiona para continuar") : step === "waiting" ? t("Comprobar ahora") : confirmLabel ?? t("Confirmar y depositar")}</Button>}
      {canCancelSign && <Button type="button" variant="ghost" size="sm" onClick={() => signAbortRef.current?.abort()}>{t("Cancelar autorización")}</Button>}
    </>}
    {walletAddress && <ActivationSheet open={needsReserve} usdc={usdc ?? 0n} {...(depositMicro != null ? { depositMicro } : {})} autoActivate resume={{ vaultId, amount, ...(position ? { position } : {}), ...(migrate ? { migrate: true } : {}) }} onClose={() => setNeedsReserve(false)} onActivated={(adj, ch) => { setNeedsReserve(false); setCharge(ch ?? null); setStep("preparing"); if (adj != null && adj > 0n) { const a = unitsToDecimal(adj, 6); setFitted(a); onAmountFit?.(a); } void queryClient.invalidateQueries({ queryKey: ["real-solana", walletAddress] }, { cancelRefetch: false }); setTimeout(() => { setStep("idle"); setTimeout(() => void runRef.current(true), 0); }, 1500); }} />}
    {message && step !== "error" && <p role="alert" className="text-muted-foreground">{message}</p>}
    {signature && <a className="text-xs underline" href={`https://solscan.io/tx/${signature}`} target="_blank" rel="noreferrer">{t("Ver comprobante")}</a>}
  </section>;
}
