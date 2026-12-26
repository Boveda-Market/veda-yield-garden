import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ navigate }) }));
vi.mock("@/lib/session-host", () => ({ useHostedSession: () => null }));
import { ActionSuccess } from "@/components/action-success";
import { LanguageProvider } from "@/lib/i18n";

afterEach(() => { cleanup(); navigate.mockClear(); });
const view = (lang: "es" | "en", onClose = vi.fn()) => { render(<LanguageProvider forced={lang}><ActionSuccess destination="/mercados" doneLabel={lang === "en" ? "Play again" : "Volver a jugar"} secondary={{ label: lang === "en" ? "Go to my wallet" : "Ir a mi Billetera", to: "/wallet" }} title="¡Premio en tu billetera!" body="" signature={null} onClose={onClose} /></LanguageProvider>); return onClose; };

it("the prize receipt's main button returns to Doble o Nada", () => {
  const onClose = view("es");
  fireEvent.click(screen.getByRole("button", { name: "Volver a jugar" }));
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(navigate).toHaveBeenCalledWith({ to: "/mercados" });
});
it("the smaller button under it goes to Billetera", () => {
  const onClose = view("en");
  fireEvent.click(screen.getByRole("button", { name: "Go to my wallet" }));
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(navigate).toHaveBeenCalledWith({ to: "/wallet" });
});
