import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ grant: vi.fn(), enable: vi.fn(), verify: vi.fn(), set: vi.fn(), invalidate: vi.fn(), active: false }));
vi.mock("@/components/autopilot-toggle", () => ({ useAutopilot: () => ({ wallet: "test-wallet", status: { enabled: mocks.active }, session: { autopilot: { grant: mocks.grant, revoke: vi.fn() } } }) }));
vi.mock("@/lib/autopilot.functions", () => ({ enableAutopilot: mocks.enable, autopilotStatus: mocks.verify }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ setQueryData: mocks.set, invalidateQueries: mocks.invalidate }) }));

import { DepositAutopilot } from "@/components/deposit-autopilot";

beforeEach(() => { mocks.active = false; mocks.grant.mockResolvedValue(undefined); mocks.enable.mockResolvedValue({ enabled: true }); mocks.verify.mockResolvedValue({ enabled: true, permissionGranted: true, enrolled: true }); mocks.invalidate.mockResolvedValue(undefined); });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("deposit Autopilot permission", () => {
  it("hides the green indicator without changing accepted permission or requesting another grant", () => {
    mocks.active = true;
    const ready = vi.fn();
    render(<DepositAutopilot hideStatus authorization onAuthorizedChange={ready} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(ready).toHaveBeenLastCalledWith(true);
    expect(mocks.grant).not.toHaveBeenCalled();
  });
  it("shows the included indicator without requesting permission during ordinary review", () => {
    render(<DepositAutopilot />);
    expect(screen.getByText("Piloto automático incluido")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(mocks.grant).not.toHaveBeenCalled();
  });
  it("requires an explicit checkbox and verifies the same rebalance-only permission", async () => {
    const ready = vi.fn();
    const view = render(<DepositAutopilot authorization onAuthorizedChange={ready} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Aceptar términos y condiciones" }));
    expect(screen.getByRole("link", { name: "términos y condiciones" })).toHaveAttribute("href", "/terminos");
    await waitFor(() => expect(mocks.verify).toHaveBeenCalledWith({ data: { wallet: "test-wallet" } }));
    expect(mocks.grant).toHaveBeenCalledOnce();
    expect(mocks.enable).toHaveBeenCalledWith({ data: { wallet: "test-wallet" } });
    expect(mocks.set).toHaveBeenCalledWith(["autopilot", "test-wallet"], { enabled: true, permissionGranted: true, enrolled: true });
    mocks.active = true;
    view.rerender(<DepositAutopilot authorization onAuthorizedChange={ready} />);
    await waitFor(() => expect(ready).toHaveBeenLastCalledWith(true));
  });
  it("activates once when the visible line is tapped instead of the box", async () => {
    render(<DepositAutopilot authorization />);
    fireEvent.click(screen.getByText("Acepto los"));
    await waitFor(() => expect(mocks.grant).toHaveBeenCalledOnce());
    expect(mocks.enable).toHaveBeenCalledOnce();
  });
  it("does not report activation when fresh verification fails", async () => {
    mocks.verify.mockResolvedValue({ enabled: false, permissionGranted: true });
    const ready = vi.fn();
    render(<DepositAutopilot authorization onAuthorizedChange={ready} />);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(await screen.findByRole("alert")).toHaveTextContent("no se movieron fondos");
    expect(ready).not.toHaveBeenCalledWith(true);
  });
});
