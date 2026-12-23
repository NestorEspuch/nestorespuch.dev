import { describe, expect, it } from "vitest";
import { en } from "../../src/i18n/en";
import { es } from "../../src/i18n/es";
import { otroIdioma, rutaInicio } from "../../src/i18n";
import { textoAnios, textoMeses } from "../../src/lib/experiencia";
import { experiencia } from "../../src/data/experiencia";
import { proyectos } from "../../src/data/proyectos";

const forma = (v: unknown): unknown => {
  if (Array.isArray(v)) return v.length && typeof v[0] === "object" ? v.map(forma) : `lista:${v.length}`;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, forma(x)]));
  return typeof v;
};

const textos = (v: unknown): string[] =>
  Array.isArray(v) ? v.flatMap(textos) : v && typeof v === "object" ? Object.values(v).flatMap(textos) : typeof v === "string" ? [v] : [];

describe("i18n", () => {
  it("inglés y español tienen las mismas claves y listas", () => {
    expect(forma(en)).toEqual(forma(es));
  });
  it("ningún texto está vacío", () => {
    expect([...textos(es), ...textos(en)].filter((s) => !s.trim())).toEqual([]);
  });
  it("cada puesto y cada proyecto tiene texto en los dos idiomas", () => {
    for (const tx of [es, en]) {
      for (const p of experiencia) expect(tx.experiencia.puestos[p.id]).toBeDefined();
      for (const p of proyectos) expect(tx.proyectos.descripciones[p.nombre as keyof typeof tx.proyectos.descripciones]).toBeTruthy();
    }
  });
  it("rutas y cambio de idioma", () => {
    expect(rutaInicio("es")).toBe("/");
    expect(rutaInicio("en")).toBe("/en/");
    expect(otroIdioma("es")).toBe("en");
    expect(otroIdioma("en")).toBe("es");
  });
  it("años y meses en inglés", () => {
    expect(textoAnios(40, "en")).toBe("+3 years");
    expect(textoAnios(12, "en")).toBe("+1 year");
    expect(textoAnios(5, "en")).toBe("less than 1 year");
    expect(textoMeses(1, "en")).toBe("1 month of experience");
    expect(textoMeses(40, "en")).toBe("40 months of experience");
  });
});
