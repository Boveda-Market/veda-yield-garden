import { describe, expect, it } from "vitest";
import { ORIGIN_HOME_TTL, parseOriginHome, resolveOriginHome } from "./origin-home";
const saved = (path = "/alcancia-digital", at = 1000) => JSON.stringify({ path, at });
describe("portada de origen", () => {
  it("recuerda la portada inicial", () => expect(resolveOriginHome(null, "/alcancia-digital", true, 1000)).toEqual({ path: "/alcancia-digital", at: 1000 }));
  it.each(["/bitcoin-coinbase", "/wallet", "/blog", "/guias", "/acceso", "/", "/en/digital-piggy-bank"])("conserva origen al explorar %s", path => expect(resolveOriginHome(saved(), path, false, 2000)).toEqual({ path: "/alcancia-digital", at: 1000 }));
  it("una entrada directa a otra portada sustituye el origen", () => expect(resolveOriginHome(saved(), "/doble-o-nada", true, 2000)).toEqual({ path: "/doble-o-nada", at: 2000 }));
  it("recargar no renueva las 24 horas", () => expect(resolveOriginHome(saved(), "/alcancia-digital", false, 2000)?.at).toBe(1000));
  it("caduca exactamente a las 24 horas", () => {
    expect(parseOriginHome(saved(), 1000 + ORIGIN_HOME_TTL - 1)?.path).toBe("/alcancia-digital");
    expect(parseOriginHome(saved(), 1000 + ORIGIN_HOME_TTL)).toBeNull();
  });
  it("sin portada no inventa un origen", () => expect(resolveOriginHome(null, "/wallet", true, 2000)).toBeNull());
  it("admite las portadas inglesas y barra final", () => expect(resolveOriginHome(null, "/en/digital-piggy-bank/", true, 2000)?.path).toBe("/en/digital-piggy-bank"));
  it.each([saved("https://evil.test"), saved("//evil.test"), saved("/wallet"), saved("/alcancia-digital?ref=private"), saved("/alcancia-digital", 3000), "{}", "bad"])("rechaza datos inválidos %s", raw => expect(parseOriginHome(raw, 2000)).toBeNull());
});
