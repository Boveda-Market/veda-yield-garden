import { describe, expect, it } from "vitest";
import { closeNoticeInput, closeNoticeTitle } from "./predict-close-notices";
import { matchesCloseSale } from "./predict-close-notices.server";
const d = { wallet: "Cd8XAab9MWwphZAA1FoYBBNFrMmrvcErGPbdkrUvQVPX", position: "MqrASQq1XaSUr5bDgadHq2EAn4SGv638ffbgZY5fir9", signature: "3g11wBNBV3JMvMHoPB6Gxie6vchkuXCsFvPddAeszZcvUxyocsLq2RuPzXmhgxHqGUZCEVGSvFuxQ994VBvYmVtQ", reason: "trail" as const, title: "Bitcoin Up or Down", costMicro: "5000000", estimateMicro: "6200000" };
const row = { signature: d.signature, positionPubkey: d.position, ownerPubkey: d.wallet, isBuy: false, eventType: "order_created" };
describe("Avisos privados de cierre automático", () => {
 it("distinguishes protected profit from loss limit without inferring from price", () => {
  expect(closeNoticeTitle("trail")).toBe("Ganancia protegida: cierre automático");
  expect(closeNoticeTitle("stop")).toBe("Límite de pérdida: cierre automático");
 });
 it("requires the caller's exact sale, position and wallet", () => {
  expect(matchesCloseSale(row, d)).toBe(true);
  expect(matchesCloseSale({ ...row, ownerPubkey: "other" }, d)).toBe(false);
  expect(matchesCloseSale({ ...row, positionPubkey: "other" }, d)).toBe(false);
  expect(matchesCloseSale({ ...row, signature: "other" }, d)).toBe(false);
  expect(matchesCloseSale({ ...row, isBuy: true }, d)).toBe(false);
  expect(matchesCloseSale({ ...row, eventType: "order_failed" }, d)).toBe(false);
 });
 it("rejects invalid reasons and negative or malformed amounts", () => {
  expect(closeNoticeInput.safeParse(d).success).toBe(true);
  expect(closeNoticeInput.safeParse({ ...d, reason: "won" }).success).toBe(false);
  expect(closeNoticeInput.safeParse({ ...d, estimateMicro: "-1" }).success).toBe(false);
 });
});
