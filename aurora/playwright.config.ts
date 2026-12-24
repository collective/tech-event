import { defineConfig, devices } from '@playwright/test';

// Acceptance tests run against the demo backend (`make backend-start`, on the
// port of PLONE_API_PATH) and a running Aurora frontend (FRONTEND_URL, by
// default the Aurora dev server on port 5195, which the repository's
// `make aurora-start` starts with PLONE_API_PATH set to the same backend).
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
    baseURL: process.env.FRONTEND_URL || 'http://localhost:5195',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
      },
    },
  ],
});
