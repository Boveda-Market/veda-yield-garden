import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Headset, LoaderCircle, Sparkles } from "lucide-react";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { ProgressSteps, WorkingLine } from "@/components/move-steps";
import { SignalErrorCard } from "@/components/signal-error";
import { PilotDeposit } from "@/components/pilot-deposit";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useWalletPrices } from "@/hooks/use-wallet-extras";
import { CHAIN_POOLS } from "@/lib/solana-data";
import { prepareCoinReserve } from "@/lib/coin-arrival.functions";
import { pilotDepositStatus } from "@/lib/pilot-deposit.functions";
import { ARRIVAL_COINS, coinAfterCharge, markArrivalDone, readIntent, startIntent, showArrivalCard, type ArrivalIntent, type ArrivalVault } from "@/lib/coin-arrival";
import { MAX_DEPOSIT_USDC, MIN_DEPOSIT_USDC } from "@/lib/deposit-simulation";

const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const poolOf = (v: ArrivalVault) => CHAIN_POOLS.find((p) => p.id === v);
const coinText = (raw: bigint, decimals: number) => (Number(raw) / 10 ** decimals).toLocaleString("en-US", { maximumFractionDigits: decimals > 6 ? 8 : 4 });

function useArrivalIntent(wallet: string | null | undefined) {
  const [intent, setIntent] = useState<ArrivalIntent | null>(null);
  useEffect(() => {
    if (!wallet) return;
    const sync = () => setIntent(readIntent(wallet));
    sync(); window.addEventListener("boveda:coin-arrival", sync); window.addEventListener("storage", sync);
    return () => { window.removeEventListener("boveda:coin-arrival", sync); window.removeEventListener("storage", sync); };
  }, [wallet]);
  return intent;
}

function SofiaDisc() {
  return <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-sofia-disc text-sofia shadow-sofia ring-2 ring-sofia/40"><Headset className="size-5" /></span>;
}

/** Sofía's guided card inside a vault card: only for coins brought from Coinbase through the in-app flow, per coin, until that vault is opened. */
export function CoinArrivalCard({ vaultId, hasPosition, autoOpen = false, onAutoOpened }: { vaultId: string; hasPosition: boolean; autoOpen?: boolean; onAutoOpened?: () => void }) {
  const t = useT();
  const { walletAddress } = useBovedaSession();
  const intent = useArrivalIntent(walletAddress);
  const vault = vaultId in ARRIVAL_COINS ? vaultId as ArrivalVault : null;
  const pool = vault ? poolOf(vault) : undefined;
  const [open, setOpen] = useState(false);
  const balance = useQuery({ queryKey: ["coin-arrival", walletAddress, vault], enabled: !!walletAddress && !!vault && !!pool && !!intent && !hasPosition, refetchInterval: 20_000, queryFn: async () => {
    const { readTokenBalance } = await import("@/lib/wallet-actions");
    return readTokenBalance(walletAddress!, pool!.mint);
  } });
  const prices = useWalletPrices();
  // Guided first reserve: open the same coin flow once a real balance was detected, never a deposit by itself.
  useEffect(() => { if (autoOpen && (balance.data ?? 0n) > 0n && !hasPosition) { setOpen(true); onAutoOpened?.(); } }, [autoOpen, balance.data, hasPosition, onAutoOpened]);
  if (!vault || !pool || !walletAddress || !("swapDecimals" in pool)) return null;
  if (!open && !showArrivalCard(intent, vault, balance.data, hasPosition)) return null;
  const coin = ARRIVAL_COINS[vault];
  const raw = balance.data ?? 0n;
  const price = prices.data?.[pool.symbol];
  const usd = price ? (Number(raw) / 10 ** pool.swapDecimals) * price : null;
  return <>
    <div data-testid={`coin-arrival-${vault}`} className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-xl border border-sofia/40 bg-hot-surface/80 p-3 text-hot-foreground">
      <SofiaDisc />
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wide text-hot-muted">{t("Sofía · Llegó desde Coinbase")}</p>
        <p className="mt-0.5 text-sm font-bold leading-snug">{t("Recibimos {n} {c}", { n: coinText(raw, pool.swapDecimals), c: coin })}{usd != null && <span className="font-medium text-hot-muted"> ≈ ${usd.toFixed(2)}</span>}</p>
        <p className="mt-0.5 text-xs leading-snug text-hot-muted">{t("Está lista para tu bóveda. Yo me encargo de la activación con tu misma moneda.")}</p>
        <Button size="sm" className="mt-2 w-full" onClick={() => setOpen(true)}><Sparkles size={14} />{t("Depositar mis {c}", { c: coin })}</Button>
      </div>
    </div>
    <Dialog open={open} onOpenChange={(o) => { if (!o) setOpen(false); }}>
      <ActionSheetContent closeLabel={t("Cerrar")} className="sm:max-w-md">
        <DialogHeader className="pr-10 text-left"><DialogTitle className="font-display text-xl">{t("Deposita tus {c}", { c: coin })}</DialogTitle><DialogDescription>{t("Un solo toque: activación, cambio y depósito en tu bóveda.")}</DialogDescription></DialogHeader>
        <ArrivalFlow vault={vault} wallet={walletAddress} coinRaw={raw} usd={usd} onClose={() => setOpen(false)} />
      </ActionSheetContent>
    </Dialog>
  </>;
}

