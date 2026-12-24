import { expect, it } from "vitest";
import { trozosNombre } from "../../src/lib/repo";

it("trozosNombre corta después de cada punto", () => {
  expect(trozosNombre("nestorespuch.dev")).toEqual(["nestorespuch.", "dev"]);
  expect(trozosNombre("webdavsync.koplugin")).toEqual(["webdavsync.", "koplugin"]);
  expect(trozosNombre("MangList")).toEqual(["MangList"]);
  expect(trozosNombre("a.b.c")).toEqual(["a.", "b.", "c"]);
});
