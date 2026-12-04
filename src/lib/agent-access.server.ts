import { agentBearer, agentDepositInput, createAgentLimiter } from "@/lib/agent-access";
import { verifiedPrivyId } from "@/lib/account-profile.server";
import { assertTradingWallet } from "@/lib/trade-guard.server";

const acquire = createAgentLimiter();
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });

async function boundedBody(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) throw new Error("invalid");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("invalid");
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      length += next.value.length;
      if (length > 4096) { await reader.cancel(); throw new Error("invalid"); }
      chunks.push(next.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** No key input, signer invocation or broadcasting. The authenticated owner signs independently. */
export async function composeAgentDeposit(request: Request): Promise<Response> {
  const token = agentBearer.safeParse(request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1]);
  if (!token.success) return reply({ error: "authentication_required" }, 401);
  let subject: string;
  try { subject = await verifiedPrivyId(token.data); }
  catch { return reply({ error: "invalid_session" }, 401); }
  const release = acquire(subject);
  if (!release) return reply({ error: "rate_limited", retryAfterSeconds: 60 }, 429);
  try {
    let data;
    try { data = agentDepositInput.parse(await boundedBody(request)); }
    catch { return reply({ error: "invalid_input" }, 400); }
    try { await assertTradingWallet(subject, data.wallet); }
    catch { return reply({ error: "wallet_not_authorized" }, 403); }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) return reply({ error: "temporarily_unavailable" }, 503);
    const { simulateDeposit } = await import("@/lib/deposit-simulation.server");
    const result = await simulateDeposit(key, data, { preparePilot: true });
    if (!result.success || !result.prepared) return reply({ error: "deposit_not_ready", stage: result.stage }, 422);
    return reply({
      version: 1,
      action: "deposit",
      wallet: data.wallet,
      vaultId: data.vaultId,
      amountUsd: result.gross,
      serviceUsd: result.fee,
      depositUsd: result.net,
      transaction: result.prepared.transaction,
      lastValidBlockHeight: result.prepared.lastValidBlockHeight,
      position: result.prepared.position,
      walletSignatureRequired: true,
      sent: false,
      slippage: "automatic",
    });
  } catch { return reply({ error: "temporarily_unavailable" }, 503); }
  finally { release(); }
}