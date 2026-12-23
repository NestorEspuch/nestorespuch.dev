import { test, expect, type Page } from "@playwright/test";

const transparente = "rgba(0, 0, 0, 0)";
const colorH1 = (page: Page) => page.locator("h1").evaluate((el) => getComputedStyle(el).color);
const frames = (page: Page) => page.evaluate(() => window.__framesArena ?? 0);

async function barrer(page: Page) {
  const caja = (await page.locator("h1").boundingBox())!;
  const y = caja.y + caja.height * 0.3;
  for (let i = 0; i <= 12; i++) await page.mouse.move(caja.x + (caja.width * i) / 12, y + (i % 2) * 20);
}

test("el nombre accesible del h1 sigue siendo el nombre", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Néstor Espuch;", exact: true })).toHaveCount(1);
});

test("con ratón el nombre se dibuja en WebGL y reacciona al puntero", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  await expect(page.locator("#arena")).toBeVisible();
  const antes = await frames(page);
  await barrer(page);
  await expect.poll(() => frames(page)).toBeGreaterThan(antes + 3);
});

test("con el puntero quieto deja de redibujar", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  await barrer(page);
  await page.waitForTimeout(1600);
  const quieto = await frames(page);
  await page.waitForTimeout(500);
  expect(await frames(page)).toBe(quieto);
});

test.describe("reduced-motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("sin efecto: h1 visible y sin fotogramas de arena", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() => window.__framesFondo >= 1);
    await barrer(page);
    await page.waitForTimeout(300);
    expect(await colorH1(page)).not.toBe(transparente);
    expect(await frames(page)).toBe(0);
  });
});

test.describe("táctil", () => {
  test.use({ hasTouch: true });
  test("sin efecto: h1 visible y sin fotogramas de arena", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() => window.__framesFondo >= 1);
    await barrer(page);
    await page.waitForTimeout(300);
    expect(await colorH1(page)).not.toBe(transparente);
    expect(await frames(page)).toBe(0);
  });
});

test("sin WebGL el h1 se ve en el DOM", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/");
  await barrer(page);
  await page.waitForTimeout(300);
  expect(await colorH1(page)).not.toBe(transparente);
  expect(await frames(page)).toBe(0);
});

test("sobre el nombre el cursor es el normal, no el de texto", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).cursor)).toBe("default");
});
