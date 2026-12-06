/** Display preferences only: these values never authorize wallet access or signing. */
export function showBeginnerGuides(embedded: boolean, linked: readonly { type: string }[]): boolean {
  return embedded && linked.some((account) => account.type === "google_oauth" || account.type === "email");
}

/** Only external-wallet holders see key disconnection; Google beginners never get an Autopilot off switch. */
export function autopilotDisconnectAllowed(externalWallet: boolean | undefined, hasPermission: boolean): boolean {
  return externalWallet === true && hasPermission;
}

export function autopilotReminderDue(logins: number, authorized: boolean): boolean {
  return !authorized && Number.isSafeInteger(logins) && logins > 0 && logins % 10 === 0;
}

export function exactAutopilotPermission(signers: readonly { signer_id?: string; override_policy_ids?: string[] }[], signerId: string, policyId: string): boolean {
  return signers.some((signer) => signer.signer_id === signerId && signer.override_policy_ids?.length === 1 && signer.override_policy_ids[0] === policyId);
}