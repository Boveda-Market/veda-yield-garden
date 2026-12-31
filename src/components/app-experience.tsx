import { OriginHomeLink } from "@/components/origin-home-link";
import { isOperatorSession } from "@/lib/operators";
import { BrandLogo } from "@/components/brand-logo";
import { LoginNudge } from "./login-nudge";
import { BootSplash } from "./boot-splash";
import { NeonLoader } from "./neon-loader";
import { LoginAlert } from "@/components/login-alert";
import { Dismissible } from "@/components/dismissible";
import { PoweredBy } from "@/components/powered-by";
import { TokenIcon } from "@/components/token-icon";
import { LiveEarnings } from "./live-earnings";
import { useT, useI18n } from "@/lib/i18n";
import { ClientOnly, Link, useNavigate } from "@tanstack/react-router";
import { Suspense, useEffect, useState } from "react";
import { lazyWithReload } from "@/lib/lazy-reload";
import {
  ShieldAlert,
  ArrowDownToLine,
  Sprout,
  Vault as VaultIcon,
  Wallet,
  LayoutDashboard,
  PieChart,
  UserRound,
  Home,
  Gift,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { AFFILIATE_PAYOUT_WALLET } from "@/lib/affiliate";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { demoSessionKey, readDemoSession } from "@/lib/demo-session";
import { VAULTS, accrued, type Position, type Vault } from "@/lib/vaults";
import { Button } from "@/components/ui/button";
import { PoolDetails } from "@/components/pool-details";
import { transactionAmounts, validDeposit } from "@/lib/fees";
import { FeeBreakdown } from "@/components/fee-breakdown";
import { RealOverview } from "@/components/real-overview";
import { OpenPositionsMini } from "@/components/open-positions-mini";
import { canUseTrial, type AppMode } from "@/lib/app-mode";
import { AccountSettings } from "@/components/account-settings";
import { AffiliatePanel } from "./affiliate-panel";
import { SafetyWelcome } from "./safety-notice";
import { NotificationsCenter } from "./notifications-center";
import { AccountSecuritySettings } from "./account-security";
import { WalletPanel } from "./wallet-panel";
import { MarketsPanel } from "./markets-panel";
import { BottomNav, ProfileMenu } from "./app-nav";
import { AppFooterLinks } from "./app-footer-links";
import { ScrollHint } from "./scroll-hint";
import { BackButton } from "./back-button";
import { HostedSession } from "./session-host";
import { ActivityView } from "@/components/activity-view";
import {
  guestDemoKey,
  readTrialActivity,
  trialActivityKey,
  trialHarvestSummary,
  type TrialActivity,
} from "@/lib/trial-activity";
import { BovedaSessionContext } from "@/hooks/use-boveda-session";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
const PortfolioPanel = lazyWithReload(() =>
  import("@/components/portfolio-panel").then((module) => ({ default: module.PortfolioPanel })),
);

const AdminDashboard = lazyWithReload(() =>
  import("@/components/admin-dashboard").then((m) => ({ default: m.AdminDashboard })),
);

function AccessLoading() {
  return <BootSplash />;
}

/** Signed-out visit to a private screen: go straight to sign-in (no intermediate button) and come back here after. */
function ToSignIn() {
  const navigate = useNavigate();
  const { lang } = useI18n();
  useEffect(() => {
    try {
      sessionStorage.setItem(
        "boveda:after-login",
        window.location.pathname + window.location.search,
      );
    } catch {
      /* ignore */
    }
    void navigate({ to: lang === "en" ? "/en/sign-in" : "/acceso", replace: true });
  }, [navigate, lang]);
  return <BootSplash />;
}

export function AppExperience({
  guest = false,
  view = "vaults",
}: {
  guest?: boolean;
  view?:
    | "vaults"
    | "portfolio"
    | "activity"
    | "account"
    | "security"
    | "notifications"
    | "invite"
    | "wallet"
    | "markets"
    | "admin";
}) {
  const t = useT();
  return (
    <ClientOnly fallback={<AccessLoading />}>
      <Suspense fallback={<AccessLoading />}>
        {guest ? (
          <BovedaSessionContext.Provider
            value={{
              ready: true,
              authenticated: false,
              userId: null,
              label: t("Invitado"),
              walletAddress: null,
              error: null,
              login: () => {},
              logout: async () => {},
              signAndSend: async () => {
                throw new Error(t("Invitado solo puede usar Prueba"));
              },
            }}
          >
            <SessionPage guest view={view} />
          </BovedaSessionContext.Provider>
        ) : (
          <HostedSession fallback={<AccessLoading />}>
            <SessionPage view={view} />
          </HostedSession>
        )}
      </Suspense>
    </ClientOnly>
  );
}
const VIEW_TITLES = {
  vaults: "Bóvedas",
  portfolio: "Tu portafolio",
  activity: "Actividad de mi billetera",
  account: "Tu cuenta",
  security: "Seguridad",
  notifications: "Notificaciones",
  invite: "Invita y gana",
  wallet: "Mi Billetera",
  markets: "Predicciones",
  admin: "Panel de Control",
} as const;

function SessionPage({
  guest = false,
  view,
}: {
  guest?: boolean;
  view:
    | "vaults"
    | "portfolio"
    | "activity"
    | "account"
    | "security"
    | "notifications"
    | "invite"
    | "wallet"
    | "markets"
    | "admin";
}) {
  const t = useT();
  const session = useBovedaSession();
  const [mode, setMode] = useState<AppMode>("real");
  const [modeReady, setModeReady] = useState(false);
  useEffect(() => {
    try {
      sessionStorage.removeItem("boveda-mode");
    } catch {}
    setMode("real");
    setModeReady(true);
  }, []);
  if (!guest && (!(session.sessionKnown || session.ready) || !modeReady)) return <AccessLoading />;
  if (
    !guest &&
    !session.authenticated &&
    !["markets", "vaults", "wallet", "portfolio"].includes(view)
  )
    return <ToSignIn />;
  return (
    <Dashboard
      key={`${session.userId ?? "guest"}:${guest ? "trial" : mode}`}
      mode={guest ? "trial" : mode}
      guest={guest}
      view={view}
      onModeChange={(value) => {
        if (guest) return;
        setMode(value);
        try {
          sessionStorage.setItem("boveda-mode", value);
        } catch {}
      }}
    />
  );
}

function Dashboard({
  mode,
  onModeChange,
  guest,
  view,
}: {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  guest: boolean;
  view:
    | "vaults"
    | "portfolio"
    | "activity"
    | "account"
    | "security"
    | "notifications"
    | "invite"
    | "wallet"
    | "markets"
    | "admin";
}) {
  const t = useT();
  const { lang } = useI18n();
  const fmt = (n: number, d = 2) =>
    n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const session = useBovedaSession();
  const navigate = useNavigate();
  const signOut = () =>
    void (async () => {
      try {
        localStorage.removeItem("boveda.safety.seen");
      } catch {}
      try {
        sessionStorage.removeItem("boveda:auth-pending");
        sessionStorage.removeItem("boveda:passkey-auto");
      } catch {}
      await session.logout();
      window.location.replace(lang === "en" ? "/en/sign-in" : "/acceso");
    })();
  const user = guest
    ? t("Invitado")
    : session.authenticated && session.userId
      ? session.label
      : null;
  const identity = guest ? "guest" : session.userId;
  const storageKey = guest ? guestDemoKey : identity ? demoSessionKey(identity) : "";
  const trialAllowed = canUseTrial(mode, session.authenticated, session.userId, guest);
  const [activities, setActivities] = useState<TrialActivity[]>([]);
  const [guestView, setGuestView] = useState<
    "vaults" | "portfolio" | "activity" | "invite" | "account" | "markets"
  >("vaults");
  const activeView = guest ? guestView : view;
  const [wallet, setWallet] = useState(0);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(0);
  const [depositFor, setDepositFor] = useState<Vault | null>(null);
  const [addToId, setAddToId] = useState<string | null>(null);
  const [detailsFor, setDetailsFor] = useState<Vault | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [review, setReview] = useState<{
    kind: "harvest" | "exit";
    position: Position;
    amount: number;
  } | null>(null);

  useEffect(() => {
    if (trialAllowed && identity) {
      let raw: string | null = null;
      try {
        raw = localStorage.getItem(storageKey);
      } catch {
        /* Storage may be disabled. */
      }
      const data = readDemoSession(raw);
      setWallet(data.wallet);
      setPositions(data.positions);
      try {
        setActivities(readTrialActivity(localStorage.getItem(trialActivityKey(identity))));
      } catch {}
    }
    setLoaded(true);
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [mode, session.authenticated, session.userId]);
  useEffect(() => {
    if (!loaded || !identity || !trialAllowed) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ wallet, positions }));
      localStorage.setItem(trialActivityKey(identity), JSON.stringify(activities));
    } catch {
      /* Continue without persistence. */
    }
  }, [loaded, mode, session.authenticated, session.userId, wallet, positions, activities]);

  const record = (
    kind: TrialActivity["kind"],
    vaultId: string,
    values: ReturnType<typeof transactionAmounts>,
  ) =>
    setActivities((previous) =>
      [{ id: crypto.randomUUID(), kind, vaultId, ...values, at: Date.now() }, ...previous].slice(
        0,
        200,
      ),
    );
  const notify = (m: string) => setToast(m);
  const vault = (id: string) => VAULTS.find((v) => v.id === id);
  const invested = positions.reduce((s, p) => s + p.principal, 0);
  const earned = positions.reduce((s, p) => s + accrued(p, vault(p.vaultId)?.apy ?? 0, now), 0);
  const harvestSummary = trialHarvestSummary(activities);

  const confirmWithdrawal = () => {
    if (!trialAllowed || !review || !positions.some((p) => p.id === review.position.id)) return;
    const values = transactionAmounts(review.amount);
    if (values.gross <= 0) return;
    if (review.kind === "harvest") {
      setPositions((ps) =>
        ps.map((x) =>
          x.id === review.position.id ? { ...x, claimed: x.claimed + values.gross } : x,
        ),
      );
    } else {
      setPositions((ps) => ps.filter((x) => x.id !== review.position.id));
    }
    record(review.kind, review.position.vaultId, values);
    setWallet((w) => w + values.net);
    setReview(null);
    notify(
      t("{kind} de Prueba: {net} créditos netos · cargo ficticio {fee}", {
        kind: t(review.kind === "harvest" ? "Cosecha" : "Liquidación"),
        net: fmt(values.net, 6),
        fee: fmt(values.fee, 6),
      }),
    );
  };
  const deposit = (v: Vault, amt: number) => {
    if (!trialAllowed || !user || !Number.isFinite(amt) || !validDeposit(String(amt), wallet))
      return;
    const values = transactionAmounts(amt, "deposit");
    record("deposit", v.id, values);
    setPositions((ps) =>
      addToId && ps.some((x) => x.id === addToId)
        ? ps.map((x) => (x.id === addToId ? { ...x, principal: x.principal + values.net } : x))
        : [
            ...ps,
            {
              id: crypto.randomUUID(),
              vaultId: v.id,
              principal: values.net,
              openedAt: Date.now(),
              claimed: 0,
            },
          ],
    );
    setAddToId(null);
    setWallet((w) => w - values.gross);
    setDepositFor(null);
    notify(
      t("Depósito de Prueba: {net} créditos invertidos · cargo ficticio {fee}", {
        net: fmt(values.net, 6),
        fee: fmt(values.fee, 6),
      }),
    );
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className={`mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 ${activeView === "markets" ? "py-3 sm:py-5" : "py-5"}`}>
        <OriginHomeLink
          aria-label={t("Bóveda Market · Ir al inicio")}
          className="flex items-center gap-2 font-display text-xl font-bold"
        ><BrandLogo beta /></OriginHomeLink>
        {(user || session.ready) && (
          <div className="ml-auto flex items-center gap-2">
            <ProfileMenu
              user={user}
              guest={guest}
              onSelect={(v) => {
                if (guest) setGuestView(v as typeof guestView);
              }}
              onLogout={signOut}
            />
          </div>
        )}
      </header>

      <main key={activeView} className="view-in mx-auto max-w-5xl px-5 pb-28">
        {guest && (
          <p className="mb-4 text-xs text-muted-foreground">
            <strong className="text-foreground">{t("Invitado · Prueba")}</strong>{" "}
            {t("· Sin dinero real")}
          </p>
        )}
        {user && !guest && <SafetyWelcome />}
        {!guest &&
          ["account", "security", "notifications", "activity", "invite"].includes(activeView) && (
            <BackButton inApp className="mb-2" />
          )}
        {session.error && (
          <LoginAlert
            className="mb-4"
            message={session.error}
            onDismiss={() => session.clearError?.()}
          />
        )}

        {session.authenticated && session.tradeBlock && (
          <section
            role="note"
            className="mb-4 rounded-2xl border border-primary/40 bg-primary/5 p-4 text-sm"
          >
            <p className="font-semibold">
              {session.tradeBlock === "treasury"
                ? t("Modo operador activo")
                : t("Modo solo consulta")}
            </p>
            <p className="mt-1 text-muted-foreground">
              {session.tradeBlock === "treasury"
                ? t(
                    "Estás conectado con la billetera de tesorería, reservada para administrar Bóveda Market. No puede depositar, jugar ni retirar. Abre el Panel de Control desde el menú.",
                  )
                : t(
                    "Con una wallet externa puedes ver la app, pero no operar. Para operar, entra con Google, email o passkey y usa tu billetera protegida de Bóveda Market.",
                  )}
            </p>
            {session.tradeBlock === "external" && (
              <Button
                className="mt-3"
                size="sm"
                onClick={async () => {
                  await session.logout();
                  session.login("google");
                }}
              >
                {t("Entrar con Google")}
              </Button>
            )}
            {session.tradeBlock === "treasury" && session.switchWallet && (
              <Button className="mt-3" size="sm" variant="outline" onClick={() => void session.switchWallet?.().catch(() => undefined)}>
                {lang === "en" ? "Sign out and switch wallet" : "Cerrar sesión y cambiar billetera"}
              </Button>
            )}
          </section>
        )}
        {session.authenticated && session.walletMismatch && (
          <section role="alert" className="mb-4 rounded-2xl border border-primary/40 bg-primary/5 p-4 text-sm">
            <p className="font-semibold">{lang === "en" ? "Your wallet changed" : "Cambiaste de billetera"}</p>
            <p className="mt-1 text-muted-foreground">
              {lang === "en"
                ? `This session belongs to wallet ${session.walletMismatch}. Select it again in your wallet app to continue, or sign out to come in with another one.`
                : `Esta sesión pertenece a la billetera ${session.walletMismatch}. Vuelve a elegirla en tu app de billetera para continuar, o cierra sesión para entrar con otra.`}
            </p>
            <Button className="mt-3 min-h-11" size="sm" onClick={() => void session.switchWallet?.().catch(() => undefined)}>
              {lang === "en" ? "Sign out and switch wallet" : "Cerrar sesión y cambiar billetera"}
            </Button>
          </section>
        )}
        {activeView === "markets" ? (
          <>
            <MarketsPanel identity={identity ?? "anon"} />
            {!identity && <LoginNudge />}
          </>
        ) : activeView === "wallet" ? (
          <WalletPanel />
        ) : activeView === "invite" ? (
          <div className="mx-auto max-w-3xl">
            <AffiliatePanel />
            {isOperatorSession(session) && (
              <Link
                to="/admin"
                className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 p-4 font-semibold text-primary"
              >
                <ShieldCheck size={18} />
                {t("Abrir Panel de Control")}
              </Link>
            )}
          </div>
        ) : activeView === "admin" ? (
          <Suspense fallback={<NeonLoader />}>
            <AdminDashboard />
          </Suspense>
        ) : activeView === "account" ? (
          <AccountSettings />
        ) : activeView === "notifications" ? (
          <div className="mx-auto max-w-3xl py-8">
            <h1 className="mb-6 font-display text-3xl font-semibold">{t("Notificaciones")}</h1>
            <NotificationsCenter />
          </div>
        ) : activeView === "security" ? (
          <div className="mx-auto max-w-3xl space-y-6 py-8">
            <h1 className="font-display text-3xl font-semibold">{t("Seguridad")}</h1>
            <div className="rounded-2xl border border-border bg-card p-6 [&>section]:mt-0 [&>section]:border-t-0 [&>section]:pt-0">
              <AccountSecuritySettings />
            </div>
          </div>
        ) : activeView === "activity" ? (
          <>
            <ActivityView
              trial={mode === "trial"}
              wallet={session.walletAddress}
              rows={activities}
            />
          </>
        ) : mode === "real" && !guest ? (
          <>
            <RealOverview
              portfolioOnly={activeView === "portfolio"}
              walletAddress={session.walletAddress}
              onDetails={setDetailsFor}
            />
          </>
        ) : user ? (
          <>
            <section
              aria-label={t("Estado del modo Prueba")}
              className="border-y border-border py-8"
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className="shrink-0 text-primary" size={24} />
                <h1 className="font-display text-2xl font-semibold">
                  {activeView === "portfolio" ? t("Tu portafolio · Prueba") : t("Bóvedas · Prueba")}
                </h1>
              </div>
              <p role="status" className="mt-4 font-semibold">
                {t("Créditos ficticios · sin dinero real")}
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                {t(
                  "Intereses ficticias progresivas en entradas y salidas, iguales a Real. Un crédito simula un USDC; no se puede retirar ni convertir en dinero.",
                )}
              </p>
              {session.walletAddress && (
                <p className="mt-4 break-all text-xs text-muted-foreground">
                  {t("Wallet conectada:")} {session.walletAddress}
                </p>
              )}
              <dl className="mt-6 grid gap-5 sm:grid-cols-3">
                <div>
                  <dt className="text-sm text-muted-foreground">{t("Balance total · ficticio")}</dt>
                  <dd className="mt-1 break-all font-display text-xl">
                    {fmt(wallet + invested + earned)} {t("créditos")}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">{t("Disponible")}</dt>
                  <dd className="mt-1 break-all font-display text-xl">
                    {fmt(wallet)} {t("créditos")}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    {t("Posiciones en estos pools")}
                  </dt>
                  <dd className="mt-1 font-display text-xl">{positions.length}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">{t("Ganancias pendientes")}</dt>
                  <dd className="mt-1 break-all font-display text-xl text-primary">
                    +{fmt(earned, 4)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    {t("Ganancias cosechadas · netas")}
                  </dt>
                  <dd className="mt-1 break-all font-display text-xl text-primary">
                    {fmt(harvestSummary.harvested, 6)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">{t("Porcentaje cosechado")}</dt>
                  <dd className="mt-1 font-display text-xl text-primary">
                    {harvestSummary.percent === null
                      ? "—"
                      : harvestSummary.percent > 0 && harvestSummary.percent < 0.0001
                        ? "<0.0001%"
                        : `${fmt(harvestSummary.percent, 4)}%`}
                  </dd>
                </div>
              </dl>
              <p className="mt-5 text-xs leading-5 text-muted-foreground">
                {t(
                  "Cosechado después del cargo ficticio por niveles, sobre los depósitos del historial de Prueba de este navegador; no es una tasa anual. Las posiciones de Prueba no aparecen en Real.",
                )}
              </p>
            </section>
            {activeView === "portfolio" && positions.length > 0 && (
              <section
                aria-label={t("Posiciones de Prueba")}
                className="border-b border-border py-8"
              >
                <h2 className="font-display text-lg font-semibold">
                  {t("Mis posiciones · Prueba")}
                </h2>
                <div className="mt-4 space-y-4">
                  {positions.map((p) => {
                    const v = vault(p.vaultId);
                    if (!v) return null;
                    const a = accrued(p, v.apy, now);
                    return (
                      <article key={p.id} className="rounded-lg border border-border bg-card p-5">
                        <h3 className="font-display font-semibold">{t(v.name)}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">{v.pair}</p>
                        <PoweredBy brand="meteora" className="mt-1 !justify-start" />
                        <p className="mt-3 break-all text-sm">
                          {t("Capital:")} {fmt(p.principal)} {t("créditos")}
                        </p>
                        <LiveEarnings
                          base={a}
                          ratePerMs={(p.principal * (v.apy / 100)) / (365 * 24 * 3600 * 1000)}
                          since={now}
                          unit=""
                          suffix={` ${t("créditos")}`}
                          label={t("Ganancias acumuladas:")}
                        />
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button
                            onClick={() => {
                              setAddToId(p.id);
                              setDepositFor(v);
                            }}
                          >
                            {t("Depositar más")}
                          </Button>
                          <Button
                            variant="secondary"
                            disabled={transactionAmounts(a).gross <= 0}
                            onClick={() => setReview({ kind: "harvest", position: p, amount: a })}
                          >
                            <Sprout size={16} />
                            {t("Cosechar Ganancias")}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() =>
                              setReview({ kind: "exit", position: p, amount: p.principal + a })
                            }
                          >
                            <ArrowDownToLine size={16} />
                            {t("Cerrar y Liquidar")}
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
            {activeView === "portfolio" && identity && loaded && (
              <div className="py-8">
                <Suspense fallback={<NeonLoader />}>
                  <PortfolioPanel
                    identity={identity}
                    wallet={wallet}
                    invested={invested}
                    pending={earned}
                    positions={positions}
                    rows={activities}
                    now={now}
                  />
                </Suspense>
              </div>
            )}
            {activeView === "vaults" && positions.length === 0 && (
              <p className="border-b border-border py-8 text-muted-foreground">
                {t("Aún no tienes posiciones. Elige una bóveda abajo para empezar.")}
              </p>
            )}
            {activeView === "vaults" && (
              <OpenPositionsMini
                items={positions.flatMap((p) => {
                  const v = vault(p.vaultId);
                  if (!v) return [];
                  return [
                    {
                      key: p.id,
                      symbol: v.pair.split("/")[0] ?? "",
                      name: v.name,
                      value: `${fmt(p.principal)} ${t("créditos")}`,
                      onDeposit: () => {
                        setAddToId(p.id);
                        setDepositFor(v);
                      },
                      onClose: () =>
                        setReview({
                          kind: "exit",
                          position: p,
                          amount: p.principal + accrued(p, v.apy, now),
                        }),
                    },
                  ];
                })}
              />
            )}
            {activeView === "vaults" && (
              <>
                <div className="mb-4 mt-10 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold">
                    {t("Bóvedas disponibles · Prueba")}
                  </h2>
                  <PoweredBy brand="meteora" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {VAULTS.map((v) => (
                    <article
                      key={v.id}
                      className="flex flex-col rounded-lg border border-border bg-card p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>{t("Pool de liquidez")}</span>
                        <span>
                          {t("Riesgo")} {t(v.risk)}
                        </span>
                      </div>
                      <h3 className="mt-4 flex items-center gap-2 font-display text-xl font-semibold">
                        <TokenIcon symbol={v.pair.split("/")[0] ?? ""} size={28} />
                        {t(v.name)}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">{v.pair}</p>
                      <p className="mt-5 font-display text-4xl font-bold text-primary">
                        {v.apy}%
                        <span className="ml-1 text-sm font-normal text-muted-foreground">
                          {t("APY ilustrativo")}
                        </span>
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {t("Ejemplo de simulación · no es una tasa verificada del pool.")}
                      </p>
                      <p className="mt-5 flex-1 text-sm leading-6 text-muted-foreground">
                        {t(v.blurb)}
                      </p>
                      {(() => {
                        const own = positions.find((x) => x.vaultId === v.id);
                        if (!own) return null;
                        const a = accrued(own, v.apy, now);
                        return (
                          <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-2">
                            <Button
                              className="h-11 w-full text-base font-semibold"
                              disabled={transactionAmounts(a).gross <= 0}
                              onClick={() =>
                                setReview({ kind: "harvest", position: own, amount: a })
                              }
                            >
                              <Sprout size={18} />
                              {t("Cosechar ganancias")}
                            </Button>
                            <Button
                              variant="outline"
                              className="mt-2 h-10 w-full border-primary/40 font-semibold"
                              onClick={() =>
                                setReview({
                                  kind: "exit",
                                  position: own,
                                  amount: own.principal + a,
                                })
                              }
                            >
                              <ArrowDownToLine size={16} />
                              {t("Liquidar")}
                            </Button>
                          </div>
                        );
                      })()}
                      <Button
                        variant="outline"
                        className="mt-4 w-full"
                        onClick={() => setDetailsFor(v)}
                      >
                        {t("Detalles de la bóveda")}
                      </Button>
                      <Button
                        variant={
                          positions.some((x) => x.vaultId === v.id) ? "secondary" : "default"
                        }
                        className="mt-2 w-full font-semibold"
                        onClick={() => {
                          setAddToId(positions.find((x) => x.vaultId === v.id)?.id ?? null);
                          setDepositFor(v);
                        }}
                      >
                        {positions.some((x) => x.vaultId === v.id)
                          ? t("Depositar más")
                          : t("Depositar créditos")}
                      </Button>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        ) : null}
      </main>

      {(activeView === "portfolio" || activeView === "wallet") && (
        <ScrollHint key={activeView} view={activeView} />
      )}
      <BottomNav
        active={activeView}
        guest={guest}
        onSelect={(v) => setGuestView(v as typeof guestView)}
      />
      <footer className="border-t border-border pb-20">
        <div className="mx-auto max-w-5xl px-5 py-8 text-xs leading-relaxed text-muted-foreground">
          <p className="font-semibold text-foreground">
            © {new Date().getFullYear()} Bóveda Strategic Solutions
          </p>
          <AppFooterLinks />
        </div>
      </footer>

      {mode === "trial" && depositFor && (
        <DepositSheet
          vault={depositFor}
          max={wallet}
          onClose={() => {
            setDepositFor(null);
            setAddToId(null);
          }}
          onConfirm={deposit}
        />
      )}
      {detailsFor && (
        <PoolDetails key={detailsFor.id} vault={detailsFor} onClose={() => setDetailsFor(null)} />
      )}
      {mode === "trial" && review && (
        <WithdrawalReview
          key={`${review.kind}-${review.position.id}`}
          kind={review.kind}
          amount={review.amount}
          onClose={() => setReview(null)}
          onConfirm={confirmWithdrawal}
        />
      )}
      {toast && (
        <Dismissible
          key={toast}
          onDismiss={() => setToast(null)}
          className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-lg bg-primary text-primary-foreground shadow-lg"
        >
          <div role="status" className="px-5 py-3 pr-12 text-sm font-semibold">
            {toast}
          </div>
        </Dismissible>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  const t = useT();
  return (
    <div>
      <p className="text-muted-foreground">{t(label)}</p>
      <p className={`mt-1 font-display text-lg font-semibold ${accent ? "text-primary" : ""}`}>
        {value}
      </p>
    </div>
  );
}

function DepositSheet({
  vault,
  max,
  onClose,
  onConfirm,
}: {
  vault: Vault;
  max: number;
  onClose: () => void;
  onConfirm: (v: Vault, a: number) => void;
}) {
  const t = useT();
  const fmt = (n: number, d = 2) =>
    n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const [amt, setAmt] = useState("");
  const [accepted, setAccepted] = useState(false);
  const n = Number(amt);
  const ok = validDeposit(amt, max);
  const preview = Number.isFinite(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER / 1_000_000 ? n : 0;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg bg-card">
        <DialogTitle className="pr-4 font-display text-xl">
          {t("Prueba · Depositar en")} {t(vault.name)}
        </DialogTitle>
        <DialogDescription>
          {t("Depósito con créditos ficticios y comisión de entrada del 0%. No mueve dinero.")}
        </DialogDescription>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("Disponible:")} {fmt(max)} {t("créditos")}
        </p>
        <div className="mt-6 flex items-center rounded-2xl bg-background px-5 py-4">
          <input
            aria-label={t("Importe del depósito")}
            autoFocus
            inputMode="decimal"
            value={amt}
            onChange={(e) => setAmt(e.target.value.replace(/[^0-9.]/g, ""))}
            placeholder="0.00"
            className="min-w-0 w-full bg-transparent font-display text-4xl font-bold outline-none"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAmt(String(transactionAmounts(max).gross))}
          >
            {t("MÁX")}
          </Button>
        </div>
        <FeeBreakdown amount={preview} deposit />
        <p className="text-xs text-muted-foreground">
          {t("Ganancia ilustrativa anual antes de cargos de salida:")}{" "}
          {fmt((transactionAmounts(preview, "deposit").net * vault.apy) / 100)} {t("créditos")}
        </p>
        <AcceptTerms accepted={accepted} onChange={setAccepted} deposit />
        <Button
          disabled={!ok || !accepted}
          onClick={() => onConfirm(vault, n)}
          className="mt-2 w-full"
        >
          {t("Confirmar depósito de Prueba")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function AcceptTerms({
  accepted,
  onChange,
  deposit = false,
}: {
  accepted: boolean;
  onChange: (value: boolean) => void;
  deposit?: boolean;
}) {
  const t = useT();
  return (
    <label className="flex items-start gap-3 text-xs leading-5 text-muted-foreground">
      <input
        type="checkbox"
        checked={accepted}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1"
      />
      <span>
        {t("Acepto")}{" "}
        {deposit
          ? t("la comisión de entrada y salida según el monto")
          : t("el cargo de salida según el monto")}{" "}
        {t("y los")}{" "}
        <Link to="/terminos" className="text-primary underline">
          {t("términos y condiciones")}
        </Link>
        .
      </span>
    </label>
  );
}

function WithdrawalReview({
  kind,
  amount,
  onClose,
  onConfirm,
}: {
  kind: "harvest" | "exit";
  amount: number;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = useT();
  const [accepted, setAccepted] = useState(false);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg bg-card">
        <DialogTitle>
          {t("Prueba ·")} {kind === "harvest" ? t("Cosechar ganancias") : t("Cerrar y liquidar")}
        </DialogTitle>
        <DialogDescription>
          {kind === "harvest"
            ? t(
                "El principal ficticio permanece invertido. El cargo simulado se descuenta solo de las ganancias cosechadas.",
              )
            : t(
                "Se cerrará la posición ficticia. El cargo simulado se descuenta del principal y las ganancias sin cosechar.",
              )}
        </DialogDescription>
        <FeeBreakdown amount={amount} />
        {kind === "harvest" && <AcceptTerms accepted={accepted} onChange={setAccepted} />}
        <Button disabled={kind === "harvest" && !accepted} onClick={onConfirm}>
          {kind === "harvest" ? t("Confirmar cosecha") : t("Confirmar liquidación")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
