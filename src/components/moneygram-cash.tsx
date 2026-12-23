import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TapAmount } from "@/components/ui/tap-amount";
import { GasRefillCard } from "@/components/gas-refill-card";
import { getRealWallet } from "@/lib/solana.functions";
import { decimalToUnits } from "@/lib/onboarding";
import { useI18n } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useReceiptRefresh } from "@/hooks/use-receipt-refresh";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { unitDollars } from "@/lib/stablecoin-withdraw";
import { MONEYGRAM_DEVNET_RPC, moneygramCashout, moneygramSignSchema, type MoneygramFlow } from "@/lib/moneygram";
import { getMoneygramAccess, prepareMoneygramSend, saveMoneygramCreated, saveMoneygramSignature, startMoneygramSession } from "@/lib/moneygram.functions";

type Session = Awaited<ReturnType<typeof startMoneygramSession>>;
const money = (v: bigint) => Number(unitDollars(v)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Shared by Retirar and Depositar: whether MoneyGram cash is offered to this account (hidden while it is not). */
export function useMoneygramAccess(wallet: string | null | undefined, enabled: boolean) {
  const access = useServerFn(getMoneygramAccess);
  return useQuery({ queryKey: ["moneygram", wallet], enabled: enabled && !!wallet, staleTime: 60_000, retry: false, queryFn: () => access({ data: { wallet: wallet ?? "" } }) });
}

/** Test operations run on the test network: the wallet signs, and the signed bytes go to that network only. */
async function sendTestNetwork(signed: Uint8Array) {
  const r = await fetch(MONEYGRAM_DEVNET_RPC, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "sendTransaction", params: [btoa(Array.from(signed, (b) => String.fromCharCode(b)).join("")), { encoding: "base64", preflightCommitment: "confirmed" }] }) });
  const j = (await r.json()) as { result?: string; error?: { message?: string } };
  if (!j.result) throw new Error(j.error?.message ?? "send failed");
  return j.result;
}

/**
 * Cash pickup and cash deposit through MoneyGram's own window: it verifies identity, quotes and gives the store code.
 * Bóveda Market only opens it for the person's own wallet and asks that wallet to sign the one reviewed transfer.
 */
