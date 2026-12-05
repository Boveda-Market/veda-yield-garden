import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ admin: vi.fn(), set: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (value: unknown) => value;
    const builder = {
      inputValidator: (validator: (value: unknown) => unknown) => { validate = validator; return builder; },
      handler: (handler: (args: { data: unknown }) => unknown) => async ({ data }: { data: unknown }) => handler({ data: validate(data) }),
    };
    return builder;
  },
}));
vi.mock("@/lib/affiliate.functions", () => ({ payoutAdmin: mocks.admin }));
vi.mock("@/lib/autopilot-policy.server", () => ({ setAutopilotFallingReinvestOn: mocks.set }));

import { setAutopilotFallingReinvestPolicy } from "@/lib/autopilot-policy.functions";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.admin.mockResolvedValue(undefined);
  mocks.set.mockResolvedValue(undefined);
});

describe("downward reinvestment operator policy", () => {
  it("lets the verified operator enable or disable the setting", async () => {
    expect(await setAutopilotFallingReinvestPolicy({ data: { token: "verified-operator", enabled: true } })).toEqual({ success: true });
    expect(mocks.admin).toHaveBeenCalledWith("verified-operator");
    expect(mocks.set).toHaveBeenCalledWith(true);
  });

  it("does not change the setting when operator verification fails", async () => {
    mocks.admin.mockRejectedValueOnce(new Error("not operator"));
    expect(await setAutopilotFallingReinvestPolicy({ data: { token: "unverified", enabled: false } })).toMatchObject({ success: false });
    expect(mocks.set).not.toHaveBeenCalled();
  });
});
