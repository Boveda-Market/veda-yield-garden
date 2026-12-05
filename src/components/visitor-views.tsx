import { useState } from "react";
import { ArrowLeftRight, Banknote, CreditCard, QrCode, Send } from "lucide-react";
import { useT } from "@/lib/i18n";
import { ExploreCards } from "@/components/explore-cards";
import { LoginSheet } from "@/components/login-nudge";
import { WalletJourneyWelcome } from "@/components/wallet-journey";
import { Button } from "@/components/ui/button";

/** Billetera for visitors without an account: same layout at $0, and every money button opens the 3-step sign-in instead of sending them away. */
export function VisitorWallet() {
  const t = useT();
  const [login, setLogin] = useState(false);
  const quick = [
    { icon: CreditCard, label: t("Depositar dólares") },
    { icon: Banknote, label: t("Retirar") },
    { icon: ArrowLeftRight, label: t("Cambiar") },
    { icon: Send, label: t("Enviar") },
    { icon: QrCode, label: t("Recibir") },
  ];
  return <div className="mx-auto max-w-2xl space-y-5" data-testid="visitor-wallet">
    <h1 className="font-display text-3xl font-semibold">{t("Billetera")}</h1>
    <WalletJourneyWelcome />
    <ExploreCards journey />
    <section className="border-t border-border py-4">
      <p className="text-sm text-muted-foreground">{t("Balance en dólares")}</p>
      <p className="mt-1 font-display text-4xl tabular-nums">$0.00</p>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{t("Así se ve tu cuenta digital. Entra con Google para activarla y ver tu saldo real.")}</p>
      <div className="mt-4 grid grid-cols-5 gap-1 sm:gap-2">{quick.map((q) => <Button key={q.label} variant="ghost" type="button" onClick={() => setLogin(true)} className="h-auto min-w-0 flex-col gap-1.5 whitespace-normal px-0 text-center text-xs"><span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary"><q.icon size={20} /></span>{q.label}</Button>)}</div>
    </section>
    <LoginSheet open={login} onOpenChange={setLogin} title={t("Entra para usar tu Billetera")} />
  </div>;
}
