import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const SYSTEM_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const hasSystemChrome = !process.env.CI && fs.existsSync(SYSTEM_CHROME);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: [['list'], ['json', { outputFile: 'reports/playwright-results.json' }]],
  use: {
    baseURL: process.env.PW_BASE_URL || 'http://127.0.0.1:4199',
    trace: 'on-first-retry',
    ...(hasSystemChrome ? { launchOptions: { executablePath: SYSTEM_CHROME } } : {}),
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
    },
  ],
  ...(process.env.PW_NO_WEBSERVER
    ? {}
    : {
        webServer: {
          command: 'node scripts/serve-static.mjs 4199',
          url: 'http://127.0.0.1:4199',
          reuseExistingServer: !process.env.CI,
          timeout: 30000,
        },
      }),
});
