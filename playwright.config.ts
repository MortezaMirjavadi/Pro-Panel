import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:4370",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // Dedicated port: several projects on this machine use Vite's default
    // 5173, and reusing whatever happens to be listening there would run
    // the E2E suite against the wrong application.
    command: "pnpm dev --port 4370 --strictPort",
    url: "http://localhost:4370",
    reuseExistingServer: false,
  },
});
