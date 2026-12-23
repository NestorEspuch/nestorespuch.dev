import { test, expect, type Browser } from "@playwright/test";

async function abrirCon(browser: Browser, plataforma: string, extra: { hasTouch?: boolean } = {}) {
  const context = await browser.newContext(extra);
  await context.addInitScript((p) => {
    Object.defineProperty(navigator, "platform", { get: () => p });
  }, plataforma);
  const page = await context.newPage();
  await page.goto("/");
  return { context, page };
}

test("Meta+K abre la paleta en Mac y Control+K en Windows", async ({ browser }) => {
  const mac = await abrirCon(browser, "MacIntel");
  await expect(mac.page.locator("#abrir-paleta")).toHaveText("⌘K");
  await mac.page.keyboard.press("Meta+k");
  await expect(mac.page.locator("dialog#paleta")).toBeVisible();
  await mac.context.close();

  const win = await abrirCon(browser, "Win32");
  await expect(win.page.locator("#abrir-paleta")).toHaveText("Ctrl K");
  await win.page.keyboard.press("Control+k");
  await expect(win.page.locator("dialog#paleta")).toBeVisible();
  await win.context.close();
});

test("en táctil el botón dice Ir a… y abre con un toque", async ({ browser }) => {
  const { context, page } = await abrirCon(browser, "Linux armv8l", { hasTouch: true });
  const boton = page.locator("#abrir-paleta");
  await expect(boton).toHaveText("Ir a…");
  await boton.tap();
  await expect(page.locator("dialog#paleta")).toBeVisible();
  await context.close();
});

test("filtra sin acentos y navega con flechas y Enter", async ({ page }) => {
  await page.goto("/");
  await page.locator("#abrir-paleta").click();
  await page.keyboard.type("como");
  const opciones = page.locator("dialog#paleta [role=option]:visible");
  await expect(opciones.first()).toHaveText(/Cómo soy/);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#como-soy$/);
  await expect(page.locator("dialog#paleta")).toBeHidden();

  await page.locator("#abrir-paleta").click();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("dialog#paleta [role=option][aria-selected=true]")).toHaveText(/Quién soy/);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#quien-soy$/);
});

test("Escape cierra y devuelve el foco al botón; Tab no sale del diálogo", async ({ page }) => {
  await page.goto("/");
  const boton = page.locator("#abrir-paleta");
  await boton.click();
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("dialog#paleta"))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog#paleta")).toBeHidden();
  await expect(boton).toBeFocused();
});

test("sin resultados muestra ayuda", async ({ page }) => {
  await page.goto("/");
  await page.locator("#abrir-paleta").click();
  await page.keyboard.type("zzz");
  await expect(page.locator("dialog#paleta")).toContainText("Nada con ese nombre");
});

test("los destinos solo incluyen secciones renderizadas y no hay CV sin cv.pdf", async ({ page }) => {
  await page.goto("/");
  await page.locator("#abrir-paleta").click();
  const ids = await page.locator("dialog#paleta [role=option]").evaluateAll((els) =>
    els.map((e) => e.getAttribute("data-href") ?? ""),
  );
  for (const h of ids.filter((h) => h.startsWith("#"))) {
    await expect(page.locator(h)).toHaveCount(1);
  }
  expect(ids.some((h) => h.includes("cv"))).toBe(false);
});

test("el atajo alterna: Control+K cierra la paleta abierta y se bloquea el scroll", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await expect(page.locator("dialog#paleta")).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
  await page.keyboard.press("Control+k");
  await expect(page.locator("dialog#paleta")).toBeHidden();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
});

test("tras elegir Experiencia el título queda bajo la cabecera y recibe el foco", async ({ page }) => {
  await page.goto("/");
  await page.locator("#abrir-paleta").click();
  await page.keyboard.type("experiencia");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#experiencia$/);
  await expect(page.locator("dialog#paleta")).toBeHidden();
  const h2 = page.locator("#experiencia h2");
  await expect(h2).toBeFocused();
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({
    top: document.querySelector("#experiencia h2")!.getBoundingClientRect().top,
    cab: document.querySelector("header.top")!.getBoundingClientRect().bottom,
  }));
  expect(r.top).toBeGreaterThanOrEqual(r.cab);
});

test("los enlaces y el botón de la cabecera miden al menos 24px de alto", async ({ page }) => {
  await page.goto("/");
  const alturas = await page.locator("header.top a, header.top button").evaluateAll((els) =>
    els.map((e) => e.getBoundingClientRect().height),
  );
  expect(alturas.length).toBeGreaterThan(1);
  for (const a of alturas) expect(a).toBeGreaterThanOrEqual(24);
});

test("el hover marca la opción como activa", async ({ page }) => {
  await page.goto("/");
  await page.locator("#abrir-paleta").click();
  const op = page.locator("dialog#paleta [role=option]").nth(3);
  await op.hover();
  await expect(op).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#paleta-q")).toHaveAttribute("aria-activedescendant", (await op.getAttribute("id"))!);
});

test("saltar a Inicio enfoca el título", async ({ page }) => {
  await page.goto("/#quien-soy");
  await page.locator("#abrir-paleta").click();
  await page.keyboard.type("inicio");
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toBeFocused();
});
