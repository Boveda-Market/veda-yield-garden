import { useContext, useEffect, useRef } from "react";
import { QueryClientContext } from "@tanstack/react-query";
import { useHostedSession } from "@/lib/session-host";
import { balanceRefresh } from "@/lib/balance-refresh";

/**
 * For success notices that are not the shared ActionSuccess receipt: read balances while the notice is visible
 * and cover with «Actualizando tus balances…» when it is dismissed. Reads only; never signs or sends.
 */
export function useReceiptRefresh(active: boolean, key?: unknown) {
  const client = useContext(QueryClientContext);
  const session = useHostedSession();
  const wallet = session?.authenticated ? session.walletAddress : null;
  const shown = useRef(false);
  useEffect(() => {
    if (!active || !client || !wallet) return;
    shown.current = true;
    balanceRefresh(client).refresh(wallet);
    return () => {
      shown.current = false;
      // A remount (StrictMode) or a status change is not a dismissal.
      queueMicrotask(() => { if (!shown.current) balanceRefresh(client).refresh(wallet, true); });
    };
  }, [active, client, wallet, key]);
}
