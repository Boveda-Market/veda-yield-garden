import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BlogAudio, speechChunks } from "@/components/blog-audio";

class FakeUtterance {
  text: string;
  lang = "";
  rate = 1;
  onend: (() => void) | null = null;
  onboundary: ((event: { charIndex: number }) => void) | null = null;
  constructor(text: string) { this.text = text; }
}
const speak = vi.fn();
const cancel = vi.fn();
beforeEach(() => {
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  vi.stubGlobal("speechSynthesis", { speak, cancel, getVoices: () => [] });
  vi.clearAllMocks();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("article narration", () => {
  it("preserves every word across short utterances", () => {
    const text = "Bitcoin y ahorro. ".repeat(60).trim();
    expect(speechChunks(text).join(" ")).toBe(text);
    expect(speechChunks(text).every((chunk) => chunk.length <= 220)).toBe(true);
    expect(speechChunks(" ")).toEqual([]);
  });
  it("starts only on request, pauses, resumes and cancels on leaving", () => {
    const view = render(<BlogAudio en={false} getText={() => "Título. Bitcoin puede perder valor."} />);
    expect(speak).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Escuchar artículo" }));
    const first = speak.mock.calls[0]?.[0] as FakeUtterance;
    expect(first.lang).toBe("es-ES");
    expect(first.text).toContain("Bitcoin puede perder valor.");
    act(() => first.onboundary?.({ charIndex: 8 }));
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    expect(cancel).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Seguir escuchando" }));
    expect(speak.mock.calls[1]?.[0].text).toBe(first.text.slice(8));
    view.unmount();
    expect(cancel).toHaveBeenCalledTimes(4);
  });
  it("reads English, applies speed and continues through the whole article", () => {
    render(<BlogAudio en getText={() => "Bitcoin can lose value. ".repeat(30)} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "1.5" } });
    fireEvent.click(screen.getByRole("button", { name: "Listen to article" }));
    const first = speak.mock.calls[0]?.[0] as FakeUtterance;
    expect(first.lang).toBe("en-US");
    expect(first.rate).toBe(1.5);
    act(() => first.onend?.());
    expect(speak).toHaveBeenCalledTimes(2);
  });
});