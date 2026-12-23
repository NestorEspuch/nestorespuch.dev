import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { hayCV } from "../../src/lib/cv";

describe("hayCV", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "cv-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("es true si existe cv.pdf", () => {
    writeFileSync(join(dir, "cv.pdf"), "x");
    expect(hayCV(dir)).toBe(true);
  });
  it("es false si no hay nada", () => {
    expect(hayCV(dir)).toBe(false);
  });
  it("es false si solo hay CV.pdf (mayúsculas)", () => {
    writeFileSync(join(dir, "CV.pdf"), "x");
    expect(hayCV(dir)).toBe(false);
  });
  it("es false si el directorio no existe", () => {
    expect(hayCV(join(dir, "no-existe"))).toBe(false);
  });
});
