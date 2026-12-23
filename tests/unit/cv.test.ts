import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buscarCV, hayCV } from "../../src/lib/cv";

describe("buscarCV", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "cv-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const poner = (idioma: string, ...nombres: string[]) => {
    const carpeta = join(dir, "cv", idioma);
    mkdirSync(carpeta, { recursive: true });
    for (const n of nombres) writeFileSync(join(carpeta, n), "x");
  };

  it("es null si no existe la carpeta del idioma", () => {
    expect(buscarCV(dir, "es")).toBeNull();
    expect(hayCV(dir, "es")).toBe(false);
  });
  it("es null si la carpeta del idioma está vacía o solo tiene .gitkeep", () => {
    poner("es", ".gitkeep");
    expect(buscarCV(dir, "es")).toBeNull();
    expect(hayCV(dir, "es")).toBe(false);
  });
  it("es null si el directorio público no existe", () => {
    expect(buscarCV(join(dir, "no-existe"), "es")).toBeNull();
  });
  it("devuelve la ruta del idioma con el nombre codificado", () => {
    poner("es", "Mi CV — Néstor 2026.pdf");
    expect(buscarCV(dir, "es")).toBe(`/cv/es/${encodeURIComponent("Mi CV — Néstor 2026.pdf")}`);
    expect(hayCV(dir, "es")).toBe(true);
  });
  it("con pdf en español y la carpeta en inglés vacía, el inglés es null", () => {
    poner("es", "cv.pdf");
    poner("en", ".gitkeep");
    expect(buscarCV(dir, "es")).toBe("/cv/es/cv.pdf");
    expect(buscarCV(dir, "en")).toBeNull();
  });
  it("no cae al otro idioma ni a la raíz de cv", () => {
    poner("en", "english.pdf");
    writeFileSync(join(dir, "cv", "suelto.pdf"), "x");
    expect(buscarCV(dir, "es")).toBeNull();
    expect(buscarCV(dir, "en")).toBe("/cv/en/english.pdf");
  });
  it("con varios pdf coge el primero en orden alfabético", () => {
    poner("es", "zeta.pdf", "beta.pdf", "alfa.pdf");
    expect(buscarCV(dir, "es")).toBe("/cv/es/alfa.pdf");
  });
  it("las mayúsculas no alteran el orden", () => {
    poner("es", "beta.pdf", "Zeta.pdf", "Alfa.pdf");
    expect(buscarCV(dir, "es")).toBe("/cv/es/Alfa.pdf");
    rmSync(join(dir, "cv"), { recursive: true });
    poner("es", "Zeta.pdf", "beta.pdf");
    expect(buscarCV(dir, "es")).toBe("/cv/es/beta.pdf");
  });
  it("ignora los archivos que no son pdf", () => {
    poner("es", "aaa.txt", "notas.docx", "foto.png", "cv.pdf.bak", "nestor.pdf");
    expect(buscarCV(dir, "es")).toBe("/cv/es/nestor.pdf");
  });
  it("acepta la extensión .PDF en mayúsculas", () => {
    poner("es", "CV.PDF");
    expect(buscarCV(dir, "es")).toBe("/cv/es/CV.PDF");
  });
  it("ignora una carpeta que se llame como un pdf", () => {
    mkdirSync(join(dir, "cv", "es", "a.pdf"), { recursive: true });
    poner("es", "b.pdf");
    expect(buscarCV(dir, "es")).toBe("/cv/es/b.pdf");
  });
});
