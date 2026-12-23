import { test, expect } from "@playwright/test";

for (const ancho of [390, 768, 1440]) {
  test(`sin desbordamiento horizontal a ${ancho}px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const r = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: innerWidth,
      bw: document.body.scrollWidth,
    }));
    expect(r.sw).toBeLessThanOrEqual(r.iw);
    expect(r.bw).toBeLessThanOrEqual(r.iw);
  });
}

test("el tooltip de años cabe en el viewport entre 821 y 1000px", async ({ page }) => {
  for (const ancho of [821, 900, 1000]) {
    await page.setViewportSize({ width: ancho, height: 800 });
    await page.goto("/");
    await page.locator("#anios").focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    const caja = await page.locator("#anios-tip").boundingBox();
    expect(caja, `ancho ${ancho}`).not.toBeNull();
    expect(caja!.x).toBeGreaterThanOrEqual(0);
    expect(caja!.x + caja!.width).toBeLessThanOrEqual(ancho);
  }
});

test.describe("reduced-motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("reduced-motion muestra todo", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() => window.__framesFondo >= 1);
    await expect.poll(() => page.evaluate(() => window.__framesFondo), { timeout: 1500, intervals: [100, 200, 300] }).toBe(1);
    await page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
    expect(await page.evaluate(() => window.__framesFondo)).toBe(1);
    const p = page.locator("[data-revelado]");
    await expect(p).toHaveCount(2);
    const opacidades = await p.evaluateAll((els) =>
      els.flatMap((el) => {
        const w = el.querySelectorAll(".w");
        const hijos = w.length ? [...w] : [el];
        return hijos.map((n) => getComputedStyle(n).opacity);
      }),
    );
    expect(opacidades.length).toBeGreaterThan(0);
    expect(opacidades.every((o) => o === "1")).toBe(true);
  });
});

test("sin WebGL el contenido sigue ahí", async ({ page }) => {
  const errores: string[] = [];
  page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
  page.on("pageerror", (e) => errores.push(e.message));
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  for (const id of ["quien-soy", "experiencia", "spinefy", "ia", "proyectos", "como-soy", "esta-web", "contacto"]) {
    await expect(page.locator(`#${id}`)).toBeAttached();
    await expect(page.locator(`#${id} h2`)).toBeVisible();
  }
  expect(await page.evaluate(() => window.__framesFondo)).toBe(0);
  expect(errores).toEqual([]);
});

test("un solo h1 y h2 por sección", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  const secciones = page.locator("main > section:not(.hero)");
  const n = await secciones.count();
  expect(n).toBeGreaterThanOrEqual(6);
  for (let i = 0; i < n; i++) await expect(secciones.nth(i).locator("h2")).toHaveCount(1);
  await expect(page.locator("main h2")).toHaveCount(n);
});

test("el nombre accesible del h2 es solo el título", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2, name: "Quién soy", exact: true })).toHaveCount(1);
  await expect(page.locator(".cap .num").first()).toHaveAttribute("aria-hidden", "true");
});

test("el enlace de repo muestra subrayado al enfocar", async ({ page }) => {
  await page.goto("/");
  const repo = page.locator("#proyectos .repo").first();
  await repo.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const deco = await repo.locator(".nombre-repo").evaluate((el) => getComputedStyle(el).textDecorationLine);
  expect(deco).toBe("underline");
});

test("el JSON de repos no contiene < sin escapar", async ({ page }) => {
  await page.goto("/");
  const crudo = await page.locator("#datos-repos").evaluate((el) => el.textContent ?? "");
  expect(crudo).not.toContain("<");
  expect(() => JSON.parse(crudo)).not.toThrow();
});

test("la cabecera no usa mix-blend y al hacer scroll desenfoca lo de detrás, sin fondo sólido ni borde", async ({ page }) => {
  await page.goto("/");
  const cab = page.locator("header.top");
  expect(await cab.evaluate((el) => getComputedStyle(el).mixBlendMode)).toBe("normal");
  const velo = () => cab.evaluate((el) => {
    const c = getComputedStyle(el, "::before");
    return { opacidad: c.opacity, filtro: c.backdropFilter, fondo: c.backgroundColor };
  });
  expect((await velo()).opacidad).toBe("0");
  await page.evaluate(() => scrollTo(0, 600));
  await expect(cab).toHaveClass(/difuso/);
  await expect.poll(async () => (await velo()).opacidad).toBe("1");
  const v = await velo();
  expect(v.filtro).toContain("blur(14px)");
  const alfa = Number(/rgba?\([^)]*?,\s*([\d.]+)\)$/.exec(v.fondo)?.[1] ?? 1);
  expect(alfa).toBeLessThanOrEqual(0.3);
  const caja = await cab.evaluate((el) => {
    const c = getComputedStyle(el);
    return { fondo: c.backgroundColor, borde: c.borderBottomWidth };
  });
  expect(caja.fondo).toBe("rgba(0, 0, 0, 0)");
  expect(caja.borde).toBe("0px");
});

test("el humo sigue vivo hasta el final de la página", async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => window.__framesFondo >= 2);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForFunction(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2);
  const antes = await page.evaluate(() => window.__framesFondo);
  await page.waitForFunction((n) => window.__framesFondo >= n + 5, antes);
});

test("todos los enlaces externos abren en pestaña nueva con noopener", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Enséñame otros" }).click();
  const enlaces = await page.locator('a[href^="http"]').evaluateAll((els) =>
    els.map((a) => ({
      href: (a as HTMLAnchorElement).href,
      externo: new URL((a as HTMLAnchorElement).href).origin !== location.origin,
      target: a.getAttribute("target"),
      rel: a.getAttribute("rel") ?? "",
    })),
  );
  const externos = enlaces.filter((e) => e.externo);
  expect(externos.length).toBeGreaterThan(5);
  for (const e of externos) {
    expect(e.target, e.href).toBe("_blank");
    expect(e.rel, e.href).toContain("noopener");
  }
  await expect(page.locator('a[href^="mailto:"][target]')).toHaveCount(0);
  await expect(page.locator('a[href^="#"][target]')).toHaveCount(0);
});

test("el tooltip de años sigue abierto al pasar el puntero a él", async ({ page }) => {
  await page.goto("/");
  const tip = page.getByRole("tooltip");
  await page.locator("#anios").hover();
  await expect(tip).toBeVisible();
  await tip.hover();
  await page.waitForTimeout(250);
  await expect(tip).toBeVisible();
  await page.mouse.move(0, 400);
  await expect(tip).toBeHidden();
});

test("con foco de teclado el tooltip no se oculta al salir el puntero", async ({ page }) => {
  await page.goto("/");
  const tip = page.getByRole("tooltip");
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    if (await page.locator("#anios").evaluate((el) => el === document.activeElement)) break;
  }
  await expect(tip).toBeVisible();
  await page.locator("#anios").hover();
  await page.mouse.move(0, 400);
  await page.waitForTimeout(250);
  await expect(tip).toBeVisible();
});

test("el h1 acepta foco programático", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveAttribute("tabindex", "-1");
});
