import { useT } from "@/lib/i18n";

/** Calm, shared development disclosure; never an extra popup or a transaction warning. */
export function DevelopmentNotice({ detailed = false, className = "" }: { detailed?: boolean; className?: string }) {
  const t = useT();
  return <p className={`text-xs leading-6 text-muted-foreground ${className}`}>
    <strong className="font-semibold text-foreground">{t("En desarrollo activo")}:</strong>{" "}
    {t("Bóveda Market está en desarrollo activo; las funciones y condiciones pueden cambiar para seguir mejorando la experiencia.")}
    {detailed && <> {t("Esto incluye ajustes en las pantallas, funciones, disponibilidad de servicios y tarifas. Revisa las condiciones vigentes y los importes antes de confirmar una operación.")}</>}
  </p>;
}