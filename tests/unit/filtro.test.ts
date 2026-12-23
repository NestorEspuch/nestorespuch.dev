import { expect, it } from "vitest";
import { filtrarDestinos, normalizar } from "../../src/lib/filtro";

const destinos = [{ nombre: "Experiencia" }, { nombre: "Cómo soy" }, { nombre: "GitHub" }];

it("normalizar quita acentos y mayúsculas", () => {
  expect(normalizar("Cómo")).toBe("como");
});
it("filtrarDestinos", () => {
  expect(filtrarDestinos(destinos, "EXPERIENCIA")).toEqual([destinos[0]]);
  expect(filtrarDestinos(destinos, "como")).toEqual([destinos[1]]);
  expect(filtrarDestinos(destinos, "")).toEqual(destinos);
});
