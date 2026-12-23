import { test, expect } from "@playwright/test";

test("esta web explica por qué Astro, antes de contacto", async ({ page }) => {
  await page.goto("/");
  const s = page.locator("#esta-web");
  await expect(s.getByRole("heading", { level: 2, name: "Esta web", exact: true })).toHaveCount(1);
  await expect(s).toContainText("Por qué está hecha con Astro y no con Angular.");
  await expect(s.locator(".fila-web")).toHaveCount(5);
  for (const t of ["Decisión", "Astro", "Rendimiento", "Calidad", "Código"]) await expect(s.locator(".que", { hasText: t })).toHaveCount(1);
  const codigo = s.getByRole("link", { name: "Ver el código en GitHub" });
  await expect(codigo).toHaveAttribute("href", "https://github.com/NestorEspuch/nestorespuch.dev");
  await expect(codigo).toHaveAttribute("target", "_blank");
  await expect(codigo).toHaveAttribute("rel", /noopener/);
  const ids = await page.locator("main > section").evaluateAll((els) => els.map((e) => e.id));
  expect(ids.at(-1)).toBe("contacto");
  expect(ids.at(-2)).toBe("esta-web");
  await expect(s.locator("img")).toHaveCount(0);
});

test("la paleta lleva a Esta web", async ({ page }) => {
  await page.goto("/");
  await page.locator("#abrir-paleta").click();
  await page.keyboard.type("esta web");
  await expect(page.locator("dialog#paleta [role=option]:visible").first()).toHaveText(/Esta web/);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#esta-web$/);
});
