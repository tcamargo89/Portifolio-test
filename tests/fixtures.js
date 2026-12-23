const base = require('@playwright/test');
const { PortfolioPage } = require('./pages/PortfolioPage');

const EMAILJS_CDN = 'https://cdn.jsdelivr.net/npm/emailjs-com@3/**';
const EMAILJS_API = 'https://api.emailjs.com/**';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
};

const test = base.test.extend({
  // Simula a API do EmailJS. NENHUM email real é enviado pelos testes.
  // - emailApi.requests: payloads recebidos
  // - emailApi.status:   status da resposta (200 por padrão)
  // - emailApi.gate:     promise que segura a resposta (estado de carregamento)
  emailApi: async ({}, use) => {
    await use({ requests: [], status: 200, gate: Promise.resolve() });
  },

  // Isola a página da internet: a biblioteca real do EmailJS vem do
  // node_modules e qualquer outra origem externa recebe resposta vazia.
  page: async ({ page, emailApi, baseURL }, use) => {
    await page.route(
      (url) => url.origin !== baseURL,
      (route) => route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    await page.route(EMAILJS_CDN, (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        path: require.resolve('emailjs-com/dist/email.min.js'),
      })
    );
    await page.route(EMAILJS_API, async (route) => {
      if (route.request().method() === 'OPTIONS') {
        return route.fulfill({ status: 204, headers: CORS });
      }
      emailApi.requests.push(route.request().postDataJSON());
      await emailApi.gate;
      await route.fulfill({
        status: emailApi.status,
        headers: CORS,
        contentType: 'text/plain',
        body: emailApi.status === 200 ? 'OK' : 'Erro simulado',
      });
    });
    await use(page);
  },

  portfolio: async ({ page }, use) => {
    await use(new PortfolioPage(page));
  },
});

module.exports = { test, expect: base.expect, EMAILJS_CDN };
