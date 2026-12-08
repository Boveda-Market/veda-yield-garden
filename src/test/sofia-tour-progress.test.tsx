import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/components/login-nudge", () => ({ LoginSheet: () => null }));
vi.mock("@/components/install-app", () => ({ InstallAppButton: () => null }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: unknown }) => children, useRouter: () => null }));

import { SofiaTour, type Station } from "@/components/app-tour";

afterEach(cleanup);

it("allows direct forward and backward jumps without finishing or closing the tour", async () => {
  const finish = vi.fn(), close = vi.fn();
  const stations: Station[] = [
    { target: null, tone: "btc", area: "Uno", text: "Uno" },
    { target: null, tone: "btc", area: "Dos", text: "Dos" },
    { target: null, tone: "btc", area: "Tres", text: "Tres" },
  ];
  render(<SofiaTour open onClose={close} onFinish={finish} stations={stations} />);
  const current = () => screen.getAllByRole("button").find(button => button.getAttribute("aria-current") === "step");
  await waitFor(() => expect(current()).toBe(screen.getByRole("button", { name: "Paso 1: Uno" })), { timeout: 4000 });
  fireEvent.click(screen.getByRole("button", { name: "Paso 3: Tres" }));
  await waitFor(() => expect(current()).toBe(screen.getByRole("button", { name: "Paso 3: Tres" })), { timeout: 4000 });
  expect(finish).not.toHaveBeenCalled();
  expect(close).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Paso 1: Uno" }));
  await waitFor(() => expect(current()).toBe(screen.getByRole("button", { name: "Paso 1: Uno" })), { timeout: 4000 });
  fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  await waitFor(() => expect(current()).toBe(screen.getByRole("button", { name: "Paso 2: Dos" })), { timeout: 4000 });
  expect(finish).not.toHaveBeenCalled();
  expect(close).not.toHaveBeenCalled();
});