export function MoneygramCash({ wallet, flow, onReadyChange, onBusyChange, onClose }: { wallet: string; flow: MoneygramFlow; onReadyChange?: (ready: boolean) => void; onBusyChange?: (busy: boolean) => void; onClose: () => void }) {
  const { t, lang } = useI18n(), client = useQueryClient();
  const { signAndSend, signOnly } = useBovedaSession();
  const affiliate = useAffiliateReport();
  const read = useServerFn(getRealWallet), start = useServerFn(startMoneygramSession), created = useServerFn(saveMoneygramCreated), prepare = useServerFn(prepareMoneygramSend), saveSig = useServerFn(saveMoneygramSignature);
  const access = useMoneygramAccess(wallet, true);
  const chain = useQuery({ queryKey: ["my-wallet", wallet], queryFn: async () => { const r = await read({ data: { wallet } }); if (!r.success) throw new Error(r.error); return { sol: decimalToUnits(r.data.sol, 9) ?? 0n, usdc: decimalToUnits(r.data.usdc, 6) ?? 0n }; } });
  const [amount, setAmount] = useState(""), [session, setSession] = useState<Session | null>(null), [opening, setOpening] = useState(false), [loaded, setLoaded] = useState(false), [signing, setSigning] = useState(false), [paid, setPaid] = useState(false), [error, setError] = useState("");
  const frame = useRef<HTMLIFrameElement | null>(null), linked = useRef<Promise<unknown> | null>(null), prepared = useRef<{ bytes: Uint8Array; fee: bigint; at: number } | null>(null), balance = useRef(0n);
  const sandbox = access.data?.sandbox ?? false, out = flow === "cash-out";
  const amounts = out ? moneygramCashout(amount, sandbox) : null;
  const enough = !!amounts && !!chain.data && amounts.gross <= chain.data.usdc;
  const reserveLow = out && !sandbox && !!chain.data && chain.data.sol < 15_000_000n;
  balance.current = chain.data?.usdc ?? 0n;
  useEffect(() => { onBusyChange?.(signing || opening); }, [signing, opening, onBusyChange]);
  // Before the wallet signs, closing means nothing moved; after it, the dollars are with MoneyGram.
  useEffect(() => { onReadyChange?.(out && !paid && (!!session || !!amounts)); }, [out, paid, session, amounts, onReadyChange]);

  async function open(view?: string) {
    if (opening) return;
    setOpening(true); setError(""); setLoaded(false); setPaid(false); linked.current = null; prepared.current = null;
    try { setSession(await start({ data: { wallet, flow, ...(view ? { view } : out && amounts ? { amount: unitDollars(amounts.gross) } : {}) } })); }
    catch (e) { setError(e instanceof Error ? e.message : "No se pudo completar la operación."); }
    finally { setOpening(false); }
  }

  const sign = useCallback(async (payload: unknown, s: Session) => {
    const checked = moneygramSignSchema.safeParse(payload);
    if (!checked.success) throw new Error("La cantidad o la moneda no coinciden con lo que revisaste. No se ha movido dinero.");
    const p = checked.data;
    if (linked.current) await linked.current; // the operation must be on file before it can be paid
    let ready = prepared.current;
    // A retry inside the lifetime re-signs the very same bytes, so it can never pay twice.
    if (!ready || Date.now() - ready.at > 100_000) {
      const tx = await prepare({ data: { id: s.id, sign: p } });
      ready = prepared.current = { bytes: Uint8Array.from(tx.transaction), fee: BigInt(tx.fee), at: Date.now() };
    }
    let signature: string;
    if (s.sandbox) { if (!signOnly) throw new Error("Esta billetera no puede realizar operaciones."); signature = await sendTestNetwork(await signOnly(ready.bytes)); }
    else signature = await signAndSend(ready.bytes);
    setPaid(true);
    void saveSig({ data: { id: s.id, signature } }).catch(() => {});
    if (ready.fee > 0n) void affiliate(signature, "withdraw");
    void client.invalidateQueries({ queryKey: ["my-wallet", wallet] }); void client.invalidateQueries({ queryKey: ["real-solana", wallet] });
    return signature;
  }, [prepare, saveSig, signAndSend, signOnly, affiliate, client, wallet]);

  useReceiptRefresh(paid && session?.sandbox !== true);

  // MoneyGram's documented window contract: only messages from its own origin and its own frame are honoured.
  useEffect(() => {
    if (!session) return;
    const origin = new URL(session.widgetUrl).origin, s = session;
    const post = (type: string, payload?: unknown) => frame.current?.contentWindow?.postMessage(payload === undefined ? { type } : { type, payload }, origin);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || e.source !== frame.current?.contentWindow) return;
      const data = e.data as { type?: unknown; payload?: Record<string, unknown> } | null;
      const type = typeof data?.type === "string" ? data.type : "", payload = data?.payload ?? {};
      if (type === "RAMPS_READY") {
        setLoaded(true);
        post("RAMPS_CONFIG", { sessionToken: s.sessionToken, theme: document.documentElement.classList.contains("light") ? "light" : "dark", language: lang === "en" ? "en" : "es",
          wallet: { address: wallet, chain: "solana", asset: "USDC", walletType: "non-custodial", displayName: "Bóveda Market" },
          ...(s.view ? { mode: "view", transactionId: s.view, viewTransaction: { id: s.view } } : { mode: s.flow === "cash-in" ? "on-ramp" : "off-ramp", transaction: { type: s.flow === "cash-in" ? "on-ramp" : "off-ramp", asset: "USDC", ...(s.net ? { amount: Number(s.net) } : {}) } }) });
      } else if (type === "RAMPS_CHECK_BALANCE") {
        const need = Number(payload["amount"] ?? 0);
        post("RAMPS_BALANCE_RESULT", { balance: Number(unitDollars(balance.current)), sufficient: Number.isFinite(need) && BigInt(Math.ceil(need * 1e6)) <= balance.current, asset: "USDC" });
      } else if (type === "RAMPS_TRANSACTION_CREATED") {
        const id = payload["id"], mgi = payload["mgiTransactionId"];
        if (typeof id === "string" && !s.view) { linked.current = created({ data: { id: s.id, rampsId: id, mgiId: typeof mgi === "string" ? mgi : null } }); linked.current.catch(() => {}); }
      } else if (type === "RAMPS_SIGN_TRANSACTION") {
        if (s.view || s.flow !== "cash-out") { post("RAMPS_SIGN_ERROR", { error: t("Esta operación ya no se puede pagar. Abre una nueva.") }); return; }
        setSigning(true); setError("");
        void sign(payload, s).then((txHash) => post("RAMPS_SIGN_SUCCESS", { txHash, walletAddress: wallet }))
          .catch((err: unknown) => { const m = t(err instanceof Error && err.message ? err.message : "No se pudo completar la operación."); setError(m); post("RAMPS_SIGN_ERROR", { error: m }); })
          .finally(() => setSigning(false));
      } else if (type === "RAMPS_TRANSACTION_COMPLETE") { void client.invalidateQueries({ queryKey: ["moneygram", wallet] }); }
      else if (type === "RAMPS_HEIGHT") { const h = Number(payload["height"]); if (frame.current && Number.isFinite(h) && h > 200 && h < 6000) frame.current.style.height = `${Math.round(h)}px`; }
      else if (type === "RAMPS_OPEN_URL") { const url = String(payload["url"] ?? ""); if (url.startsWith("https://")) window.open(url, "_blank", "noopener,noreferrer"); }
      else if (type === "RAMPS_CLOSE") { if (!signing) onClose(); }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [session, wallet, lang, t, sign, created, client, onClose, signing]);

  if (session) {
    const src = new URL(session.widgetUrl);
    src.searchParams.set("sessionToken", session.sessionToken); src.searchParams.set("lang", lang === "en" ? "en" : "es");
    src.searchParams.set("theme", typeof document !== "undefined" && document.documentElement.classList.contains("light") ? "light" : "dark");
    return <div className="grid gap-2">
      {session.sandbox && <p className="rounded-lg border border-border bg-secondary/60 px-3 py-2 text-xs">{t("Modo de prueba: no se mueve dinero real y los códigos no se pueden cobrar.")}</p>}
      {!loaded && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" />{t("Abriendo MoneyGram…")}</p>}
      {signing && <p role="status" className="flex items-center gap-2 text-sm font-medium"><LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" />{t("Preparando y confirmando…")}</p>}
      {error && <p role="alert" className="text-xs text-muted-foreground">{error}</p>}
      <iframe ref={frame} src={src.toString()} title={t("Ventana de MoneyGram")} allow="clipboard-write; camera; geolocation" referrerPolicy="strict-origin" className="-mx-1 block h-[34rem] w-[calc(100%+0.5rem)] rounded-xl border-0 bg-background" />
    </div>;
  }
  const last = access.data?.last && access.data.last.flow === flow ? access.data.last : null;
  return <div className="grid gap-3">
    <p className="text-xs text-muted-foreground">{t(out ? "MoneyGram verifica tu identidad en su propia ventana y te da un número de referencia para recoger tu efectivo en una de sus tiendas." : "Elige una tienda MoneyGram, entrega tu efectivo en el mostrador y tus dólares llegan a tu Billetera.")}</p>
    {out && <>
      <div data-sofia="amount"><TapAmount label={t("Cantidad ($)")} prefix="$" value={amount} disabled={opening} onChange={(v) => setAmount(v.replace(",", ".").replace(/[^\d.]/g, ""))} /></div>
      <div className="flex justify-between text-xs text-muted-foreground"><span>{t("Disponible")}</span><span>${chain.data ? money(chain.data.usdc) : "—"}</span></div>
      <div className="grid grid-cols-3 gap-2">{[0.25, 0.5, 1].map((f) => <Button variant="outline" size="sm" key={f} disabled={!chain.data || opening} onClick={() => { if (chain.data) setAmount((Number(chain.data.usdc / 10_000n) * f / 100).toFixed(2)); }}>{f === 1 ? t("Máx") : `${f * 100}%`}</Button>)}</div>
      {amount && !amounts && <p className="text-xs text-muted-foreground">{t("Usa una cantidad de $10 o más y hasta $5,000.")}</p>}
      {amounts && chain.data && !enough && <p className="text-xs text-muted-foreground">{t("Saldo disponible insuficiente para esta cantidad")}</p>}
      {amounts && <div className="flex items-center justify-between gap-3 border-y border-border py-3 text-sm"><span>{t("Se envían a MoneyGram")}</span><strong>${money(amounts.net)}</strong></div>}
      {reserveLow && chain.data && <GasRefillCard sol={chain.data.sol} usdc={chain.data.usdc} force target="deposit" onDone={() => void chain.refetch()} />}
    </>}
    {error && <p role="alert" className="text-xs text-muted-foreground">{t(error)}</p>}
    <div data-sofia="confirm" className="sheet-action bg-background py-2"><Button className="w-full" disabled={opening || (out && (!enough || reserveLow))} onClick={() => void open()}>{opening ? <LoaderCircle className="animate-spin" size={16} /> : <Store size={16} />}{t(out ? "Continuar con MoneyGram" : "Elegir tienda MoneyGram")}</Button></div>
    {last && <Button variant="ghost" size="sm" disabled={opening} onClick={() => void open(last.id)}>{t(out ? "Ver mi último retiro en efectivo" : "Ver mi último depósito en efectivo")}</Button>}
    <p className="text-[11px] leading-4 text-muted-foreground">{t("MoneyGram es un servicio independiente: fija sus propios cargos, tipo de cambio, límites y países disponibles, y los muestra antes de confirmar.")}</p>
  </div>;
}
