import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './Exercise03/tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:5186', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node node_modules/vite/bin/vite.js Exercise00/web --config Exercise00/web/vite.config.ts --host 127.0.0.1 --port 5186 --strictPort',
    port: 5186,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
