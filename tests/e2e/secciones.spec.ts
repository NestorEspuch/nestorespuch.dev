import { test, expect } from "@playwright/test";

test("experiencia lista los puestos de más reciente a más antiguo", async ({ page }) => {
  await page.goto("/");
  const puestos = page.locator("#experiencia .puesto");
  await expect(puestos).toHaveCount(4);
  await expect(puestos.first()).toContainText("NTT DATA");
  await expect(puestos.first()).toContainText("2025");
});

test("el desplegable muestra el detalle", async ({ page }) => {
  await page.goto("/");
  const primero = page.locator("#experiencia details").first();
  const item = primero.getByText("Oracle").first();
  await expect(primero).not.toHaveAttribute("open", "");
  await expect(item).toBeHidden();
  await primero.locator("summary").click();
  await expect(item).toBeVisible();
  await primero.locator("summary").press("Enter");
  await expect(primero).not.toHaveAttribute("open", "");
  await primero.locator("summary").press("Enter");
  await expect(item).toBeVisible();
});

test("certificaciones vacías no se renderizan", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#certificaciones")).toHaveCount(0);
});

test("numeración de secciones correlativa", async ({ page }) => {
  await page.goto("/");
  const nums = await page.locator("main .cap .num").allTextContents();
  const valores = nums.map((n) => Number(n.replace("/", "")));
  expect(valores.length).toBeGreaterThan(0);
  expect(valores[0]).toBe(2);
  expect(valores).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
});

test("quien soy habla de entender el problema y cuidar arquitectura y detalle", async ({ page }) => {
  await page.goto("/");
  const texto = (await page.locator("#quien-soy p.declaracion").textContent()) ?? "";
  expect(texto).toMatch(/^Llevo \+?\d+ años construyendo aplicaciones/);
  expect(texto).toContain("Me gusta entender el problema antes de escribir código, y cuidar tanto la arquitectura como el detalle.");
  expect(texto).not.toContain("No espero a que me pidan");
});

test("quien soy es corto", async ({ page }) => {
  await page.goto("/");
  const texto = (await page.locator("#quien-soy p").first().textContent()) ?? "";
  const frases = texto.split(/(?<=[.!?])\s+/).filter((f) => f.trim().length > 0);
  expect(frases.length).toBeGreaterThan(0);
  expect(frases.length).toBeLessThanOrEqual(3);
});

for (const ancho of [1440, 390]) {
  test(`las cabeceras alternan: pares a la izquierda, impares a la derecha (${ancho}px)`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await page.goto("/");
    const cabs = await page.locator("main .cap").evaluateAll((els) =>
      els.map((e) => {
        const num = Number(e.querySelector(".num")!.textContent!.replace("/", ""));
        const b = e.querySelector(".num")!.getBoundingClientRect();
        const h2 = e.querySelector("h2")!;
        return { num, izq: b.left, der: innerWidth - b.right, alinea: getComputedStyle(h2).textAlign };
      }),
    );
    expect(cabs.length).toBe(8);
    for (const c of cabs) {
      if (c.num % 2 === 0) {
        expect(c.izq, `/${c.num}`).toBeLessThan(c.der);
        expect(c.alinea).not.toBe("right");
      } else {
        expect(c.der, `/${c.num}`).toBeLessThan(c.izq);
        expect(c.alinea).toBe("right");
      }
    }
  });
}

test("el /07 usa el mismo revelado que /02", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#como-soy .declaracion.activo")).toHaveCount(1);
  await expect(page.locator("#como-soy .declaracion .w").first()).toBeAttached();
  await expect(page.locator("#como-soy ul, #como-soy li")).toHaveCount(0);
  const tam = (id: string) => page.locator(`#${id} .declaracion`).evaluate((e) => getComputedStyle(e).fontSize);
  expect(await tam("como-soy")).toBe(await tam("quien-soy"));
});

test("la cabecera de sección no tiene línea debajo; las filas sí se separan entre ellas", async ({ page }) => {
  await page.goto("/");
  for (const id of ["experiencia", "spinefy", "ia", "proyectos", "esta-web"]) {
    const bordes = await page.locator(`#${id} .filas > li`).evaluateAll((els) => els.map((e) => getComputedStyle(e).borderTopWidth));
    expect(bordes.length, id).toBeGreaterThan(1);
    expect(bordes[0], id).toBe("0px");
    for (const b of bordes.slice(1)) expect(b, id).toBe("1px");
  }
});
