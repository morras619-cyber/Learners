import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against a real production build on port 3100.
// If your machine already has a Chromium you want to use, set PW_CHROMIUM_PATH;
// otherwise run `npx playwright install chromium` once.
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3100",
    trace: "off",
    launchOptions: { executablePath },
  },
  projects: [
    // Mobile-first: the main project is a small phone screen.
    { name: "mobile", use: { ...devices["Pixel 7"], launchOptions: { executablePath } } },
  ],
  webServer: [
    {
      command: "npm run start -- -p 3100",
      url: "http://localhost:3100/api/health",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      // The app must know its own address so its "same site only" check accepts the browser.
      // PIZZA_SHOP: the connected Pizza Shop (e2e/pizza-shop.spec.ts), as in the test environment.
      env: { APP_URL: "http://localhost:3100", PIZZA_SHOP: "true" },
    },
    {
      // I3: the same build with the teaching engine switched off, as in production. Tests of the
      // existing experience that a journey would replace run here (see ENGINE_OFF_URL).
      command: "npm run start -- -p 3101",
      url: "http://localhost:3101/api/health",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { APP_URL: "http://localhost:3101", TEACHING_ENGINE: "false" },
    },
    {
      // A-PLN-2 (#38): the same build with the intelligent homepage switched on (off by default
      // everywhere, refused in production). e2e/intelligent-home.spec.ts runs against it.
      command: "npm run start -- -p 3102",
      url: "http://localhost:3102/api/health",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { APP_URL: "http://localhost:3102", INTELLIGENT_HOME: "true", PIZZA_SHOP: "true" },
    },
    {
      // WP10 (#67): Parent Dashboard V1.0 as the parent's first page (off by default everywhere,
      // refused in production). e2e/parent-dashboard.spec.ts runs against it.
      command: "npm run start -- -p 3103",
      url: "http://localhost:3103/api/health",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        APP_URL: "http://localhost:3103",
        INTELLIGENT_HOME: "true",
        PARENT_DASHBOARD: "true",
        // #83: the parent's sign-in on the phone (e2e/parent-phone.spec.ts).
        MOBILE_PARENT_AREA: "true",
      },
    },
  ],
});
