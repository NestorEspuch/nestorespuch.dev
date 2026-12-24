import { describe, expect, it } from "vitest";
import { estadoNumero, viento } from "../../src/lib/deshacer";

describe("viento", () => {
  it("el nombre está entero arriba del todo y deshecho al bajar el 55 % de la pantalla", () => {
    expect(viento(0, 1000)).toBe(0);
    expect(viento(275, 1000)).toBeCloseTo(0.5, 6);
    expect(viento(550, 1000)).toBe(1);
    expect(viento(5000, 1000)).toBe(1);
  });
  it("con el rebote de iOS por encima del inicio sigue entero", () => {
    expect(viento(-80, 1000)).toBe(0);
  });
});

describe("estadoNumero", () => {
  const vh = 1000;
  const alto = 100;
  const corta = 400;
  const larga = 2000;

  it("con la sección todavía abajo, no existe", () => {
    expect(estadoNumero(950, vh, alto, corta).v).toBe(1);
  });
  it("mientras sube desde abajo se forma cayendo desde arriba", () => {
    const e = estadoNumero(700, vh, alto, corta);
    expect(e.v).toBeGreaterThan(0);
    expect(e.v).toBeLessThan(1);
    expect(e.dir).toBe(1);
  });
  it("cerca del centro está entero", () => {
    expect(estadoNumero(420, vh, alto, corta).v).toBe(0);
  });
  it("por encima del centro se deshace hacia abajo", () => {
    const e = estadoNumero(-100, vh, alto, corta);
    expect(e.v).toBeGreaterThan(0);
    expect(e.dir).toBe(-1);
  });
  it("ya desaparecido antes de llegar arriba", () => {
    expect(estadoNumero(-500, vh, alto, corta).v).toBe(1);
  });
  it("va pegado a la sección hasta media pantalla y luego sube a la mitad de velocidad", () => {
    expect(estadoNumero(700, vh, alto, corta).y - estadoNumero(600, vh, alto, corta).y).toBeCloseTo(100, 6);
    expect(estadoNumero(300, vh, alto, corta).y - estadoNumero(200, vh, alto, corta).y).toBeCloseTo(50, 6);
  });
  it("en una sección corta su alto no cambia nada", () => {
    expect(estadoNumero(-100, vh, alto, 0)).toEqual(estadoNumero(-100, vh, alto, corta));
  });
  it("en una sección larga sigue entero y quieto mientras la sección llena la pantalla", () => {
    expect(estadoNumero(-1000, vh, alto, larga).v).toBe(0);
    expect(estadoNumero(-200, vh, alto, larga).y).toBeCloseTo(estadoNumero(-900, vh, alto, larga).y, 6);
  });
  it("en una sección larga se deshace cuando sube el final de la sección", () => {
    const e = estadoNumero(-1550, vh, alto, larga);
    expect(e.v).toBeGreaterThan(0);
    expect(e.v).toBeLessThan(1);
    expect(e.dir).toBe(-1);
    expect(estadoNumero(-1800, vh, alto, larga).v).toBe(1);
  });
});
