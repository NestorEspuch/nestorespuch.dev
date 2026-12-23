import { expect, test } from "@playwright/test";

test("la versión en inglés está en /en/ con lang en y textos en inglés", async ({ page }) => {
  await page.goto("/en/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 2, name: "About me" })).toBeVisible();
  await expect(page.locator("#proyectos #otros")).toHaveText("Show me others");
  await expect(page.locator("#inicio .stack")).toContainText("(Scroll)");
});

test("las dos versiones se enlazan con hreflang y canonical propio", async ({ page }) => {
  for (const [ruta, canonical] of [["/", "https://nestorespuch.dev/"], ["/en/", "https://nestorespuch.dev/en/"]]) {
    await page.goto(ruta);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator('link[hreflang="es"]')).toHaveAttribute("href", "https://nestorespuch.dev/");
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", "https://nestorespuch.dev/en/");
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", "https://nestorespuch.dev/");
  }
});

test("el selector de la cabecera cambia de idioma en los dos sentidos", async ({ page }) => {
  await page.goto("/");
  await page.locator("header .idioma").click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect((await page.context().cookies()).find((c) => c.name === "idioma")?.value).toBe("en");
  await page.locator("header .idioma").click();
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  expect((await page.context().cookies()).find((c) => c.name === "idioma")?.value).toBe("es");
});

test("la paleta en inglés lleva a la versión en español", async ({ page }) => {
  await page.goto("/en/");
  await page.keyboard.press("ControlOrMeta+k");
  await page.locator("#paleta-q").fill("español");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
});
