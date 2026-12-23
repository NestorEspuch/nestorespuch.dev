import { test, expect } from "@playwright/test";

test("la página carga en español con título y favicon", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page).toHaveTitle(/Néstor Espuch/);
  const hrefs = await page.locator("link[rel=icon]").evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
  expect(hrefs).toContain("/favicon.svg");
  for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
});