type Stage = "review" | "reserve" | "convert" | "deposit" | "error";

function ArrivalFlow({ vault, wallet, coinRaw, usd, onClose }: { vault: ArrivalVault; wallet: string; coinRaw: bigint; usd: number | null; onClose: () => void }) {
  const t = useT();
  const { signAndSend } = useBovedaSession();
  const queryClient = useQueryClient();
  const prepare = useServerFn(prepareCoinReserve);
  const readStatus = useServerFn(pilotDepositStatus);
  const pool = poolOf(vault)!;
  const decimals = pool.decimals;
  const coin = ARRIVAL_COINS[vault];
  const [stage, setStage] = useState<Stage>("review");
  const [working, setWorking] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deposit, setDeposit] = useState<{ amount: string; usdc: bigint } | null>(null);
  const quote = useQuery({ queryKey: ["coin-reserve-quote", wallet, vault], staleTime: 20_000, queryFn: async () => { const r = await prepare({ data: { wallet, vault, quoteOnly: true } }); if (!r.success) throw new Error(r.error); return r; } });
  const charge = quote.data ? BigInt(quote.data.coinCharge) : null;
  const left = charge != null ? coinAfterCharge(coinRaw, charge) : null;
  const estimate = usd != null && charge != null && coinRaw > 0n ? usd * Number(left) / Number(coinRaw) : null;
  const tooSmall = estimate != null && estimate < MIN_DEPOSIT_USDC + 0.5;

  async function waitFor(sig: string) {
    for (let i = 0; i < 40; i++) {
      const { status } = await readStatus({ data: { signature: sig } }).catch(() => ({ status: "pending" as const }));
      if (status === "failed") throw new Error(t("La red rechazó la operación. Tu moneda sigue en tu billetera."));
      if (status !== "pending") return;
      await new Promise((r) => setTimeout(r, i < 3 ? 400 : i < 8 ? 800 : 2_000));
    }
    throw new Error(t("La confirmación tarda más de lo habitual. Revisa tu billetera antes de intentarlo otra vez."));
  }

  async function run() {
    setError(null);
    try {
      const { quoteSwap, buildSwap, readTokenBalance } = await import("@/lib/wallet-actions");
      // 1. Activation + operations reserve, paid with a small part of the same coin (skipped when already active).
      setStage("reserve"); setWorking(t("Activando tu cuenta con tu {c}…", { c: coin }));
      const r = await prepare({ data: { wallet, vault } });
      if (!r.success) throw new Error(r.error);
      if (r.transaction) {
        let sig: string;
        try { sig = await signAndSend(Uint8Array.from(atob(r.transaction), (c) => c.charCodeAt(0))); } catch { throw new Error(t("Cancelaste la aprobación. No se movió dinero.")); }
        setWorking(t("Confirmando la activación…"));
        await waitFor(sig);
      }
      // 2. The rest of the coin becomes dollars for the deposit (free swap, fresh quote right before signing).
      setStage("convert"); setWorking(t("Cambiando tus {c} a dólares para la bóveda…", { c: coin }));
      const before = await readTokenBalance(wallet, USDC_MINT).catch(() => 0n);
      const now = await readTokenBalance(wallet, pool.mint);
      if (now <= 0n) throw new Error(t("No encontramos {c} en tu billetera.", { c: coin }));
      const q = await quoteSwap(pool.symbol, "USDC", now, { feeUsdc: 0n });
      let swapSig: string;
      try { swapSig = await signAndSend(await buildSwap(wallet, q)); } catch { throw new Error(t("Cancelaste el cambio. Tu moneda sigue en tu billetera.")); }
      setWorking(t("Confirmando el cambio…"));
      await waitFor(swapSig);
      const after = await readTokenBalance(wallet, USDC_MINT).catch(() => before);
      const got = after > before ? after - before : 0n;
      const cap = BigInt(MAX_DEPOSIT_USDC) * 1_000_000n;
      const micro = (got > cap ? cap : got) / 10_000n * 10_000n;
      for (const k of ["my-wallet", "my-wallet-tokens", "coin-arrival"]) void queryClient.invalidateQueries({ queryKey: [k, wallet] });
      if (micro < BigInt(Math.round(MIN_DEPOSIT_USDC * 1e6))) throw new Error(t("El cambio quedó como dólares disponibles en tu Billetera, pero no alcanza para abrir la bóveda."));
      // 3. Normal verified deposit with those dollars; it starts on its own.
      setDeposit({ amount: (Number(micro) / 1e6).toFixed(2), usdc: after });
      setStage("deposit");
    } catch (e) { setStage("error"); setError(e instanceof Error ? e.message : t("Algo salió mal. Tu moneda sigue en tu billetera.")); }
  }

  const steps = [t("Activar con tu {c}", { c: coin }), t("Cambiar a dólares"), t("Depositar en tu bóveda")];
  if (stage === "deposit" && deposit) return <div className="grid gap-3">
    <ProgressSteps steps={steps} current={3} />
    <PilotDeposit vaultId={vault} amount={deposit.amount} usdc={deposit.usdc} autoStart onBusyChange={() => {}} onDoneChange={(d) => { if (d) markArrivalDone(wallet, vault); }} onClose={onClose} />
  </div>;
  const busy = stage === "reserve" || stage === "convert";
  return <div className="grid gap-3 text-sm">
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-sofia/40 bg-muted/40 p-3">
      <SofiaDisc />
      <p className="text-sm leading-snug">{t("Tus {c} llegaron desde Coinbase. Tomo una parte pequeña para activar tu cuenta y tu reserva de operaciones, cambio el resto a dólares y lo deposito en tu bóveda.", { c: coin })}</p>
    </div>
    <dl className="grid gap-1.5 rounded-xl border border-border p-3">
      <div className="flex justify-between gap-2"><dt className="text-muted-foreground">{t("Recibiste")}</dt><dd className="font-semibold tabular-nums">{coinText(coinRaw, decimals)} {coin}</dd></div>
      <div className="flex justify-between gap-2"><dt className="text-muted-foreground">{t("Reserva de operaciones")}</dt><dd className="tabular-nums">{quote.isPending ? "…" : charge != null && charge > 0n ? `${coinText(charge, decimals)} ${coin} (≈ $${(Number(quote.data!.usdCharge) / 1e6).toFixed(2)})` : t("Ya activa")}</dd></div>
      <div className="flex justify-between gap-2 border-t border-border pt-1.5"><dt className="font-semibold">{t("Irá a tu bóveda (aprox.)")}</dt><dd className="font-semibold tabular-nums">{estimate != null ? `$${estimate.toFixed(2)}` : "—"}</dd></div>
    </dl>
    <p className="text-xs text-muted-foreground">{t("El monto final depende del precio al momento del cambio. Revisarás el depósito antes de que salga dinero.")}</p>
    {quote.isError && <SignalErrorCard message={quote.error instanceof Error ? quote.error.message : t("No se pudo preparar la activación.")} />}
    {tooSmall && <p role="alert" className="text-xs text-destructive">{t("La cantidad que llegó es muy pequeña para abrir la bóveda después de la activación.")}</p>}
    {busy && <><ProgressSteps steps={steps} current={stage === "reserve" ? 1 : 2} /><WorkingLine text={working} /></>}
    {stage === "error" && error && <SignalErrorCard message={error} />}
    <Button size="lg" disabled={busy || !quote.data || tooSmall} onClick={() => void run()}>{busy ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : null}{busy ? working : stage === "error" ? t("Intentar de nuevo") : t("Confirmar y depositar")}</Button>
  </div>;
}

