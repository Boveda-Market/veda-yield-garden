/**
 * Bóveda Market is operated by people inside the app. Outside callers (AI agents, scripts,
 * integrations) only read public market data: nothing here prepares, signs or sends an operation.
 */
export const AGENT_READ_ONLY = {
  error: "read_only",
  message: "This API is read-only. Deposits and every other operation are made by a person inside the Bóveda Market app.",
} as const;

/** Answers without reading the request: no session, body, wallet or provider is consulted. */
export function agentReadOnly(): Response {
  return Response.json(AGENT_READ_ONLY, { status: 410, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
