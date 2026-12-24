import { describe, expect, it } from "vitest";
import { mesesTrabajados, rangoAnios, textoAnios, textoMeses } from "../../src/lib/experiencia";

describe("experiencia", () => {
  it("mesesTrabajados con los periodos reales a 2026-12 da 40", () => {
    const periodos = [
      { inicio: "2023-03", fin: "2023-05" },
      { inicio: "2023-06", fin: "2023-09" },
      { inicio: "2023-09", fin: "2024-10" },
      { inicio: "2025-05", fin: "2025-12" },
      { inicio: "2025-12", fin: null },
    ];
    expect(mesesTrabajados(periodos, new Date(2026, 11, 23))).toBe(40);
  });
  it("mesesTrabajados cuenta inicio y fin inclusive", () => {
    expect(mesesTrabajados([{ inicio: "2024-01", fin: "2024-01" }], new Date(2026, 11, 1))).toBe(1);
  });
  it("textos", () => {
    expect(textoAnios(40)).toBe("+3 años");
    expect(textoAnios(12)).toBe("+1 año");
    expect(textoAnios(11)).toBe("menos de 1 año");
    expect(textoAnios(0)).toBe("menos de 1 año");
    expect(textoMeses(40)).toBe("40 meses de experiencia");
  });
  it("rangoAnios junta los años del primer inicio al último fin", () => {
    expect(rangoAnios([{ inicio: "2023-09", fin: "2024-10" }], "hoy")).toBe("2023 – 2024");
    expect(rangoAnios([{ inicio: "2025-05", fin: "2025-12" }], "hoy")).toBe("2025");
    expect(rangoAnios([{ inicio: "2025-12", fin: null }], "hoy")).toBe("2025 – hoy");
    expect(rangoAnios([{ inicio: "2023-03", fin: "2023-05" }, { inicio: "2023-06", fin: "2023-09" }], "present")).toBe("2023");
  });
});