/** In-app «Traer desde Coinbase» entry for cbBTC/TRUMP: records the browser-only intent and shows the own address with Sofía's 3 steps. */
export function CoinbaseCoinsOption({ wallet }: { wallet: string }) {
  const t = useT();
  const [on, setOn] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!on) return <button type="button" data-testid="coinbase-coins-start" onClick={() => { startIntent(wallet); setOn(true); }} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-sofia/40 bg-muted/40 p-3 text-left text-sm transition hover:border-sofia">
    <SofiaDisc /><span className="min-w-0"><span className="block font-semibold">{t("¿Traes cbBTC o TRUMP desde Coinbase?")}</span><span className="block text-xs text-muted-foreground">{t("Te guío para depositarlos en tu bóveda en 3 pasos.")}</span></span>
  </button>;
  return <div className="grid gap-2 rounded-xl border border-sofia/40 bg-muted/40 p-3 text-sm">
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3"><SofiaDisc /><p className="leading-snug">{t("Perfecto. Así lo hacemos:")}</p></div>
    <ol className="grid list-decimal gap-1 pl-5 text-xs leading-snug">
      <li>{t("En Coinbase, toca Enviar, elige cbBTC o TRUMP, pega esta dirección y selecciona la red Solana.")}</li>
      <li>{t("Cuando llegue, abre la bóveda de esa moneda: verás mi tarjeta con tu saldo listo.")}</li>
      <li>{t("Toca Confirmar y depositar. La activación se descuenta de tu misma moneda.")}</li>
    </ol>
    <code className="break-all rounded-md bg-muted p-2 text-xs">{wallet}</code>
    <Button size="sm" onClick={() => { void navigator.clipboard.writeText(wallet).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {}); }}>{t(copied ? "Copiado" : "Copiar dirección")}</Button>
    <p className="text-[11px] text-muted-foreground">{t("Usa solo la red Solana. Otra red puede hacer que la moneda no llegue.")}</p>
  </div>;
}
