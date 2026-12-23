import { describe, expect, it } from "vitest";
import { Rastro, apertura, curvaCierre, VIDA, colorDesdeCSS } from "../../src/lib/surco";

describe("apertura", () => {
  it("está abierta del todo al pasar el palo", () => {
    expect(apertura(0)).toBe(1);
  });
  it("se cierra de forma continua y sin volver a abrirse", () => {
    let previa = 1;
    for (let t = 0; t <= VIDA + 0.1; t += 0.01) {
      const a = apertura(t);
      expect(a).toBeLessThanOrEqual(previa);
      expect(a).toBeGreaterThanOrEqual(0);
      previa = a;
    }
  });
  it("tarda entre 0,8 y 1,2 s en cerrarse", () => {
    expect(VIDA).toBeGreaterThanOrEqual(0.8);
    expect(VIDA).toBeLessThanOrEqual(1.2);
    expect(apertura(VIDA * 0.5)).toBeGreaterThan(0);
    expect(apertura(VIDA)).toBe(0);
  });
  it("cierra más rápido al principio que al final", () => {
    const inicio = apertura(VIDA * 0.3) - apertura(VIDA * 0.4);
    const final = apertura(VIDA * 0.8) - apertura(VIDA * 0.9);
    expect(inicio).toBeGreaterThan(final);
  });
});

describe("Rastro", () => {
  const leer = (r: Rastro, ahora: number) => {
    const d = new Float32Array(r.capacidad * 4);
    const max = r.volcar(d, ahora, 1, 100);
    return { d, max };
  };

  it("vuelca los puntos del más viejo al más nuevo con la y invertida", () => {
    const r = new Rastro(4);
    r.añadir(1, 10, 0, false);
    r.añadir(2, 20, 0.1, true);
    const { d, max } = leer(r, 0.1);
    expect([d[0], d[1], d[4], d[5]]).toEqual([1, 90, 2, 80]);
    expect(d[3]).toBe(0);
    expect(d[7]).toBe(1);
    expect(max).toBe(1);
    expect(d[2]).toBeLessThanOrEqual(1);
    expect(d[8 + 2]).toBe(0);
  });

  it("aplica la escala a las coordenadas", () => {
    const r = new Rastro(2);
    r.añadir(10, 10, 0, false);
    const d = new Float32Array(8);
    r.volcar(d, 0, 2, 100);
    expect([d[0], d[1]]).toEqual([20, 80]);
  });

  it("sobrescribe el punto más viejo cuando se llena", () => {
    const r = new Rastro(3);
    for (let i = 0; i < 5; i++) r.añadir(i, 0, i * 0.01, i > 0);
    const { d } = leer(r, 0.05);
    expect([d[0], d[4], d[8]]).toEqual([2, 3, 4]);
    expect(d[3]).toBe(0);
  });

  it("sin puntos nuevos se apaga del todo", () => {
    const r = new Rastro(4);
    r.añadir(5, 5, 0, false);
    r.añadir(9, 5, 0.02, true);
    expect(leer(r, 0.5).max).toBeGreaterThan(0);
    expect(leer(r, 0.02 + VIDA).max).toBe(0);
    const p = { x: 0, y: 0 };
    expect(r.ultimo(p)).toBe(true);
    expect(p).toEqual({ x: 9, y: 5 });
  });

  it("ultimo reutiliza el objeto que recibe", () => {
    const r = new Rastro(4);
    const p = { x: 0, y: 0 };
    r.añadir(1, 2, 0, false);
    r.ultimo(p);
    r.añadir(3, 4, 0.1, true);
    r.ultimo(p);
    expect(p).toEqual({ x: 3, y: 4 });
  });

  it("vaciar borra el rastro", () => {
    const r = new Rastro(4);
    r.añadir(5, 5, 0, false);
    r.vaciar();
    expect(leer(r, 0).max).toBe(0);
    const p = { x: 7, y: 7 };
    expect(r.ultimo(p)).toBe(false);
    expect(p).toEqual({ x: 7, y: 7 });
  });
});

describe("colorDesdeCSS", () => {
  it("lee hexadecimales largos y cortos", () => {
    expect(colorDesdeCSS("#efe9f3")).toEqual([0xef / 255, 0xe9 / 255, 0xf3 / 255]);
    expect(colorDesdeCSS(" #fff ")).toEqual([1, 1, 1]);
  });
  it("lee rgb()", () => {
    expect(colorDesdeCSS("rgb(239, 233, 243)")).toEqual([239 / 255, 233 / 255, 243 / 255]);
  });
  it("devuelve null si no lo entiende", () => {
    expect(colorDesdeCSS("")).toBeNull();
    expect(colorDesdeCSS("transparent")).toBeNull();
  });
});

describe("curvaCierre", () => {
  it("se mantiene abierta durante el retraso y se cierra en el tiempo indicado", () => {
    const c = curvaCierre(0.05, 1.25);
    expect(c(0)).toBe(1);
    expect(c(0.05)).toBe(1);
    expect(c(0.6)).toBeGreaterThan(0);
    expect(c(0.6)).toBeLessThan(1);
    expect(c(1.3)).toBe(0);
  });
  it("apertura es la curva del surco", () => {
    const c = curvaCierre(0.12, 0.95);
    for (const t of [0, 0.1, 0.3, 0.7, 1, 1.2]) expect(c(t)).toBe(apertura(t));
  });
  it("Rastro usa la curva que recibe", () => {
    const r = new Rastro(2, () => 0.25);
    r.añadir(1, 1, 0, false);
    const d = new Float32Array(8);
    expect(r.volcar(d, 99, 1, 10)).toBe(0.25);
    expect(d[2]).toBe(0.25);
  });
});
