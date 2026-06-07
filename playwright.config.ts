import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for Angular Todo App AQA project.
 *
 * Key decisions:
 * - baseURL points to local Angular dev server (must be started separately).
 * - actionTimeout: 10s covers JSONPlaceholder's max 2s latency with a safety margin.
 * - retries: 0 in development (fail fast), can be set to 1 in CI.
 * - Only Chromium by default for faster local runs; Firefox is available via --project.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // sequential to avoid JSONPlaceholder rate limiting
  retries: 0,
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: 'http://localhost:4200',
    // Semantic waiting — no fixed timeouts in tests; this is the safety net
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
});
