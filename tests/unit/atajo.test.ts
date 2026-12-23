import { expect, it } from "vitest";
import { etiquetaAtajo } from "../../src/lib/atajo";

it("etiquetaAtajo", () => {
  expect(etiquetaAtajo("MacIntel", false)).toBe("⌘K");
  expect(etiquetaAtajo("Win32", false)).toBe("Ctrl K");
  expect(etiquetaAtajo("Linux x86_64", false)).toBe("Ctrl K");
  expect(etiquetaAtajo("iPhone", true)).toBe("Ir a…");
  expect(etiquetaAtajo("MacIntel", true)).toBe("Ir a…");
});
