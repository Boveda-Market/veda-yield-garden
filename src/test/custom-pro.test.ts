// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { Keypair, type Connection } from "@solana/web3.js";
import { CUSTOM_PRO_POLICY_ID, CUSTOM_PRO_PROGRAMS, proImpactAllowed, proInRange, proPermission, proRange, proRanges, proWeightMultiplier, proWeightShape, proSlotsMatch, proShapeSwap, proSwapArrays } from "@/lib/custom-pro";
import { AUTOPILOT_POLICY_ID, AUTOPILOT_PROGRAMS, AUTOPILOT_SIGNER_ID } from "@/lib/autopilot";
import { DLMM_PRO_PROGRAM } from "@/lib/custom-positions";
import { proGrantPlan, readProPositions } from "@/lib/custom-pro.server";
import { simulateProRebalance } from "@/lib/custom-pro-rebalance.server";
import { readAutopilotPermission, readProPermission } from "@/lib/autopilot.server";
const OWNER = "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91";
afterEach(() => vi.unstubAllGlobals());
describe("Pro privado", () => {
  it("recorta las cuentas del intercambio solo a las que la cotización cruza, sin cambiar su orden", () => {
    const arrays = ["a", "b", "c", "d"];
    expect(proSwapArrays(arrays, 1, 1)).toEqual(["a", "b"]);
    expect(proSwapArrays(arrays, 1, 0)).toEqual(["a"]);
    expect(proSwapArrays(arrays, 0, 0)).toEqual(["a"]);
    expect(proSwapArrays(arrays, 3, 1)).toBeNull();
    expect(proSwapArrays(arrays, 4, 0)).toBeNull();
    expect(proSwapArrays(arrays, -1, 0)).toBeNull();
  });
  it("mueve los cinco rangos de WAR con un único desplazamiento sin cambiar anchos ni escalones", () => {
    const original = [-69120, -68864, -68608, -68352, -68096].map((lower, i) => ({ tickLowerId: lower, tickUpperId: i < 3 ? -67072 : -67328 }));
    const moved = proRanges(-66304, 256, original);
    expect(moved).toEqual(original.map(s => ({ tickLowerId: s.tickLowerId + 1792, tickUpperId: s.tickUpperId + 1792 })));
    expect(proRanges(0, 128, Array.from({ length: 9 }, () => ({ tickLowerId: -128, tickUpperId: 128 })))).toBeNull();
    expect(proRanges(0, 128, [])).toBeNull();
    expect(proRanges(0, 128, [{ tickLowerId: 1, tickUpperId: 128 }])).toBeNull();
    expect(proRanges(443630, 128, [{ tickLowerId: -128, tickUpperId: 128 }])).toBeNull();
  });
  it("expresa la distribución como unidad por peso: exacta si hay unidad común y, si no, redondeada una vez a la escala de 255", () => {
    expect(proWeightShape([6283841325n, 6283841325n, 6283841325n, 6283841325n])).toEqual({ unit: 6283841325n, weights: [1, 1, 1, 1] });
    expect(proWeightShape([1000n, 2000n])).toEqual({ unit: 1000n, weights: [1, 2] });
    expect(proWeightShape([0n, 10n, 30n])).toEqual({ unit: 10n, weights: [0, 1, 3] });
    expect(proWeightShape([1000n, 1n])).toEqual({ unit: 3n, weights: [255, 1] });
    expect(proWeightShape([])).toBeNull();
    expect(proWeightShape([0n])).toBeNull();
    expect(proWeightShape([5n, -1n])).toBeNull();
  });
  it("reparte el capital con un multiplicador común, sin consumir saldo previo y limitado por cada moneda", () => {
    const amounts = [{ amountX: 20n, amountY: 10n }, { amountX: 40n, amountY: 20n }];
    expect(proWeightMultiplier(1000n, amounts, 120n, 30n)).toBe(980n);
    expect(proWeightMultiplier(1000n, amounts, 60n, 60n)).toBe(980n);
    expect(proWeightMultiplier(1000n, amounts, 120n, 60n)).toBe(1960n);
    expect(proWeightMultiplier(1n, amounts, 1n, 1n)).toBeNull();
    expect(proWeightMultiplier(10n, [{ amountX: 0n, amountY: 5n }], 0n, 10n)).toBe(19n);
    expect(proWeightMultiplier(0n, amounts, 120n, 60n)).toBeNull();
  });
  it("equilibra el capital para la proporción de los rangos, sin apartar grandes sobrantes", () => {
    const shape = [{ amountX: 80n, amountY: 20n }];
    expect(proShapeSwap(50n, 50n, shape, 1n, 1n)).toEqual({ swapForY: false, amountIn: 30n });
    expect(proShapeSwap(80n, 20n, shape, 1n, 1n)).toEqual({ swapForY: true, amountIn: 0n });
    expect(proShapeSwap(90n, 10n, shape, 1n, 1n)).toEqual({ swapForY: true, amountIn: 10n });
    expect(proShapeSwap(20n, 80n, [{ amountX: 20n, amountY: 80n }], 1n, 1n)?.amountIn).toBe(0n);
    expect(proShapeSwap(0n, 100n, [{ amountX: 1n, amountY: 0n }], 1n, 1n)).toEqual({ swapForY: false, amountIn: 100n });
    expect(proShapeSwap(1n, 1n, [], 1n, 1n)).toBeNull();
  });
  it("verifica todos los rangos, incluidos el último y los vacíos, al cosechar y salir", () => {
    const slots = [1n, 2n, 0n].map((unlockedLiquidity, i) => ({ tickLowerId: i * 128, tickUpperId: i * 128 + 256, unlockedLiquidity, permanentLockedLiquidity: 0n, vestingLiquidity: 0n }));
    expect(proSlotsMatch(slots, slots, "harvest")).toBe(true);
    expect(proSlotsMatch(slots, slots.map((s, i) => i === 1 ? { ...s, unlockedLiquidity: 1n } : s), "harvest")).toBe(false);
    expect(proSlotsMatch(slots, slots.slice(0, 2), "harvest")).toBe(false);
    const emptied = slots.map(s => ({ ...s, unlockedLiquidity: 0n }));
    expect(proSlotsMatch(slots, emptied, "exit")).toBe(true);
    expect(proSlotsMatch(slots, emptied.map((s, i) => i === 2 ? { ...s, unlockedLiquidity: 1n } : s), "exit")).toBe(false);
  });
  it("conserva el ancho y centra sobre ticks válidos, también con precios negativos", () => {
    expect(proRange(-42982, 128, -44544, -42496)).toEqual({ tickLowerId: -44032, tickUpperId: -41984 });
    expect(proRange(100, 0, 0, 128)).toBeNull();
    expect(proRange(100, 128, 1, 128)).toBeNull();
  });
  it("usa rango superior exclusivo e ignora slots sin liquidez", () => {
    const slot = { tickLowerId: 0, tickUpperId: 128, unlockedLiquidity: 1n, permanentLockedLiquidity: 0n, vestingLiquidity: 0n };
    expect(proInRange(0, [slot])).toBe(true);
    expect(proInRange(127, [slot])).toBe(true);
    expect(proInRange(128, [slot])).toBe(false);
    expect(proInRange(10, [{ ...slot, unlockedLiquidity: 0n }])).toBe(false);
  });
  it("no supera 1.5% de impacto con comparación entera", () => {
    expect(proImpactAllowed(10000n, 10070n, 150)).toBe(true);
    expect(proImpactAllowed(10000n, 10075n, 150)).toBe(false);
    expect(proImpactAllowed(10000n, 9930n, 150)).toBe(true);
    expect(proImpactAllowed(10000n, 9900n, 150)).toBe(false);
    expect(proImpactAllowed(0n, 1n, 150)).toBe(false);
    expect(proImpactAllowed(100n, 100n, 151)).toBe(false);
  });
  it("no amplía los programas ni la política comunes", () => {
    expect(CUSTOM_PRO_PROGRAMS).toContain(DLMM_PRO_PROGRAM);
    expect(AUTOPILOT_PROGRAMS).not.toContain(DLMM_PRO_PROGRAM);
    expect(CUSTOM_PRO_POLICY_ID).not.toBe(AUTOPILOT_POLICY_ID);
    expect(CUSTOM_PRO_PROGRAMS).not.toContain("11111111111111111111111111111111");
  });
  it("acepta únicamente la política Pro exacta para la billetera designada", () => {
    const signers = [{ signer_id: AUTOPILOT_SIGNER_ID, override_policy_ids: [CUSTOM_PRO_POLICY_ID] }];
    expect(proPermission(OWNER, signers, AUTOPILOT_SIGNER_ID)).toBe(true);
    expect(proPermission(Keypair.generate().publicKey.toBase58(), signers, AUTOPILOT_SIGNER_ID)).toBe(false);
    expect(proPermission(OWNER, [{ ...signers[0], override_policy_ids: [AUTOPILOT_POLICY_ID] }], AUTOPILOT_SIGNER_ID)).toBe(false);
    expect(proPermission(OWNER, [{ ...signers[0], override_policy_ids: [CUSTOM_PRO_POLICY_ID, "other"] }], AUTOPILOT_SIGNER_ID)).toBe(false);
    expect(proPermission(OWNER, signers, "other")).toBe(false);
  });
  it("otra cuenta nunca lee ni prepara y una prueba en rango nunca devuelve bytes firmables", async () => {
    const stranger = Keypair.generate().publicKey;
    const connection = new Proxy({}, { get: () => vi.fn(() => { throw Error("No debe leer la red"); }) }) as Connection;
    expect(await readProPositions(connection, stranger)).toEqual([]);
    expect((await simulateProRebalance(connection, { wallet: stranger.toBase58(), position: OWNER, pool: OWNER })).success).toBe(false);
    const result = await simulateProRebalance(connection, { wallet: OWNER, position: OWNER, pool: OWNER }, { testInRange: true, prepare: true });
    expect(result.success).toBe(false);
    expect(result.prepared).toBeUndefined();
  });
  it("actualiza solo el firmante propio y nunca borra permisos ajenos", async () => {
    const response = (signers: unknown[]) => new Response(JSON.stringify({ address: OWNER, additional_signers: signers }));
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => response([{ signer_id: AUTOPILOT_SIGNER_ID, override_policy_ids: [AUTOPILOT_POLICY_ID] }])));
    expect(await proGrantPlan("id", OWNER, "test")).toEqual({ replace: true, granted: false });
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => response([{ signer_id: AUTOPILOT_SIGNER_ID, override_policy_ids: [CUSTOM_PRO_POLICY_ID] }])));
    expect(await proGrantPlan("id", OWNER, "test")).toEqual({ replace: false, granted: true });
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => response([{ signer_id: AUTOPILOT_SIGNER_ID }, { signer_id: "other" }])));
    await expect(proGrantPlan("id", OWNER, "test")).rejects.toThrow("otros permisos");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("error", { status: 503 })));
    await expect(proGrantPlan("id", OWNER, "test")).rejects.toThrow();
  });
  it("verifica dirección real de Privy y no confunde la política clásica con autorización Pro", async () => {
    const response = (address: string, policy: string) => new Response(JSON.stringify({ address, additional_signers: [{ signer_id: AUTOPILOT_SIGNER_ID, override_policy_ids: [policy] }] }));
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => response(OWNER, CUSTOM_PRO_POLICY_ID)));
    expect(await readProPermission("id", OWNER, "test")).toBe(true);
    expect((await readAutopilotPermission("id", "test")).granted).toBe(true);
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => response(OWNER, AUTOPILOT_POLICY_ID)));
    expect(await readProPermission("id", OWNER, "test")).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => response(Keypair.generate().publicKey.toBase58(), CUSTOM_PRO_POLICY_ID)));
    expect(await readProPermission("id", OWNER, "test")).toBe(false);
    expect((await readAutopilotPermission("id", "test")).granted).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("error", { status: 503 })));
    expect(await readProPermission("id", OWNER, "test")).toBe(false);
  });
});
