import { defineConfig, devices } from '@playwright/test';

// Acceptance tests run against the demo backend (`make backend-start`, on the
// port of RAZZLE_API_PATH) and a running Volto frontend (FRONTEND_URL, by
// default the Volto dev server on port 3030, which `make start` starts with
// RAZZLE_API_PATH set to the same backend).
export default defineConfig({
  testDir: 'acceptance/tests',
  testMatch: ['**/*.{spec,test}.{ts,tsx}'],
  outputDir: 'acceptance/results',
  // One worker: the registration tests create content on the shared demo site.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: process.env.FRONTEND_URL || 'http://localhost:3030',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 1280 },
      },
    },
  ],
});
