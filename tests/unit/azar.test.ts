import { expect, it } from "vitest";
import { elegirAlAzar } from "../../src/lib/azar";

const fijo = () => {
  let i = 0;
  const v = [0.1, 0.7, 0.4, 0.9, 0.2];
  return () => v[i++ % v.length];
};

it("elige n distintos y deterministas", () => {
  const a = elegirAlAzar([1, 2, 3, 4, 5], 3, fijo());
  const b = elegirAlAzar([1, 2, 3, 4, 5], 3, fijo());
  expect(a).toHaveLength(3);
  expect(new Set(a).size).toBe(3);
  expect(a).toEqual(b);
});
it("n mayor que la lista devuelve toda", () => {
  expect([...elegirAlAzar([1, 2], 5)].sort((a, b) => a - b)).toEqual([1, 2]);
});
