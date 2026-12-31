import { CARD_MIN_USD, GAS_TOP_UP_SOL } from "@/lib/onboarding";
import { useT } from "@/lib/i18n";
import { refreshAfterTransaction } from "@/lib/balance-refresh";
import { installBufferPolyfill } from "@/lib/buffer-polyfill";
import { installPrivyApiFallback } from "@/lib/privy-api-fallback";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { setPrivyTokenGetter } from "@/lib/privy-token";
import { sessionWalletAddress, SOLANA_CREATE_ON_LOGIN } from "@/lib/session-wallet";
import { advancedSetup, showBeginnerGuides } from "@/lib/advanced-wallet";
import { PrivyProvider, useAddFunds, useLinkAccount, useLogin, useLoginWithEmail, useLoginWithOAuth, useLoginWithPasskey, useMfaEnrollment, usePrivy, useSigners } from "@privy-io/react-auth";
import { EmailLoginSheet } from "@/components/email-login-sheet";
import { CUSTOM_PRO_POLICY_ID } from "@/lib/custom-pro";
import { isCustomAutopilotWallet } from "@/lib/custom-positions";
import { AUTOPILOT_POLICY_ID, AUTOPILOT_SIGNER_ID } from "@/lib/autopilot";
import { useUpdateEmail } from "@privy-io/react-auth/ui";
import { toSolanaWalletConnectors, useCreateWallet, useExportWallet, useImportWallet, useFundWallet, useSignMessage, useSignTransaction, useWallets } from "@privy-io/react-auth/solana";
import { validateImportKey } from "@/lib/wallet-import";
import { retryTemporary, withTimeout } from "@/lib/safe-send-retry";
import { rememberSent } from "@/lib/sent-transactions";
import { trackSentTransaction } from "@/lib/pilot-deposit.functions";
import { useServerFn } from "@tanstack/react-start";
import bs58 from "bs58";
import { createSolanaRpc, createSolanaRpcSubscriptions, type Base64EncodedWireTransaction } from "@solana/kit";
import { useQueryClient } from "@tanstack/react-query";

// Privy-hosted mainnet RPC accepts browser requests (the public endpoint returns 403); the private Helius key stays server-only.
const solanaRpcs = { "solana:mainnet": { rpc: createSolanaRpc("https://solana-mainnet.rpc.privy.systems?privyAppId=cmw6ftcf900ge0hl0jyw3rc75"), rpcSubscriptions: createSolanaRpcSubscriptions("wss://solana-mainnet.rpc.privy.systems?privyAppId=cmw6ftcf900ge0hl0jyw3rc75"), blockExplorerUrl: "https://solscan.io" } };
import { BovedaSessionContext } from "@/hooks/use-boveda-session";
import { FEE_WALLET } from "@/lib/fees";
import { useQuery } from "@tanstack/react-query";
import { getWalletPolicy } from "@/lib/wallet-policy.functions";
import { IdleLogout } from "@/components/idle-logout";
import { publishSession } from "@/lib/session-host";
import { rememberPasskey } from "@/lib/passkey-device";
import type { BovedaSession, SignAndSendOptions } from "@/hooks/use-boveda-session";
const EMBEDDED_SIGN_TIMEOUT_MS = 30_000;
const EXTERNAL_SIGN_TIMEOUT_MS = 90_000;
const SEND_TIMEOUT_MS = 15_000;

// Privy only authorizes the official domains; preview/other hosts can never finish loading it.
const OFFICIAL_ORIGIN = "https://bovedamarket.app";
const isOfficialHost = () => typeof window === "undefined" || ["bovedamarket.app", "www.bovedamarket.app", "veda-yield-garden.lovable.app"].includes(window.location.hostname.toLowerCase());

installPrivyApiFallback();
const solanaConnectors = toSolanaWalletConnectors({ shouldAutoConnect: true });

