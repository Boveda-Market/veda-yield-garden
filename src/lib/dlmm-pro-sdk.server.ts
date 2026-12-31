/** Pure-JS official Pro SDK, loaded only for the owner's private position checks. */
export async function loadDlmmProSdk() {
  return import("@meteora-ag/dlmm-pro-sdk");
}
