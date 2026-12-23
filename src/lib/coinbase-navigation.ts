/** Leave and return in one browsing context; never create a second Bóveda tab. */
export function navigateToCoinbase(url: string) {
  window.location.assign(url);
}