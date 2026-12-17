import { useState } from "react";
import { ArrowLeftRight, Banknote, CreditCard, Gift, Send, Vault } from "lucide-react";
import { useT } from "@/lib/i18n";
import { ExploreCards } from "@/components/explore-cards";
import { LoginSheet } from "@/components/login-nudge";
import { WalletJourneyWelcome } from "@/components/wallet-journey";
import { ActionTile, WalletActionGrid } from "@/components/wallet-action-grid";

/** Billetera for visitors without an account: same layout at $0, and every money button opens the 3-step sign-in instead of sending them away. */
export function VisitorWallet() {
  const t = useT();
  const [login, setLogin] = useState(false);
  return <div className="mx-auto max-w-2xl space-y-5" data-testid="visitor-wallet">
    <h1 className="font-display text-3xl font-semibold">{t("Billetera")}</h1>
    <WalletJourneyWelcome />
    <WalletActionGrid onQr={() => setLogin(true)}>
      <ActionTile icon={CreditCard} label={t("Depositar dólares")} onClick={() => setLogin(true)} />
      <ActionTile icon={Banknote} label={t("Retirar")} onClick={() => setLogin(true)} />
      <ActionTile icon={Vault} label={t("Bóvedas")} to="/app" />
      <ActionTile icon={Send} label={t("Enviar")} onClick={() => setLogin(true)} />
      <ActionTile icon={ArrowLeftRight} label={t("Cambiar")} onClick={() => setLogin(true)} />
      <ActionTile icon={Gift} label={t("Regalar")} onClick={() => setLogin(true)} />
    </WalletActionGrid>
    <ExploreCards journey />
    <LoginSheet open={login} onOpenChange={setLogin} title={t("Entra para usar tu Billetera")} />
  </div>;
}