function SessionBridge({ children }: { children: ReactNode }) {
  const t = useT();
  const { ready, authenticated, user, logout, getAccessToken, mfaMethods, unlinkPasskey } = usePrivy();
  const [securityMessage, setSecurityMessage] = useState<string | null>(null);
  const { linkEmail, linkPasskey } = useLinkAccount({
    onSuccess: () => setSecurityMessage(t("Método vinculado y verificado.")),
    onError: () => setSecurityMessage(t("No se pudo vincular el método. Revisa que tu dispositivo sea compatible e inténtalo de nuevo.")),
  });
  const { update } = useUpdateEmail();
  const { showMfaEnrollmentModal } = useMfaEnrollment();
  const queryClient = useQueryClient();
  const trackSent = useServerFn(trackSentTransaction);
  const { wallets } = useWallets();
  const { signTransaction } = useSignTransaction();
  const { signMessage: signWalletMessage } = useSignMessage();
  const { addFunds } = useAddFunds();
  const { exportWallet } = useExportWallet();
  const { importWallet } = useImportWallet();
  const { fundWallet } = useFundWallet();
  const { addSigners, removeSigners } = useSigners();
  const [error, setError] = useState<string | null>(null);
  const { login } = useLogin({
    onComplete: () => setError(null),
    onError: () => setError(t("No se pudo iniciar sesión. Inténtalo de nuevo o prueba con otro método (Google, email o billetera).")),
  });
  // Apps such as Threads, X or Instagram open links in their own browser, where Google refuses to sign in.
  const loginFailed = (cause?: unknown) => setError(t(/in-app browser/i.test(cause instanceof Error ? cause.message : String(cause ?? "")) ? "Este navegador integrado no permite entrar con Google. Abre bovedamarket.app en Safari o Chrome, o usa «Entrar con email»." : "No se pudo iniciar sesión. Inténtalo de nuevo o prueba con otro método (Google, email o billetera)."));
  const [emailOpen, setEmailOpen] = useState(false);
  const { sendCode, loginWithCode } = useLoginWithEmail();
  // Email uses the native Bóveda card; wallet linking/MFA retain Privy's secure UI.
  const { initOAuth } = useLoginWithOAuth({ onComplete: () => setError(null), onError: loginFailed });
  // Cancelling the phone sensor is a normal choice (e.g. to switch to Google): stay silent.
  const { loginWithPasskey } = useLoginWithPasskey({ onComplete: () => setError(null), onError: () => setError(null) });
  const startLogin = useCallback((m: "email" | "google" | "wallet" | "passkey") => {
    setError(null);
    // Remember a sign-in is in progress so the next screen waits for the new wallet instead of bouncing back.
    try { sessionStorage.setItem("boveda:auth-pending", String(Date.now())); } catch { /* ignore */ }
    if (m === "google") { initOAuth({ provider: "google" }).catch(loginFailed); return; }
    if (m === "passkey") { loginWithPasskey().catch(() => setError(null)); return; }
    if (m === "email") { setEmailOpen(true); return; }
    login({ loginMethods: [m] });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initOAuth, loginWithPasskey, login]);
  // Backup: Google/email accounts without their own protected wallet (e.g. a browser extension made the
  // sign-in look "already has a wallet") get one created right away, once per session.
  const { createWallet } = useCreateWallet();
  const [creatingWallet, setCreatingWallet] = useState(false);
  const hasOwnSolana = !!user?.linkedAccounts.some(a => a.type === "wallet" && (a as { chainType?: string }).chainType === "solana" && (a.walletClientType === "privy" || a.walletClientType === "privy-v2"));
  const viaAccount = !!user?.linkedAccounts.some(a => a.type === "google_oauth" || a.type === "email");
  useEffect(() => {
    if (!ready || !authenticated || !user?.id || hasOwnSolana || !viaAccount) return;
    const key = `boveda:wallet-create:${user.id}`;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch { /* ignore */ }
    setCreatingWallet(true);
    createWallet().catch((e) => console.error("[Bóveda Market] wallet creation failed", e)).finally(() => setCreatingWallet(false));
  }, [ready, authenticated, user?.id, hasOwnSolana, viaAccount, createWallet]);
  const walletAddress = sessionWalletAddress(wallets, authenticated, user?.linkedAccounts as Parameters<typeof sessionWalletAddress>[2]);
  const embedded = !!walletAddress && !!user?.linkedAccounts.some(a => a.type === "wallet" && a.address === walletAddress && (a.walletClientType === "privy" || a.walletClientType === "privy-v2"));
  const advanced = authenticated ? advancedSetup(walletAddress, (user?.linkedAccounts ?? []).map((a) => {
    const w = a as { address?: string; walletClientType?: string; imported?: boolean };
    return { type: a.type, address: w.address, embedded: w.walletClientType === "privy" || w.walletClientType === "privy-v2", imported: w.imported === true };
  })) : null;
  // Own-wallet session whose address the extension no longer offers (the person switched accounts there).
  const sessionOwnWallet = authenticated && !user?.linkedAccounts.some((a) => a.type === "google_oauth" || a.type === "email" || a.type === "passkey")
    ? (user?.linkedAccounts.find((a) => a.type === "wallet" && (a as { chainType?: string }).chainType === "solana" && a.walletClientType !== "privy" && a.walletClientType !== "privy-v2") as { address?: string } | undefined)?.address ?? null : null;
  const walletMissing = ready && !!sessionOwnWallet && !walletAddress;
  // The extension can take a few seconds to reconnect after a reload: only say so once it clearly is not coming.
  const [missingShown, setMissingShown] = useState(false);
  useEffect(() => { if (!walletMissing) { setMissingShown(false); return; } const id = setTimeout(() => setMissingShown(true), 4000); return () => clearTimeout(id); }, [walletMissing]);
  const [loginCount, setLoginCount] = useState(0);
  useEffect(() => {
    if (!authenticated || !user?.id) { setLoginCount(0); return; }
    const key = `boveda:advanced-logins:${user.id}`;
    try {
      let count = Number(localStorage.getItem(key) || 0);
      if (!Number.isSafeInteger(count) || count < 0) count = 0;
      if (!sessionStorage.getItem(key)) { count++; localStorage.setItem(key, String(count)); sessionStorage.setItem(key, "1"); }
      setLoginCount(count);
    } catch { setLoginCount(0); }
  }, [authenticated, user?.id]);
  const policy = useQuery({ queryKey: ["wallet-policy"], queryFn: () => getWalletPolicy().catch(() => ({ blockExternal: false })), staleTime: 30_000, refetchInterval: 60_000 });
  const blockExternal = policy.data?.blockExternal ?? false;
  const tradeBlock: "external" | "treasury" | null = !walletAddress ? null : walletAddress === FEE_WALLET ? "treasury" : embedded || !blockExternal ? null : "external";
  // If Privy never reports ready (blocked iframe, shields, slow network), stop waiting after 4s so buttons and screens never freeze.
  const [stalled, setStalled] = useState(false);
  useEffect(() => { if (ready) { setStalled(false); if (authenticated) { try { sessionStorage.removeItem("boveda:auth-pending"); } catch { /* ignore */ } } return; } let oauth = typeof window !== "undefined" && /privy_oauth|privy_|code=|state=/.test(window.location.search); try { oauth ||= Date.now() - Number(sessionStorage.getItem("boveda:auth-pending") || 0) < 120000; } catch { /* ignore */ } const id = setTimeout(() => setStalled(true), oauth ? 25000 : 5000); return () => clearTimeout(id); }, [ready, authenticated]);
  // A click before Privy is ready is queued and opens the login as soon as it is (up to 15s) instead of failing instantly.
  const [pendingMethod, setPendingMethod] = useState<"email" | "google" | "wallet" | "passkey" | null>(null);
  useEffect(() => {
    if (!pendingMethod) return;
    if (ready) { const m = pendingMethod; setPendingMethod(null); startLogin(m); return; }
    const id = setTimeout(() => { setPendingMethod(null); setError(t("El acceso seguro no respondió. Revisa tu conexión y recarga la página.")); }, 15000);
    return () => clearTimeout(id);
  }, [pendingMethod, ready, startLogin, t]);
  // Registered during render (not only in an effect) so the first wallet reads fired by
  // freshly mounted screens already carry the session instead of failing as signed out.
  setPrivyTokenGetter(authenticated ? getAccessToken : null);
  useEffect(() => {
    setPrivyTokenGetter(authenticated ? getAccessToken : null);
    return () => setPrivyTokenGetter(null);
  }, [authenticated, getAccessToken]);
  // Once signed in with a wallet, retry any read that failed during sign-in so values appear without a manual refresh.
  useEffect(() => {
    if (!authenticated || !walletAddress) return;
    const id = setTimeout(() => { void queryClient.refetchQueries({ type: "active", predicate: (q) => q.state.status === "error" }); }, 1500);
    return () => clearTimeout(id);
  }, [authenticated, walletAddress, queryClient]);
  // Waking the phone: wait a moment for the network, then refresh live data instead of showing stale/empty screens.
  useEffect(() => {
    let id: ReturnType<typeof setTimeout> | undefined;
    const onVis = () => { if (document.visibilityState !== "visible" || !authenticated) return; clearTimeout(id); id = setTimeout(() => { void queryClient.invalidateQueries(); }, 1200); };
    document.addEventListener("visibilitychange", onVis); window.addEventListener("pageshow", onVis);
    return () => { clearTimeout(id); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("pageshow", onVis); };
  }, [authenticated, queryClient]);
  // After a full page load (e.g. returning from Coinbase) the signer can arrive a few seconds after the screen: wait for it instead of failing.
  const signerState = useRef({ authenticated, wallets, walletAddress });
  signerState.current = { authenticated, wallets, walletAddress };
  const waitForSigner = async (signal?: AbortSignal) => {
    for (let i = 0; ; i++) {
      if (signal?.aborted) throw Object.assign(new Error(t("Cancelaste la firma.")), { name: "AbortError" });
      const now = signerState.current;
      const found = now.authenticated ? now.wallets.find((candidate) => candidate.address === now.walletAddress) : undefined;
      if (found) return found;
      if (i >= 48) throw Object.assign(new Error(t("Tu cuenta todavía se está conectando. Espera unos segundos y vuelve a intentarlo.")), { name: "SignerNotReady" });
      await new Promise((r) => setTimeout(r, 250));
    }
  };
  const sendRaw = async (transaction: Uint8Array, options?: SignAndSendOptions): Promise<string> => {
      options?.onStage?.("connecting");
      const wallet = await waitForSigner(options?.signal);
      // Sign first, then broadcast from the browser, so each stage fails with its own clear message.
      let signed: Uint8Array;
      try {
        options?.onStage?.("signing");
        const signTimeout = embedded ? EMBEDDED_SIGN_TIMEOUT_MS : EXTERNAL_SIGN_TIMEOUT_MS;
        ({ signedTransaction: signed } = await withTimeout(
          signTransaction({ transaction, wallet, chain: "solana:mainnet", options: { uiOptions: { showWalletUIs: false } } }),
          signTimeout,
          t("La billetera tardó demasiado en responder. Inténtalo de nuevo."),
          "SignTimeout",
          options?.signal,
        ));
      } catch (e) {
        console.error("[Bóveda Market] wallet signing failed", e);
        if (e instanceof Error && (e.name === "SignTimeout" || e.name === "SignerNotReady")) throw e;
        if (e instanceof Error && (e.name === "AbortError" || /reject|cancel|exited/i.test(e.message))) throw Object.assign(new Error(t("Cancelaste la firma.")), { name: "AbortError" });
        throw new Error(`${t("La wallet no pudo firmar")}: ${e instanceof Error ? e.message : String(e)}`);
      }
      try {
        options?.onStage?.("sending");
        const base64 = btoa(Array.from(signed, (b) => String.fromCharCode(b)).join("")) as Base64EncodedWireTransaction;
        const rpc = solanaRpcs["solana:mainnet"].rpc;
        // A lost response may still mean success: retry the exact signed payload, never a new payment/signature.
        const sig = await retryTemporary(() => withTimeout(
          rpc.sendTransaction(base64, { encoding: "base64", preflightCommitment: "confirmed" }).send(),
          SEND_TIMEOUT_MS,
          "network timeout",
          "SendTimeout",
        ));
        // Busy network: a single send can be dropped silently. Re-send the same signed bytes until it lands or expires.
        rememberSent(String(sig), base64);
        void (async () => {
          for (let i = 0; i < 30; i++) {
            await new Promise((r) => setTimeout(r, 2_500));
            // The server re-sends the same bytes through its own connection too. "expired" is never trusted this early: keep re-sending.
            if (i % 3 === 0) { const tracked = await trackSent({ data: { signature: String(sig), signed: base64 } }).catch(() => null); if (tracked && tracked.status !== "pending" && tracked.status !== "expired") { refreshAfterTransaction(queryClient, walletAddress); return; } }
            try {
              const st = await rpc.getSignatureStatuses([sig]).send();
              if (st.value[0]?.confirmationStatus) { refreshAfterTransaction(queryClient, walletAddress); return; }
              await rpc.sendTransaction(base64, { encoding: "base64", skipPreflight: true, maxRetries: 0n }).send();
            } catch { /* expired or already landed */ }
          }
        })();
        refreshAfterTransaction(queryClient, walletAddress);
        return String(sig);
      } catch (e) {
        console.error("[Bóveda Market] broadcast failed", e);
        if (e instanceof Error && e.name === "SendTimeout") throw Object.assign(new Error(t("La red tardó demasiado en recibir la operación. Revisa tu billetera antes de volver a intentarlo.")), { name: "SendTimeout" });
        throw new Error(`${t("La red rechazó la operación")}: ${e instanceof Error ? e.message : String(e)}`);
      }
  };
  const guard = () => {
    if (tradeBlock === "treasury") throw new Error(t("Modo operador: la wallet de tesorería no puede operar en Bóveda Market."));
    if (tradeBlock === "external") throw new Error(t("Modo solo consulta: para operar, entra con Google, email o passkey y usa tu billetera protegida de Bóveda Market."));
  };
  // Signing out also releases the browser extension, so the next wallet sign-in can pick a different address.
  const releaseExtensions = useCallback(async () => {
    // Every connected signer: an own wallet whose key was connected shares its address with the protected copy, so none can be told apart by address.
    await Promise.all(wallets.map((w) => Promise.resolve().then(() => w.disconnect()).catch(() => undefined)));
  }, [wallets]);
  const doLogout = useCallback(async (options?: { throwOnError?: boolean }) => { try { await queryClient.cancelQueries(); queryClient.clear(); await releaseExtensions(); await logout(); if (user?.id) { try { sessionStorage.removeItem(`boveda:advanced-logins:${user.id}`); } catch { /* display preference only */ } } setError(null); } catch { const message = t("No se pudo cerrar sesión. Inténtalo de nuevo."); setError(message); if (options?.throwOnError) throw new Error(message); } }, [queryClient, logout, releaseExtensions, user?.id, t]);
  // «Cambiar billetera»: sign out first, then open the wallet sign-in once the old session is really gone.
  const [reopenWallet, setReopenWallet] = useState(false);
  useEffect(() => { if (!reopenWallet || !ready || authenticated) return; setReopenWallet(false); startLogin("wallet"); }, [reopenWallet, ready, authenticated, startLogin]);
  const value: BovedaSession = {
    ready: ready || stalled, sessionKnown: ready || stalled, authenticated, userId: authenticated ? user?.id ?? null : null,
    label: user?.email?.address ?? user?.google?.email ?? (walletAddress ? `${walletAddress.slice(0, 4)}…${walletAddress.slice(-4)}` : t("Mi cuenta")),
    walletAddress, error: error ?? (pendingMethod && !ready ? t("Conectando el acceso seguro…") : stalled && !ready && !isOfficialHost() ? t("Para entrar, abre bovedamarket.app. En esta vista previa el acceso seguro no está disponible.") : null), getAccessToken,
    clearError: () => setError(null),
    exportWallet: embedded && walletAddress ? async () => { await exportWallet({ address: walletAddress }); } : undefined,
    importWallet: authenticated && walletAddress && !embedded && tradeBlock === null ? async (privateKey) => {
      if (validateImportKey(privateKey, walletAddress) !== "valid") throw new Error("invalid-key");
      const imported = await importWallet({ privateKey, additionalSigners: [{ signerId: AUTOPILOT_SIGNER_ID, policyIds: [AUTOPILOT_POLICY_ID] }] });
      if (imported.address !== walletAddress) throw new Error("wallet-mismatch");
      await queryClient.invalidateQueries({ queryKey: ["autopilot", walletAddress] });
    } : undefined,
    security: {
      email: user?.email?.address ?? user?.google?.email ?? null,
      passkeyCount: user?.linkedAccounts.filter(account => account.type === "passkey").length ?? 0,
      enrolledMfa: user?.mfaMethods ?? [],
      availableMfa: mfaMethods,
      hasEmbeddedWallet: user?.linkedAccounts.some(account => account.type === "wallet" && (account.walletClientType === "privy" || account.walletClientType === "privy-v2")) ?? false,
      message: securityMessage,
      linkEmail: () => { setSecurityMessage(null); linkEmail(); },
      updateEmail: () => { setSecurityMessage(null); update(); },
      linkPasskey: () => { if (user?.linkedAccounts.some(a => a.type === "passkey")) return; setSecurityMessage(null); linkPasskey({ name: "Bóveda Market" }); },
      unlinkPasskeys: user && user.linkedAccounts.some(a => a.type === "passkey") && user.linkedAccounts.some(a => a.type === "email" || a.type === "google_oauth") ? async () => {
        setSecurityMessage(null);
        for (const a of user.linkedAccounts) if (a.type === "passkey") await unlinkPasskey(a.credentialId);
        rememberPasskey(false);
        try { localStorage.removeItem("boveda:passkey-later"); } catch { /* ignore */ }
        setSecurityMessage(t("Huella o Face ID desvinculado. Puedes volver a activarlo cuando quieras."));
      } : undefined,
      manageMfa: async () => { setSecurityMessage(null); await showMfaEnrollmentModal(); },
    },
    login: (method) => {
      if (!ready) {
        if (!isOfficialHost()) { setError(t("Abrimos bovedamarket.app en una pestaña nueva para que puedas entrar.")); window.open(OFFICIAL_ORIGIN + window.location.pathname, "_blank", "noopener"); return; }
        setError(null); setPendingMethod(method); return;
      }
      startLogin(method);
    },
    tradeBlock,
    signAndSendAdmin: walletAddress === FEE_WALLET ? (transaction, options) => sendRaw(transaction, options) : undefined,
    signAndSend: async (transaction, options) => {
      guard();
      return sendRaw(transaction, options);
    },
    signOnly: async (transaction, opts) => {
      guard();
      const wallet = await waitForSigner();
      // The caller broadcasts these bytes itself; the staged read-only passes pick up the result.
      try { const signed = (await signTransaction({ transaction, wallet, chain: "solana:mainnet", options: { uiOptions: { showWalletUIs: false } } })).signedTransaction; refreshAfterTransaction(queryClient, walletAddress); return signed; }
      catch (e) {
        if (e instanceof Error && /reject|cancel|exited/i.test(e.message)) throw new Error(t("Cancelaste la firma."));
        throw new Error(`${t("La wallet no pudo firmar")}: ${e instanceof Error ? e.message : String(e)}`);
      }
    },
    signMessage: async (message) => {
      const wallet = await waitForSigner();
      installBufferPolyfill();
      const { signature } = await signWalletMessage({ message: new TextEncoder().encode(message), wallet });
      return bs58.encode(signature);
    },
    buyUsdc: async (amountUsd?: number) => {
      if (!authenticated || !walletAddress) throw new Error(t("Primero entra a tu cuenta"));
      // Solana mainnet CAIP-2 id and the official USDC mint.
      await addFunds({ destination: { address: walletAddress, chain: "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp", asset: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" }, fiat: { defaultAmount: String(Math.max(Number(CARD_MIN_USD), Math.ceil(amountUsd ?? 0))), source: { defaultAsset: "usd" } } });
    },
    buySol: async (solAmount?: string) => {
      if (!authenticated || !walletAddress) throw new Error(t("Primero entra a tu cuenta"));
      // Dedicated MoonPay route: unified addFunds also quotes Stripe, which rejects native SOL.
      await fundWallet({ address: walletAddress, options: { chain: "solana:mainnet", asset: "native-currency", amount: solAmount ?? GAS_TOP_UP_SOL, defaultFundingMethod: "card", card: { preferredProvider: "moonpay" } } });
    },
    // Autopilot: one Privy permission lets Bóveda Market's signer sign only range rebalances (Privy policy), revocable at any time.
    beginnerGuides: authenticated && advanced === null && showBeginnerGuides(embedded, user?.linkedAccounts ?? []),
    accountCreatedAt: user?.createdAt?.getTime() ?? null,
    externalWallet: authenticated && !!walletAddress && !embedded,
    advancedSetup: advanced,
    walletMismatch: missingShown && sessionOwnWallet ? `${sessionOwnWallet.slice(0, 4)}…${sessionOwnWallet.slice(-4)}` : null,
    switchWallet: authenticated && (!!sessionOwnWallet || advanced !== null || walletAddress === FEE_WALLET) ? async () => { await doLogout({ throwOnError: true }); setReopenWallet(true); } : undefined,
    creatingWallet: authenticated && !walletAddress && (creatingWallet || (viaAccount && !hasOwnSolana)),
    loginCount,
    autopilot: embedded && walletAddress && tradeBlock === null ? {
      grant: async () => { await addSigners({ address: walletAddress, signers: [{ signerId: AUTOPILOT_SIGNER_ID, policyIds: [isCustomAutopilotWallet(walletAddress) ? CUSTOM_PRO_POLICY_ID : AUTOPILOT_POLICY_ID] }] }); },
      revoke: async () => { await removeSigners({ address: walletAddress }); },
    } : undefined,
    logout: doLogout,
  };
  // Share this single session with every screen (the engine lives in the root and survives navigation).
  useEffect(() => { publishSession(value, ready); });
  useEffect(() => () => publishSession(null), []);
  return <BovedaSessionContext.Provider value={value}>{children}{emailOpen && <EmailLoginSheet open={emailOpen} onOpenChange={(open) => { setEmailOpen(open); if (!open) { try { sessionStorage.removeItem("boveda:auth-pending"); } catch { /* ignore */ } } }} sendCode={sendCode} loginWithCode={loginWithCode} authenticated={authenticated} security={value.security!} />}<IdleLogout active={ready && authenticated} signedOut={ready && !authenticated} onLogout={doLogout} /></BovedaSessionContext.Provider>;
}

export default function PrivyAccess({ children }: { children: ReactNode }) {
  return <PrivyProvider appId="cmw6ftcf900ge0hl0jyw3rc75" config={{
    loginMethods: ["email", "google", "wallet", "passkey"],
    appearance: { theme: "#14110e", accentColor: "#f7931a", walletChainType: "solana-only", walletList: ["phantom", "jupiter", "detected_solana_wallets", "solflare", "backpack", "okx_wallet", "coinbase_wallet", "wallet_connect"], logo: "/icon-512.png", landingHeader: "Acceso seguro a Bóveda Market" },
    externalWallets: { solana: { connectors: solanaConnectors } },
    embeddedWallets: { showWalletUIs: false, solana: { createOnLogin: SOLANA_CREATE_ON_LOGIN }, ethereum: { createOnLogin: "off" } },
    solana: { rpcs: solanaRpcs },
  }}><SessionBridge>{children}</SessionBridge></PrivyProvider>;
}