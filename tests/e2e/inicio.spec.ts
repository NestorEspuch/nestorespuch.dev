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
  await expect(h1).toHaveText("Néstor Espuch");
  const cola = await h1.locator("[data-fin]").evaluate((el) => getComputedStyle(el, "::after").content);
  expect(cola).toBe('";"');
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

for (const [ancho, alto] of [[360, 740], [375, 667], [393, 852], [412, 915], [820, 1180]] as const) {
  test(`en pantallas estrechas el nombre ocupa el ancho útil y el bloque queda abajo (${ancho}px)`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => {
      const r = document.querySelectorAll("h1.nombre span")[1].getBoundingClientRect();
      const margen = parseFloat(getComputedStyle(document.querySelector(".reticula")!).paddingLeft);
      return {
        izq: r.left,
        der: r.right,
        margen,
        hero: document.getElementById("inicio")!.getBoundingClientRect().height,
        pie: document.querySelector("#inicio .pie")!.getBoundingClientRect().bottom,
        relleno: parseFloat(getComputedStyle(document.getElementById("inicio")!).paddingBottom),
        ancho: document.documentElement.scrollWidth,
      };
    });
    expect(m.ancho).toBe(ancho);
    expect(m.der).toBeLessThanOrEqual(ancho - m.margen);
    expect(m.der).toBeGreaterThanOrEqual(ancho - m.margen - 8);
    expect(m.izq).toBeGreaterThanOrEqual(m.margen - 8);
    expect(m.hero).toBeGreaterThanOrEqual(alto - 1);
    expect(Math.abs(m.pie + m.relleno - m.hero)).toBeLessThan(2);
  });
}

test("en móvil Angular + Spring Boot es algo mayor que antes", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/");
  expect(await page.locator("#inicio .stack").evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(24);
});

test("en escritorio el inicio sigue ocupando toda la pantalla", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  expect(await page.locator("#inicio").evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(900);
});

for (const ancho of [1024, 1440]) {
  test(`en escritorio Angular + Spring Boot va en la columna izquierda, alineado con el nombre (${ancho}px)`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await page.goto("/");
    const margen = await page.locator("#inicio .reticula").evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
    const stack = (await page.locator("#inicio .stack").boundingBox())!;
    const desliza = (await page.locator("#inicio .desliza").boundingBox())!;
    expect(Math.abs(stack.x - margen)).toBeLessThan(1);
    expect(desliza.x).toBeGreaterThan(stack.x);
    expect(desliza.x + desliza.width).toBeLessThanOrEqual(stack.x + stack.width + 1);
    expect(Math.abs(desliza.y + desliza.height - (stack.y + stack.height))).toBeLessThan(8);
  });
}

test("en móvil (Desliza) baja a la fila de +3 años y no se repite junto al stack", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/");
  await expect(page.locator("#inicio .desliza")).toBeHidden();
  const abajo = (await page.locator("#inicio .desliza-abajo").boundingBox())!;
  const anios = (await page.locator("#inicio .ultima").boundingBox())!;
  const stack = (await page.locator("#inicio .stack").boundingBox())!;
  expect(abajo.y).toBeGreaterThan(stack.y + stack.height);
  expect(Math.abs(abajo.y + abajo.height - (anios.y + anios.height))).toBeLessThan(8);
});
