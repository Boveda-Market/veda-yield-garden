import { expect, it, vi } from "vitest";
import { retryTemporary } from "@/lib/safe-send-retry";

it("retries temporary broadcast failures with identical signed bytes", async () => {
  const signed = "same-signed-payment";
  const broadcast = vi.fn().mockRejectedValueOnce(new Error("Failed to fetch")).mockRejectedValueOnce(new Error("503 temporarily unavailable")).mockResolvedValue("signature");
  const pause = vi.fn().mockResolvedValue(undefined);
  expect(await retryTemporary(() => broadcast(signed), pause)).toBe("signature");
  expect(broadcast.mock.calls).toEqual([[signed], [signed], [signed]]);
  expect(pause.mock.calls).toEqual([[1000], [2000]]);
});

it.each(["User rejected", "Cancelaste la firma.", "insufficient balance", "simulation failed #-32002", "blockhash expired", "unknown outcome"])("never automatically retries %s", async (message) => {
  const operation = vi.fn().mockRejectedValue(new Error(message));
  await expect(retryTemporary(operation, vi.fn())).rejects.toThrow(message);
  expect(operation).toHaveBeenCalledTimes(1);
});

it("stops after three temporary failures", async () => {
  const operation = vi.fn().mockRejectedValue(new Error("network timeout"));
  await expect(retryTemporary(operation, vi.fn().mockResolvedValue(undefined))).rejects.toThrow("network timeout");
  expect(operation).toHaveBeenCalledTimes(3);
});