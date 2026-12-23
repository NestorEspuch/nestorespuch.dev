import { test, expect } from "@playwright/test";
import { proyectos } from "../../src/data/proyectos";

test("spinefy enlaza a la app y a la landing", async ({ page }) => {
  await page.goto("/");
  const s = page.locator("#spinefy");
  await expect(s.locator('a[href="https://spinefy.app"]')).not.toHaveCount(0);
  await expect(s.locator('a[href="https://web.spinefy.app"]')).not.toHaveCount(0);
  await expect(s.locator(".capa")).toHaveCount(4);
  await expect(s.locator("img")).toHaveCount(0);
  await expect(s).toContainText("puede que pronto tenga suscripciones");
});

test("ia son filas concretas sin tarjetas", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#ia .fila-ia")).toHaveCount(5);
  await expect(page.locator("#ia")).toContainText("Claude Code");
});

test("más proyectos muestra 3 y baraja", async ({ page }) => {
  await page.goto("/");
  const items = page.locator("#proyectos .repo");
  await expect(items).toHaveCount(3);
  const nombres = proyectos.map((p) => p.nombre);
  const leer = async () => (await page.locator("#proyectos .repo .nombre-repo").allTextContents()).map((t) => t.trim());
  for (const n of await leer()) expect(nombres).toContain(n);
  await page.getByRole("button", { name: "Enséñame otros" }).click();
  await expect(items).toHaveCount(3);
  for (const n of await leer()) expect(nombres).toContain(n);
  await expect(page.getByRole("link", { name: /Todo en GitHub/ })).toHaveAttribute("href", /github\.com\/NestorEspuch$/);
});

test("cómo soy menciona el púrpura", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#como-soy")).toContainText("púrpura");
  await expect(page.locator("#como-soy")).toContainText("Sukuna y Gojo");
});

test("contacto agrupa email y enlaces", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('#contacto a[href="mailto:nestorespuch@gmail.com"]')).toBeVisible();
  await expect(page.locator('#contacto a[href*="linkedin.com"]')).toBeVisible();
  await expect(page.locator('#contacto a[href="https://github.com/NestorEspuch"]')).toBeVisible();
});

test("el pie tiene copyright del año de compilación", async ({ page }) => {
  await page.goto("/");
  const año = new Date().getFullYear();
  await expect(page.locator("footer")).toContainText(`© ${año} Néstor Espuch · nestorespuch.dev`);
});

test("no aparece la frase de web estática", async ({ page }) => {
  await page.goto("/");
  expect(((await page.locator("body").textContent()) ?? "").toLowerCase()).not.toContain("sin backend");
});
