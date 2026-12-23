const { test, expect, EMAILJS_CDN } = require('./fixtures');

const MENU = [
  { id: 'sobre', desktop: 'Sobre', mobile: 'Sobre' },
  { id: 'habilidades', desktop: 'Skills', mobile: 'Skills' },
  { id: 'experiencia', desktop: 'Experiencia', mobile: 'Experiência' },
  { id: 'projetos', desktop: 'Projetos', mobile: 'Projetos' },
  { id: 'certificacoes', desktop: 'Certificacoes', mobile: 'Certificações' },
  { id: 'contato', desktop: 'Contato', mobile: 'Contato' },
];

const LINKS = {
  GitHub: 'https://github.com/tcamargo89',
  LinkedIn: 'https://linkedin.com/in/thiago-ramos-camargo',
  GitLab: 'https://gitlab.com/tcamargo89',
  WhatsApp: 'https://wa.me/5571996641210',
  Email: 'mailto:thhhiagocj@gmail.com',
};

const VALID = {
  name: 'Maria Teste',
  email: 'maria@example.com',
  message: 'Mensagem de teste automatizado.',
};

test.describe('Carregamento e conteúdo', () => {
  test('carrega sem erros de JavaScript nem recursos locais quebrados', async ({ page, portfolio, baseURL }) => {
    const problems = [];
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
    page.on('response', (r) => {
      // O navegador pede /favicon.ico sozinho; o site não declara um
      if (r.url().startsWith(baseURL) && r.status() >= 400 && !r.url().endsWith('/favicon.ico')) {
        problems.push(`${r.status()}: ${r.url()}`);
      }
    });

    await portfolio.goto();

    await expect(page).toHaveTitle(/Thiago Camargo.*QA Senior/);
    expect(problems.filter((p) => !p.includes('404 (Not Found)'))).toEqual([]);
  });

  test('tem os metadados básicos de SEO', async ({ page, portfolio }) => {
    await portfolio.goto();
    await expect(page.locator('html')).toHaveAttribute('lang', /^pt-br$/i);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /QA Senior/);
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /width=device-width/);
  });

  test('hero apresenta nome, cargo, foto e indicadores', async ({ page, portfolio }) => {
    await portfolio.goto();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Thiago\s*Camargo/);
    await expect(page.locator('.hero-subtitle')).toContainText('Analista de Qualidade Senior');
    await expect(page.locator('.stat-card')).toHaveCount(4);

    const photo = page.getByRole('img', { name: 'Thiago Camargo' });
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  });

  test('experiências aparecem da mais recente para a mais antiga', async ({ page, portfolio }) => {
    await portfolio.goto();
    await expect(page.locator('.tl-company')).toHaveText([
      /Datum/,
      'Banco do Nordeste do Brasil',
      'Polisystem',
      'PaCont Contabilidade',
    ]);
    await expect(page.locator('.tl-date').first()).toContainText('Atual');
  });

  test('todo projeto tem categoria, título, descrição e tags', async ({ page, portfolio }) => {
    await portfolio.goto();
    const projects = page.locator('.proj-item');
    await expect(projects).toHaveCount(8);
    for (const project of await projects.all()) {
      await expect(project.locator('.proj-cat')).not.toBeEmpty();
      await expect(project.locator('h3')).not.toBeEmpty();
      await expect(project.locator('p')).not.toBeEmpty();
      await expect(project.locator('.ptag').first()).not.toBeEmpty();
    }
  });

  test('número de certificações condiz com o indicador do hero', async ({ page, portfolio }) => {
    await portfolio.goto();
    const stat = page.locator('.stat-card', { hasText: 'Certificacoes' }).locator('.stat-num');
    const announced = parseInt(await stat.innerText(), 10);
    expect(await page.locator('.cert-card').count()).toBeGreaterThanOrEqual(announced);
  });

  test('skills, formação e idiomas estão preenchidos', async ({ page, portfolio }) => {
    await portfolio.goto();
    await expect(page.locator('.skill-group')).toHaveCount(9);
    await expect(page.locator('.edu-degree')).toHaveText('Engenharia da Computacao');
    await expect(page.locator('.lang-name')).toHaveText(['Portugues', 'Ingles', 'Espanhol']);
  });
});

