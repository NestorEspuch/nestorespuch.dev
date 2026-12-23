import { test, expect } from "@playwright/test";

test("la última fila de cada lista no dibuja borde inferior", async ({ page }) => {
  await page.goto("/");
  const listas = page.locator("ul.filas");
  expect(await listas.count()).toBeGreaterThanOrEqual(5);
  const bordes = await listas.evaluateAll((uls) =>
    uls.map((ul) => {
      const ultima = ul.querySelector(":scope > li:last-child");
      if (!ultima) return { lista: ul.closest("section")?.id ?? "", ancho: 0 };
      const ancho = [ultima, ...ultima.querySelectorAll("*")]
        .map((el) => getComputedStyle(el))
        .filter((e) => e.borderBottomStyle !== "none")
        .reduce((m, e) => Math.max(m, parseFloat(e.borderBottomWidth)), 0);
      return { lista: ul.closest("section")?.id ?? "", ancho };
    }),
  );
  for (const b of bordes) expect(b, b.lista).toEqual({ lista: b.lista, ancho: 0 });
});
