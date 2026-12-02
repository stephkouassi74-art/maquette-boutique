// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const fs = require('fs');

// Dans le conteneur Claude, Chromium est préinstallé ; en CI, Playwright installe le sien.
const localChromium = '/opt/pw-browsers/chromium';
const launchOptions = fs.existsSync(localChromium) && !process.env.CI
  ? { executablePath: fs.realpathSync(localChromium) }
  : {};

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  // BASE_URL permet de tester le site en production (surveillance quotidienne).
  use: { baseURL: process.env.BASE_URL || 'http://localhost:4173', trace: 'off', launchOptions },
  webServer: process.env.BASE_URL ? undefined : {
    command: 'node tests/serveur.js',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'], launchOptions } },
    { name: 'telephone', use: { ...devices['Pixel 7'], launchOptions } },
  ],
});
