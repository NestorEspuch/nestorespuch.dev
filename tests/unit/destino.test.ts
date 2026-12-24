import { expect, it } from "vitest";
import { esAccion } from "../../src/lib/destino";

it("esAccion solo acepta las acciones de la paleta", () => {
  for (const a of ["seccion", "enlace", "externo", "visor", "descarga"]) expect(esAccion(a)).toBe(true);
  expect(esAccion(undefined)).toBe(false);
  expect(esAccion("otra")).toBe(false);
});
