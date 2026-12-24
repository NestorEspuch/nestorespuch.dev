import { test, expect } from "@playwright/test";

const ruta = "/cv/es/Mi%20CV%202026.pdf";

test("con cv se previsualiza y se descarga", async ({ page }) => {
  await page.goto("/");
  await page.locator("#abrir-cv").click();
  const visor = page.locator("dialog#visor-cv");
  await expect(visor).toBeVisible();
  await expect(visor.locator("object")).toHaveAttribute("data", ruta);
  await expect(visor.locator(".barra a[download]")).toHaveAttribute("download", "CV-Nestor-Espuch.pdf");
  await expect(visor.locator(".barra a[download]")).toHaveAttribute("href", ruta);
  await page.keyboard.press("Escape");
  await expect(visor).toBeHidden();
  await expect(page.locator("#abrir-cv")).toBeFocused();

  await page.locator("#abrir-paleta").click();
  await page.keyboard.type("ver cv");
  await page.keyboard.press("Enter");
  await expect(visor).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#abrir-paleta")).toBeFocused();
});

test("la paleta ofrece Ver CV (abre el visor) y Descargar CV", async ({ page }) => {
  await page.goto("/");
  await page.locator("#abrir-paleta").click();
  await page.keyboard.type("ver cv");
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog#paleta")).toBeHidden();
  await expect(page.locator("dialog#visor-cv")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.locator("#abrir-paleta").click();
  await page.keyboard.type("descargar");
  const [descarga] = await Promise.all([page.waitForEvent("download"), page.keyboard.press("Enter")]);
  expect(descarga.suggestedFilename()).toBe("CV-Nestor-Espuch.pdf");
  await expect(page.locator("dialog#paleta")).toBeHidden();
});

test("en móvil táctil el CV abre en pestaña nueva y hay descarga", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  await page.goto("/");
  const enlace = page.locator("#abrir-cv");
  await expect(enlace).toHaveAttribute("href", ruta);
  await expect(enlace).toHaveAttribute("target", "_blank");
  const [nueva] = await Promise.all([
    context.waitForEvent("page"),
    context.waitForEvent("request", (r) => r.url().endsWith(ruta)),
    enlace.tap(),
  ]);
  expect(nueva).not.toBe(page);
  await expect(page.locator("dialog#visor-cv")).toBeHidden();
  await page.locator("#abrir-paleta").tap();
  const descargar = page.locator("dialog#paleta [role=option]", { hasText: "Descargar CV" });
  await expect(descargar).toBeVisible();
  await expect(descargar).toHaveAttribute("data-accion", "descarga");
  await expect(descargar).toHaveAttribute("data-href", ruta);
  const [d] = await Promise.all([page.waitForEvent("download"), descargar.tap()]);
  expect(d.suggestedFilename()).toBe("CV-Nestor-Espuch.pdf");
  await context.close();
});

test("el visor del CV bloquea el scroll de la página y lo libera al cerrar", async ({ page }) => {
  await page.goto("/");
  const overflow = () => page.evaluate(() => getComputedStyle(document.documentElement).overflow);
  expect(await overflow()).not.toBe("hidden");
  await page.locator("#abrir-cv").click();
  await expect(page.locator("dialog#visor-cv")).toBeVisible();
  expect(await overflow()).toBe("hidden");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog#visor-cv")).toBeHidden();
  expect(await overflow()).not.toBe("hidden");
});

test("con CV solo en español, la versión inglesa no ofrece CV", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#abrir-cv")).toHaveCount(1);
  await page.goto("/en/");
  await expect(page.locator("#abrir-cv")).toHaveCount(0);
  await expect(page.locator("#visor-cv")).toHaveCount(0);
});
