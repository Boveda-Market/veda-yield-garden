import { afterEach, describe, expect, it } from "vitest";
import { Buffer as BrowserBuffer } from "buffer";
import { installBufferPolyfill } from "@/lib/buffer-polyfill";

const original = globalThis.Buffer;
afterEach(() => { globalThis.Buffer = original; });

describe("browser Buffer initialization", () => {
  it("restores Buffer before decoding account data when the browser has no native Buffer", () => {
    Reflect.deleteProperty(globalThis, "Buffer");
    expect(installBufferPolyfill()).toBe(BrowserBuffer);
    expect(globalThis.Buffer.from("cmVzZXJ2YQ==", "base64").toString()).toBe("reserva");
  });

  it("preserves the same constructor across repeated startup and navigation", () => {
    const first = installBufferPolyfill();
    expect(installBufferPolyfill()).toBe(first);
    expect(globalThis.Buffer).toBe(original);
  });
});