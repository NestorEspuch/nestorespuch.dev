import { test, expect } from "@playwright/test";

test("sin pdf en public/cv/es no hay enlaces de cv", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#abrir-cv")).toHaveCount(0);
  await expect(page.locator("dialog#visor-cv")).toHaveCount(0);
  await expect(page.locator('a[href^="/cv/"]')).toHaveCount(0);
  await page.locator("#abrir-paleta").click();
  await expect(page.locator("dialog#paleta [role=option]", { hasText: /CV/ })).toHaveCount(0);
  await page.keyboard.type("cv");
  await expect(page.locator("dialog#paleta [role=option]:visible")).toHaveCount(0);
});
