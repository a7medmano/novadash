import { defineConfig, devices } from '@playwright/test';

const PORT = 4310;
// Uses the Chrome already installed on the machine. Set CHROME_PATH to point at another binary.
const executablePath = process.env['CHROME_PATH'] ?? '/usr/bin/google-chrome';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: 0,
  timeout: 15_000,
  expect: { timeout: 5_000 },
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', launchOptions: { executablePath, args: ['--no-sandbox'] } },
  projects: [
    { name: 'desktop-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-390', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: { command: `node e2e/serve.mjs`, url: `http://localhost:${PORT}`, reuseExistingServer: true, timeout: 30_000, env: { PORT: String(PORT) } },
});
