import { render, screen, cleanup, fireEvent, act } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { armExternalReturnGuard, installBackClose } from "@/lib/back-close";
import { COINBASE_RETURN_KEY, consumeCoinbaseReturn } from "@/lib/coinbase-navigation";

afterEach(cleanup);
const wait = (ms = 80) => act(() => new Promise((r) => setTimeout(r, ms)));

function Card() {
  const [open, setOpen] = useState(false);
  return <><button onClick={() => setOpen(true)}>abrir</button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>Tarjeta</DialogTitle><DialogDescription>x</DialogDescription></DialogContent></Dialog></>;
}

describe("phone back button with an open card", () => {
  it("closes the card and keeps the same page", async () => {
    installBackClose();
    let routerSawPop = 0;
    window.addEventListener("popstate", () => { routerSawPop++; });
    const start = window.history.length;
    render(<Card />);
    fireEvent.click(screen.getByText("abrir"));
    await wait();
    expect(screen.queryByText("Tarjeta")).toBeTruthy();
    expect(window.history.length).toBe(start + 1);
    window.history.back();
    await wait(200);
    expect(screen.queryByText("Tarjeta")).toBeNull();
    expect(routerSawPop).toBe(0);
  });

  it("closing with the X removes the extra back step", async () => {
    render(<Card />);
    fireEvent.click(screen.getByText("abrir"));
    await wait();
    const marked = (window.history.state as Record<string, unknown> | null)?.["__bovedaSheet"];
    expect(marked).toBeDefined();
    fireEvent.click(screen.getByText("Cerrar").closest("button")!);
    await wait(200);
    expect((window.history.state as Record<string, unknown> | null)?.["__bovedaSheet"]).toBeUndefined();
  });

  it("absorbs Back after returning from Coinbase so it does not leave the app", async () => {
    installBackClose();
    let routerSawPop = 0;
    window.addEventListener("popstate", () => { routerSawPop++; });
    armExternalReturnGuard("https://pay.coinbase.com/buy/select-asset");
    expect((window.history.state as Record<string, unknown> | null)?.["__bovedaExternalGuard"]).toBe(true);
    window.history.back();
    await wait(120);
    expect(routerSawPop).toBe(0);
    expect((window.history.state as Record<string, unknown> | null)?.["__bovedaExternalGuard"]).toBe(true);
  });

  it("detects a recent Coinbase same-tab handoff even when referrer is stripped", () => {
    sessionStorage.setItem(COINBASE_RETURN_KEY, String(Date.now()));
    expect(consumeCoinbaseReturn("")).toBe(true);
    expect(consumeCoinbaseReturn("")).toBe(false);
  });

  it("lets Back and Forward reach in-app routes before guarding the Coinbase landing", async () => {
    installBackClose();
    window.history.replaceState({ routerData: "keep" }, "", "/wallet");
    armExternalReturnGuard("https://pay.coinbase.com/buy");
    expect(window.history.state["routerData"]).toBe("keep");
    window.history.pushState({}, "", "/vaults");
    window.history.pushState({}, "", "/portfolio");
    const seen: string[] = [];
    const router = () => { seen.push(window.location.pathname); };
    window.addEventListener("popstate", router);
    try {
      window.history.back();
      await wait(120);
      expect(seen).toEqual(["/vaults"]);
      expect(window.location.pathname).toBe("/vaults");
      window.history.forward();
      await wait(120);
      expect(seen).toEqual(["/vaults", "/portfolio"]);
      window.history.back();
      await wait(120);
      window.history.back();
      await wait(120);
      expect(seen).toEqual(["/vaults", "/portfolio", "/vaults", "/wallet"]);
      window.history.back();
      await wait(120);
      expect(seen).toHaveLength(4);
      expect(window.location.pathname).toBe("/wallet");
      expect(window.history.state["__bovedaExternalGuard"]).toBe(true);
    } finally {
      window.removeEventListener("popstate", router);
    }
  });

  it("does not swallow a different history entry with the same landing URL", async () => {
    window.history.replaceState({}, "", "/wallet");
    armExternalReturnGuard("https://coinbase.com");
    window.history.pushState({}, "", "/wallet");
    window.history.pushState({}, "", "/portfolio");
    let seen = 0;
    const router = () => { seen++; };
    window.addEventListener("popstate", router);
    try {
      window.history.back();
      await wait(120);
      expect(seen).toBe(1);
      expect(window.location.pathname).toBe("/wallet");
      expect(window.history.state["__bovedaExternalGuard"]).toBeUndefined();
    } finally {
      window.removeEventListener("popstate", router);
    }
  });
});
