import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

const publicAlt = process.env.PORTFOLIO_PUBLIC_DIR;

export default defineConfig({
  site: "https://nestorespuch.dev",
  integrations: [sitemap({ i18n: { defaultLocale: "es", locales: { es: "es-ES", en: "en-GB" } } })],
  ...(publicAlt ? { publicDir: publicAlt, cacheDir: "./dist-cv-cache" } : {}),
  server: { host: "127.0.0.1", port: 4321 },
});
