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

const grano = (page: Page) => page.evaluate(() => window.__framesGrano ?? 0);

test("la textura de las letras late sola y se para al salir del inicio", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  const antes = await grano(page);
  await expect.poll(() => grano(page)).toBeGreaterThan(antes + 5);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(400);
  const fuera = await grano(page);
  await page.waitForTimeout(500);
  expect(await grano(page)).toBe(fuera);
});

test("con el puntero quieto deja de redibujar", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  await barrer(page);
  let previo = -1;
  await expect
    .poll(
      async () => {
        const n = await frames(page);
        const parado = n === previo;
        previo = n;
        return parado;
      },
      { intervals: [400], timeout: 4000 },
    )
    .toBe(true);
  const quieto = await frames(page);
  await page.waitForTimeout(500);
  expect(await frames(page)).toBe(quieto);
});

test("un arrastre en línea recta abre el surco y, al parar, se cierra y deja de dibujar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  const caja = (await page.locator("h1").boundingBox())!;
  const y = caja.y + caja.height * 0.25;
  const antes = await frames(page);
  await page.mouse.move(caja.x + 20, y);
  await page.mouse.move(caja.x + caja.width * 0.8, y, { steps: 30 });
  await expect.poll(() => frames(page)).toBeGreaterThan(antes + 10);
  await page.waitForTimeout(1500);
  const quieto = await frames(page);
  await page.waitForTimeout(400);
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
    expect(await grano(page)).toBe(0);
  });
});

test("sin mover el ratón, cada pocos segundos una pasada automática cruza el nombre", async ({ page }) => {
  test.slow();
  await page.clock.install();
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 500));
  const antes = await frames(page);
  await page.clock.runFor(6000);
  const tras = await frames(page);
  expect(tras).toBeGreaterThan(antes + 10);
  await page.clock.runFor(2000);
  const quieto = await frames(page);
  await page.clock.runFor(1000);
  expect(await frames(page)).toBe(quieto);
  await page.clock.runFor(15000);
  expect(await frames(page)).toBeGreaterThan(quieto + 10);
});

test("no hay pasada automática si el usuario acaba de mover el cursor sobre el nombre", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  await barrer(page);
  await page.clock.runFor(2500);
  const quieto = await frames(page);
  await page.clock.runFor(4000);
  expect(await frames(page)).toBe(quieto);
});

test.describe("reduced-motion sin pasadas", () => {
  test.use({ reducedMotion: "reduce" });
  test("con reduced-motion no hay pasadas automáticas", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await page.clock.runFor(20000);
    expect(await colorH1(page)).not.toBe(transparente);
    expect(await frames(page)).toBe(0);
  });
});

test.describe("táctil", () => {
  test.use({ hasTouch: true, viewport: { width: 393, height: 852 } });
  test("en táctil el nombre se anima solo con pasadas automáticas", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await expect.poll(() => colorH1(page)).toBe(transparente);
    await expect(page.locator("#arena")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Néstor Espuch;", exact: true })).toHaveCount(1);
    const antes = await frames(page);
    await page.clock.runFor(6000);
    expect(await frames(page)).toBeGreaterThan(antes + 10);
  });
  test("en táctil sin WebGL el h1 se ve en el DOM", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    });
    await page.clock.install();
    await page.goto("/");
    await page.clock.runFor(6000);
    expect(await colorH1(page)).not.toBe(transparente);
    expect(await frames(page)).toBe(0);
  });
});

test("el lienzo del nombre sigue alineado con el h1 en móvil", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  const h1 = (await page.locator("h1").boundingBox())!;
  const lienzo = (await page.locator("#arena").boundingBox())!;
  expect(Math.abs(lienzo.x - h1.x)).toBeLessThan(1);
  expect(Math.abs(lienzo.width - h1.width)).toBeLessThan(1);
  expect(lienzo.y).toBeLessThan(h1.y);
  expect(lienzo.y + lienzo.height).toBeGreaterThan(h1.y + h1.height);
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

test.describe("colores forzados", () => {
  test.use({ forcedColors: "active" });
  test("sin efecto: h1 visible y el lienzo oculto", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() => window.__framesFondo >= 1);
    await barrer(page);
    await page.waitForTimeout(300);
    await expect(page.locator("#arena")).toBeHidden();
    expect(await frames(page)).toBe(0);
  });
});

test("al imprimir el nombre se ve en el DOM y no el lienzo", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => colorH1(page)).toBe(transparente);
  await page.emulateMedia({ media: "print" });
  expect(await colorH1(page)).not.toBe(transparente);
  await expect(page.locator("#arena")).toBeHidden();
});

test("sobre el nombre el cursor es el normal, no el de texto", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).cursor)).toBe("default");
});
