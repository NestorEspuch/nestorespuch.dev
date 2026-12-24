import { describe, expect, it } from "vitest";
import { colorDesdeCSS } from "../../src/lib/color";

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
