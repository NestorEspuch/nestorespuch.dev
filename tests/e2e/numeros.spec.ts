import { test, expect, type Page } from "@playwright/test";

const numeros = (page: Page) => page.evaluate(() => window.__framesNumeros ?? 0);
const arena = (page: Page) => page.evaluate(() => window.__framesArena ?? 0);

test("al llegar a un capítulo su número se pinta y late; arriba del todo no se pinta", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForFunction(() => window.__framesFondo >= 1);
  await page.waitForTimeout(300);
  const arriba = await numeros(page);
  await page.waitForTimeout(400);
  expect(await numeros(page)).toBe(arriba);
  await page.evaluate(() => {
    const s = document.getElementById("experiencia")!;
    window.scrollTo(0, s.offsetTop - innerHeight * 0.45);
  });
  const dentro = await numeros(page);
  await expect.poll(() => numeros(page)).toBeGreaterThan(dentro + 3);
});

test("al bajar, el nombre se redibuja deshaciéndose", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect.poll(() => page.locator("h1").evaluate((el) => getComputedStyle(el).color)).toBe("rgba(0, 0, 0, 0)");
  const antes = await arena(page);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => arena(page)).toBeGreaterThan(antes);
});

test.describe("reduced-motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("los números no se pintan", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() => window.__framesFondo >= 1);
    await page.evaluate(() => window.scrollTo(0, document.getElementById("experiencia")!.offsetTop - innerHeight * 0.45));
    await page.waitForTimeout(500);
    expect(await numeros(page)).toBe(0);
  });
});
