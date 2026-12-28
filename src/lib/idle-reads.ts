/**
 * Wallet reads cost provider requests, so nothing repeats them while a person only looks.
 * Reads happen on entry, on returning to the screen, after an operation and on manual refresh;
 * a timer runs only while money is actually expected.
 */

/** Doble o Nada: repeat the balance read only until it is known, or while an open ticket is short of dollars (a top-up is expected). */
export function playBalancePolls(s: { balanceKnown: boolean; ticketOpen: boolean; short: boolean }): boolean {
  return !s.balanceKnown || (s.ticketOpen && s.short);
}

/** First guided play: the quick check runs only after coming back from a purchase; before that the balance is read once. */
export function firstPlayFundsPollMs(returned: boolean): number | false {
  return returned ? 5_000 : false;
}

/** The reserve quote follows the same rule, at its slower pace. */
export function firstPlayReservePollMs(returned: boolean): number | false {
  return returned ? 20_000 : false;
}
