import { test, expect } from "@playwright/test";
import { proyectos } from "../../src/data/proyectos";

test("spinefy enlaza a la app y a la landing", async ({ page }) => {
  await page.goto("/");
  const s = page.locator("#spinefy");
  await expect(s.locator('a[href="https://spinefy.app"]')).not.toHaveCount(0);
  await expect(s.locator('a[href="https://web.spinefy.app"]')).not.toHaveCount(0);
  await expect(s.locator(".capa")).toHaveCount(5);
  await expect(s.locator("img")).toHaveCount(0);
  await expect(s).toContainText("estoy integrando la pasarela de pagos");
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

test("la lista de proyectos incluye el repo de esta web", () => {
  expect(proyectos.find((p) => p.nombre === "nestorespuch.dev")?.url).toBe("https://github.com/NestorEspuch/nestorespuch.dev");
});

test("Enséñame otros es un botón con el mismo estilo que Todo en GitHub", async ({ page }) => {
  await page.goto("/");
  const boton = page.getByRole("button", { name: "Enséñame otros" });
  const enlace = page.getByRole("link", { name: /Todo en GitHub/ });
  await expect(boton).toBeVisible();
  const props = ["font-size", "font-weight", "font-family", "line-height", "color", "text-decoration-line", "text-decoration-color",
    "text-decoration-thickness", "text-underline-offset", "border-top-width", "padding-top", "padding-left", "background-color"];
  const leer = (el: Element, ps: string[]) => { const c = getComputedStyle(el); return ps.map((p) => c.getPropertyValue(p)); };
  expect(await boton.evaluate(leer, props)).toEqual(await enlace.evaluate(leer, props));
  const altoB = (await boton.boundingBox())!.height;
  const altoE = (await enlace.boundingBox())!.height;
  expect(Math.abs(altoB - altoE)).toBeLessThanOrEqual(1);
  await boton.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(boton).toBeFocused();
  expect(await boton.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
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
