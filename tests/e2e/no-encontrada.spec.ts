import { test, expect } from "@playwright/test";

test("una ruta que no existe muestra el 404 con el efecto y enlaces al inicio", async ({ page }) => {
  const respuesta = await page.goto("/no-existe");
  expect(respuesta?.status()).toBe(404);
  await expect(page).toHaveTitle("Página no encontrada — Néstor Espuch");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator("h1")).toHaveText("404");
  await expect(page.locator("h1")).toHaveClass(/arena-activa/);
  await expect(page.locator("a.marca")).toHaveAttribute("href", "/");
  await expect(page.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
  await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/en/");
});

test("robots.txt permite todo y apunta al sitemap", async ({ request }) => {
  const texto = await (await request.get("/robots.txt")).text();
  expect(texto).toContain("User-agent: *");
  expect(texto).toContain("Sitemap: https://nestorespuch.dev/sitemap-index.xml");
});
