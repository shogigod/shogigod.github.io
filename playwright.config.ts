// Playwright against the built static export, served locally.
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  use: { baseURL: "http://127.0.0.1:4322" },
  webServer: {
    command: "pnpm exec serve -l tcp://127.0.0.1:4322 out",
    url: "http://127.0.0.1:4322",
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
