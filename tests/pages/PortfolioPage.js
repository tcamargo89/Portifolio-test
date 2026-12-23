class PortfolioPage {
  constructor(page) {
    this.page = page;

    // Navegação
    this.nav = page.locator('header nav');
    this.desktopMenu = page.locator('.nav-links');
    this.menuToggle = page.locator('.nav-toggle');
    this.mobileMenu = page.locator('.nav-links-mobile');
    this.backToTop = page.getByRole('button', { name: 'Voltar ao topo' });

    // Formulário de contato
    this.name = page.getByLabel('Nome', { exact: true });
    this.email = page.getByLabel('Email', { exact: true });
    this.message = page.getByLabel('Mensagem', { exact: true });
    this.submit = page.getByRole('button', { name: 'Enviar Mensagem' });
    this.nameError = page.locator('#name-error');
    this.emailError = page.locator('#email-error');
    this.messageError = page.locator('#message-error');
    this.formStatus = page.locator('.form-status');
  }

  async goto() {
    await this.page.goto('/');
  }

  section(id) {
    return this.page.locator(`section#${id}`);
  }

  async fillForm({ name, email, message }) {
    await this.name.fill(name);
    await this.email.fill(email);
    await this.message.fill(message);
  }

  scrollY() {
    return this.page.evaluate(() => window.scrollY);
  }
}

module.exports = { PortfolioPage };
