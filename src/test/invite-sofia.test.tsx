import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const route = vi.hoisted(() => ({ pathname: "/invita" }));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => string }) => select({ location: { pathname: route.pathname } }),
}));
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "es" }) }));
vi.mock("@/lib/preferences", () => ({ dismissFloatingSofia: vi.fn(), useHideSofia: () => [false, vi.fn()] }));
vi.mock("@/lib/session-host", () => ({ useHostedSession: () => null }));
vi.mock("@/lib/support-chat.functions", () => ({ askSofia: vi.fn() }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));

import { SupportChat } from "@/components/support-chat";
import { OPEN_SOFIA } from "@/lib/sofia-controls";

beforeEach(() => { route.pathname = "/invita"; });
afterEach(cleanup);

describe("Sofía around the invitation controls", () => {
  it("does not float over Invitaciones", () => {
    render(<SupportChat />);
    expect(screen.queryByRole("button", { name: "Pregúntale a Sofía" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ocultar a Sofía" })).not.toBeInTheDocument();
  });

  it("keeps her floating access on other app screens", () => {
    route.pathname = "/wallet";
    render(<SupportChat />);
    expect(screen.getByRole("button", { name: "Pregúntale a Sofía" })).toBeVisible();
  });

  it("still opens the chat from the menu on Invitaciones", async () => {
    render(<SupportChat />);
    fireEvent(window, new Event(OPEN_SOFIA));
    expect(await screen.findByRole("dialog")).toBeVisible();
  });
});
