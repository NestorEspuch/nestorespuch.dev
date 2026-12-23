import { test, expect } from "@playwright/test";
import { experiencia } from "../../src/data/experiencia";
import { mesesTrabajados, textoAnios, textoMeses } from "../../src/lib/experiencia";

const meses = mesesTrabajados(
  experiencia.flatMap((p) => p.periodos),
  new Date(),
);

test("el inicio muestra nombre, stack y años", async ({ page }) => {
  await page.goto("/");
  const h1 = page.locator("h1");
  await expect(h1).toContainText("Néstor");
  await expect(h1).toContainText("Espuch;");
  await expect(page.getByText("Angular + Spring Boot").first()).toBeVisible();
  await expect(page.locator("#anios")).toHaveText(textoAnios(meses));
});

test("el tooltip de años aparece con hover y con foco", async ({ page }) => {
  await page.goto("/");
  const tip = page.getByRole("tooltip");
  await expect(tip).toBeHidden();
  await page.locator("#anios").hover();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText(textoMeses(meses));
  await page.mouse.move(0, 0);
  await expect(tip).toBeHidden();
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    if (await page.locator("#anios").evaluate((el) => el === document.activeElement)) break;
  }
  await expect(page.locator("#anios")).toBeFocused();
  await expect(tip).toBeVisible();
});

test.describe("táctil", () => {
  test.use({ hasTouch: true });
  test("en táctil un toque alterna el tooltip", async ({ page }) => {
    await page.goto("/");
    const tip = page.getByRole("tooltip");
    await page.locator("#anios").tap();
    await expect(tip).toBeVisible();
    await page.locator("#anios").tap();
    await expect(tip).toBeHidden();
  });
});

test("cabecera con Escríbeme visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('header a[href^="mailto:"]')).toBeVisible();
});

for (const [ancho, min, max] of [[1440, 46, 50], [390, 34, 38]] as const) {
  test(`la cabecera muestra solo el logo, más grande (${ancho}px)`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await page.goto("/");
    const marca = page.locator("header.top a.marca");
    await expect(marca).toHaveAttribute("aria-label", "Néstor Espuch, inicio");
    await expect(page.getByRole("link", { name: "Néstor Espuch, inicio" })).toHaveAttribute("href", "#inicio");
    expect(((await marca.textContent()) ?? "").trim()).toBe("");
    const alto = await marca.locator("svg").evaluate((el) => el.getBoundingClientRect().height);
    expect(alto).toBeGreaterThanOrEqual(min);
    expect(alto).toBeLessThanOrEqual(max);
  });
}
