import { test, expect } from "@playwright/test";

test("la página carga en español con título y favicon", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page).toHaveTitle(/Néstor Espuch/);
  const hrefs = await page.locator("link[rel=icon]").evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
  expect(hrefs).toContain("/favicon.svg");
  for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
});

test("el favicon es el símbolo claro sobre un círculo púrpura", async ({ request }) => {
  const svg = await (await request.get("/favicon.svg")).text();
  expect(svg).toMatch(/<circle[^>]*r="128"[^>]*fill="#4A2A5E"/);
  expect(svg).toContain('fill="#EFE9F3"');
  const manifiesto = await (await request.get("/site.webmanifest")).json();
  for (const i of manifiesto.icons) expect((await request.get(i.src)).status(), i.src).toBe(200);
});
