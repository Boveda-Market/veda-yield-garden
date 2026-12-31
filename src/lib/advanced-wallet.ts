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

export type SetupAccount = { type: string; address: string | undefined; embedded: boolean; imported: boolean };
export type AdvancedSetup = { needsKey: boolean; needsEmail: boolean };

/** Owner-designated external wallets exempt from linking an email before using or depositing in Bóveda Market. */
export const EMAIL_EXEMPT_WALLETS: readonly string[] = ["8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91"];

export function isEmailExemptWallet(wallet: string | null | undefined): boolean {
  return !!wallet && EMAIL_EXEMPT_WALLETS.includes(wallet);
}

/**
 * Activation state of an account that came in with its own wallet; null for Google/email accounts.
 * Read from verified Privy accounts only. Key first, then email, so the email always opens this same wallet.
 */
export function advancedSetup(wallet: string | null, accounts: readonly SetupAccount[]): AdvancedSetup | null {
  if (!wallet) return null;
  const same = accounts.filter((a) => a.type === "wallet" && a.address === wallet);
  if (!same.some((a) => !a.embedded || a.imported)) return null;
  return {
    needsKey: !same.some((a) => a.embedded),
    needsEmail: !isEmailExemptWallet(wallet) && !accounts.some((a) => a.type === "email" || a.type === "google_oauth"),
  };
}

export function advancedSetupPending(setup: AdvancedSetup | null | undefined): boolean {
  return !!setup && (setup.needsKey || setup.needsEmail);
}

export type AdvancedJourneyStep = "key" | "email" | "vault";

/** Next stop of Sofía's journey for an own-wallet account: key, then email, then the first vault. */
export function advancedJourneyStep(setup: AdvancedSetup): AdvancedJourneyStep {
  return setup.needsKey ? "key" : setup.needsEmail ? "email" : "vault";
}

/** Own-wallet accounts keep Sofía's journey (and no tracking offers) until their first vault exists. */
export function advancedJourneyActive(setup: AdvancedSetup | null | undefined, vaultCount: number): boolean {
  return !!setup && vaultCount === 0;
}