test.describe('Links', () => {
  test('cartões de contato apontam para os perfis corretos', async ({ page, portfolio }) => {
    await portfolio.goto();
    for (const [label, href] of Object.entries(LINKS)) {
      const card = page.locator('.contact-card').filter({ has: page.getByText(label, { exact: true }) });
      await expect(card, label).toHaveAttribute('href', href);
    }
  });

  for (const area of ['.hero-links', '.footer-links']) {
    test(`links de ${area} apontam para os perfis corretos`, async ({ page, portfolio }) => {
      await portfolio.goto();
      for (const label of ['GitHub', 'LinkedIn', 'Email', 'WhatsApp']) {
        await expect(page.locator(area).getByRole('link', { name: label })).toHaveAttribute('href', LINKS[label]);
      }
    });
  }

  test('projetos com repositório apontam para o repositório certo', async ({ page, portfolio }) => {
    await portfolio.goto();
    const hrefs = await page.locator('.proj-item h3 a').evaluateAll((as) => as.map((a) => a.href));
    expect(hrefs).toEqual([
      'https://github.com/tcamargo89/teste_cypress_hero',
      'https://github.com/tcamargo89/server-health-monitor',
      'https://gitlab.com/tcamargo89/teste_qa_parte2',
    ]);
  });

  test('links externos abrem em nova aba com rel="noopener"', async ({ page, portfolio }) => {
    await portfolio.goto();
    const links = await page.locator('a[href^="http"]').evaluateAll((as) =>
      as.map((a) => ({ href: a.href, target: a.target, noopener: a.relList.contains('noopener') }))
    );
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((l) => l.target !== '_blank' || !l.noopener)).toEqual([]);
  });
});

test.describe('Navegação desktop', () => {
  test.beforeEach(async ({ portfolio }) => {
    await portfolio.goto();
  });

  test('exibe o menu completo e esconde o botão hambúrguer', async ({ portfolio }) => {
    await expect(portfolio.desktopMenu.getByRole('link')).toHaveText(MENU.map((m) => m.desktop));
    await expect(portfolio.menuToggle).toBeHidden();
  });

  for (const { id, desktop } of MENU) {
    test(`"${desktop}" rola até a seção e fica destacado`, async ({ page, portfolio }) => {
      const link = portfolio.desktopMenu.getByRole('link', { name: desktop });
      await link.click();

      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(portfolio.section(id)).toBeInViewport();
      await expect(portfolio.desktopMenu.locator('a.active')).toHaveText([desktop]);
    });
  }

  test('nav muda de estado ao rolar e "Voltar ao topo" retorna ao início', async ({ page, portfolio }) => {
    await expect(portfolio.nav).not.toHaveClass(/scrolled/);
    await expect(portfolio.backToTop).not.toHaveClass(/visible/);

    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await expect(portfolio.nav).toHaveClass(/scrolled/);
    await expect(portfolio.backToTop).toHaveClass(/visible/);

    await portfolio.backToTop.click();
    await expect.poll(() => portfolio.scrollY()).toBe(0);
    await expect(portfolio.nav).not.toHaveClass(/scrolled/);
    await expect(portfolio.backToTop).not.toHaveClass(/visible/);
  });

  test('conteúdo é revelado conforme a rolagem', async ({ page, portfolio }) => {
    const title = portfolio.section('certificacoes').locator('.reveal').first();
    await expect(title).toHaveCSS('opacity', '0');
    await title.scrollIntoViewIfNeeded();
    await expect(title).toHaveCSS('opacity', '1');
  });
});

