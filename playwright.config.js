const path = require('path');
const { defineConfig, devices } = require('@playwright/test');

const PORT = 4173;
// Pasta do site; pode ser trocada com SITE_DIR=/outro/caminho npm test
const SITE_DIR = process.env.SITE_DIR || path.join(__dirname, '..', 'portifolio', 'Portifolio');
// Usa o mesmo Node que roda o Playwright, sem depender do npx no PATH
// (o VSCode aberto pelo menu não carrega o nvm do .bashrc)
const HTTP_SERVER = require.resolve('http-server/bin/http-server');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: `"${process.execPath}" "${HTTP_SERVER}" "${SITE_DIR}" -p ${PORT} -c-1 --silent`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
