import { defineConfig } from "@playwright/test";

const env = { AI_AGENT: "", CLAUDECODE: "" };

export default defineConfig({
  testDir: "tests/e2e",
  projects: [
    { name: "principal", testIgnore: /cv(-con)?\.spec/, use: { baseURL: "http://127.0.0.1:4321" } },
    { name: "con-cv", testMatch: /cv-con\.spec/, use: { baseURL: "http://127.0.0.1:4323" } },
    { name: "sin-cv", testMatch: /\/cv\.spec/, use: { baseURL: "http://127.0.0.1:4325" } },
  ],
  webServer: [
    {
      command: "npm run build && npm run preview -- --host 127.0.0.1 --port 4321",
      url: "http://127.0.0.1:4321",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env,
    },
    {
      command: "node tests/support/servidor-cv.mjs",
      url: "http://127.0.0.1:4323",
      reuseExistingServer: false,
      timeout: 240_000,
      env,
    },
  ],
});