test.describe('Menu mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ portfolio }) => {
    await portfolio.goto();
  });

  test('hambúrguer abre o menu e trava a rolagem do fundo', async ({ page, portfolio }) => {
    await expect(portfolio.desktopMenu).toBeHidden();
    await expect(portfolio.menuToggle).toHaveAttribute('aria-expanded', 'false');

    await portfolio.menuToggle.click();

    await expect(portfolio.mobileMenu).toBeVisible();
    await expect(portfolio.menuToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(portfolio.mobileMenu.getByRole('menuitem')).toHaveText(MENU.map((m) => m.mobile));
    await expect(page.locator('body')).toHaveCSS('overflow-y', 'hidden');
  });

  for (const { id, mobile } of MENU) {
    test(`"${mobile}" fecha o menu e leva à seção`, async ({ page, portfolio }) => {
      await portfolio.menuToggle.click();
      await portfolio.mobileMenu.getByRole('menuitem', { name: mobile }).click();

      await expect(portfolio.mobileMenu).toBeHidden();
      await expect(portfolio.menuToggle).toHaveAttribute('aria-expanded', 'false');
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(portfolio.section(id)).toBeInViewport();
    });
  }

  test('Escape fecha o menu e devolve o foco ao botão', async ({ page, portfolio }) => {
    await portfolio.menuToggle.click();
    await expect(portfolio.mobileMenu).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(portfolio.mobileMenu).toBeHidden();
    await expect(portfolio.menuToggle).toBeFocused();
  });

  // BUG CONHECIDO: .nav-links-mobile cobre o hambúrguer, então o toque no "X"
  // nunca chega ao botão. test.fail() espera a falha; quando o bug
  // for corrigido este teste vai acusar, e basta remover o test.fail().
  test('tocar de novo no hambúrguer fecha o menu', async ({ portfolio }) => {
    test.fail();
    await portfolio.menuToggle.click();
    await expect(portfolio.mobileMenu).toBeVisible();

    await portfolio.menuToggle.click({ timeout: 2000 });

    await expect(portfolio.mobileMenu).toBeHidden();
  });
});

test.describe('Formulário de contato', () => {
  test.beforeEach(async ({ portfolio }) => {
    await portfolio.goto();
  });

  test('vazio: mostra os três erros e não envia', async ({ portfolio, emailApi }) => {
    await portfolio.submit.click();

    await expect(portfolio.nameError).toHaveText('Nome é obrigatório');
    await expect(portfolio.emailError).toHaveText('Email é obrigatório');
    await expect(portfolio.messageError).toHaveText('Mensagem é obrigatória');
    for (const field of [portfolio.name, portfolio.email, portfolio.message]) {
      await expect(field).toHaveClass(/error/);
    }
    expect(emailApi.requests).toHaveLength(0);
  });

  const INVALID = [
    { caso: 'nome só com espaços', data: { name: '   ' }, field: 'nameError', error: 'Nome é obrigatório' },
    { caso: 'nome com 1 caractere', data: { name: 'A' }, field: 'nameError', error: 'Nome deve ter pelo menos 2 caracteres' },
    { caso: 'email sem @', data: { email: 'maria.example.com' }, field: 'emailError', error: 'Email inválido' },
    { caso: 'email sem domínio', data: { email: 'maria@' }, field: 'emailError', error: 'Email inválido' },
    { caso: 'email sem TLD', data: { email: 'maria@example' }, field: 'emailError', error: 'Email inválido' },
    { caso: 'mensagem só com espaços', data: { message: ' '.repeat(12) }, field: 'messageError', error: 'Mensagem é obrigatória' },
    { caso: 'mensagem com 9 caracteres', data: { message: '123456789' }, field: 'messageError', error: 'Mensagem deve ter pelo menos 10 caracteres' },
  ];

  for (const { caso, data, field, error } of INVALID) {
    test(`inválido: ${caso}`, async ({ portfolio, emailApi }) => {
      await portfolio.fillForm({ ...VALID, ...data });
      await portfolio.submit.click();

      for (const f of ['nameError', 'emailError', 'messageError']) {
        await expect(portfolio[f]).toHaveText(f === field ? error : '');
      }
      expect(emailApi.requests).toHaveLength(0);
    });
  }

  test('erro some assim que o usuário corrige o campo', async ({ portfolio }) => {
    await portfolio.submit.click();
    await expect(portfolio.nameError).not.toBeEmpty();

    await portfolio.name.fill('Maria');

    await expect(portfolio.nameError).toBeEmpty();
    await expect(portfolio.name).not.toHaveClass(/error/);
    await expect(portfolio.emailError).not.toBeEmpty();
  });

  test('válido: envia os dados sem espaços extras, confirma e limpa', async ({ portfolio, emailApi }) => {
    await portfolio.fillForm({ ...VALID, name: `  ${VALID.name}  `, message: `  ${VALID.message}  ` });
    await portfolio.submit.click();

    await expect(portfolio.formStatus).toHaveText(/Mensagem enviada com sucesso/);
    await expect(portfolio.formStatus).toHaveClass(/success/);
    expect(emailApi.requests).toHaveLength(1);
    expect(emailApi.requests[0].template_params).toMatchObject(VALID);
    for (const field of [portfolio.name, portfolio.email, portfolio.message]) {
      await expect(field).toHaveValue('');
    }
  });

  test('aceita os valores no limite mínimo (nome 2, mensagem 10)', async ({ portfolio, emailApi }) => {
    await portfolio.fillForm({ ...VALID, name: 'Al', message: '1234567890' });
    await portfolio.submit.click();
    await expect(portfolio.formStatus).toHaveClass(/success/);
    expect(emailApi.requests).toHaveLength(1);
  });

  test('botão fica desabilitado durante o envio', async ({ portfolio, emailApi }) => {
    let release;
    emailApi.gate = new Promise((resolve) => (release = resolve));

    await portfolio.fillForm(VALID);
    await portfolio.submit.click();
    await expect(portfolio.submit).toBeDisabled();

    release();
    await expect(portfolio.formStatus).toHaveClass(/success/);
    await expect(portfolio.submit).toBeEnabled();
  });

  test('falha da API: mostra erro, preserva os dados e permite reenviar', async ({ portfolio, emailApi }) => {
    emailApi.status = 500;
    await portfolio.fillForm(VALID);
    await portfolio.submit.click();

    await expect(portfolio.formStatus).toHaveText(/Erro ao enviar mensagem/);
    await expect(portfolio.formStatus).toHaveClass(/error/);
    await expect(portfolio.message).toHaveValue(VALID.message);

    emailApi.status = 200;
    await portfolio.submit.click();
    await expect(portfolio.formStatus).toHaveClass(/success/);
    expect(emailApi.requests).toHaveLength(2);
  });

  test('biblioteca do EmailJS indisponível: mostra erro amigável', async ({ page, portfolio, emailApi }) => {
    await page.route(EMAILJS_CDN, (route) => route.abort());
    await portfolio.goto();
    await portfolio.fillForm(VALID);
    await portfolio.submit.click();

    await expect(portfolio.formStatus).toHaveText(/Erro ao enviar mensagem/);
    await expect(portfolio.submit).toBeEnabled();
    expect(emailApi.requests).toHaveLength(0);
  });
});

