import type { CloseNoticeInput } from "./predict-close-notices";
export function matchesCloseSale(row: { signature?: string; ownerPubkey?: string; positionPubkey?: string; isBuy?: boolean; eventType?: string }, d: CloseNoticeInput) {
  return row.signature === d.signature && row.ownerPubkey === d.wallet && row.positionPubkey === d.position && row.isBuy === false && (row.eventType === "order_created" || row.eventType === "order_filled");
}
export async function saveVerifiedCloseNotice(id: string, d: CloseNoticeInput) {
  const { assertReadableWallet } = await import("./trade-guard.server");
  await assertReadableWallet(id, d.wallet);
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: existing } = await db.from("predict_auto_close_notices").select("signature").eq("privy_user_id", id).eq("signature", d.signature).maybeSingle();
  if (existing) return { success: true };
  const headers: Record<string, string> = {};
  const key = process.env["JUPITER_API_KEY"]; if (key) headers["x-api-key"] = key;
  const r = await fetch(`https://api.jup.ag/prediction/v1/history?ownerPubkey=${encodeURIComponent(d.wallet)}&start=0&end=60`, { headers, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error("No se pudo verificar el aviso.");
  const body = await r.json() as { data?: Parameters<typeof matchesCloseSale>[0][] };
  if (!(body.data ?? []).some((row) => matchesCloseSale(row, d))) throw new Error("La venta todavía no aparece en el historial.");
  const { error } = await db.from("predict_auto_close_notices").upsert({ signature: d.signature, privy_user_id: id, wallet: d.wallet, position: d.position, reason: d.reason, title: d.title, cost_micro: d.costMicro, estimate_micro: d.estimateMicro }, { onConflict: "signature", ignoreDuplicates: true });
  if (error) throw new Error("No se pudo guardar el aviso.");
  return { success: true };
}