test.describe('Responsividade e acessibilidade', () => {
  for (const width of [320, 390, 768, 1280, 1920]) {
    test(`nada ultrapassa a largura da tela em ${width}px`, async ({ page, portfolio }) => {
      await page.setViewportSize({ width, height: 900 });
      await portfolio.goto();
      // Mede os elementos porque overflow-x: hidden no CSS esconderia o corte
      const overflowing = await page.locator('body *').evaluateAll((els) =>
        els
          .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .map((el) => `${el.tagName}.${el.getAttribute('class')}`)
      );
      expect(overflowing).toEqual([]);
    });
  }

  test('imagens têm alt e botões têm nome acessível', async ({ page, portfolio }) => {
    // Em largura mobile todos os botões, inclusive o hambúrguer, estão ativos
    await page.setViewportSize({ width: 390, height: 844 });
    await portfolio.goto();
    await expect(page.locator('img:not([alt]), img[alt=""]')).toHaveCount(0);
    for (const button of await page.locator('button').all()) {
      await expect(button).toHaveAccessibleName(/\S/);
    }
  });

  test('formulário pode ser preenchido e enviado só pelo teclado', async ({ page, portfolio }) => {
    await portfolio.goto();
    await portfolio.name.focus();
    await page.keyboard.type(VALID.name);
    await page.keyboard.press('Tab');
    await expect(portfolio.email).toBeFocused();
    await page.keyboard.type(VALID.email);
    await page.keyboard.press('Tab');
    await expect(portfolio.message).toBeFocused();
    await page.keyboard.type(VALID.message);
    await portfolio.submit.press('Enter');
    await expect(portfolio.formStatus).toHaveClass(/success/);
  });

  test('com prefers-reduced-motion o conteúdo já aparece sem rolar', async ({ page, portfolio }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await portfolio.goto();
    await expect(portfolio.section('contato').locator('.reveal').first()).toHaveCSS('opacity', '1');
  });
});
