# Portifolio-test

Testes E2E do meu [portfólio](https://github.com/tcamargo89/Portifolio), feitos com [Playwright](https://playwright.dev) e executados em Chromium, Firefox e WebKit.

## Relatório dos testes

Última execução: **23/12/2026**, com Playwright 1.66.1, em 43 segundos.

São 52 cenários, cada um executado nos 3 navegadores (156 execuções):

| Suíte | Cenários | Chromium | Firefox | WebKit |
| --- | :---: | :---: | :---: | :---: |
| Carregamento e conteúdo | 7 | ✅ 7/7 | ✅ 7/7 | ✅ 7/7 |
| Links | 5 | ✅ 5/5 | ✅ 5/5 | ✅ 5/5 |
| Navegação desktop | 9 | ✅ 9/9 | ✅ 9/9 | ✅ 9/9 |
| Menu mobile | 9 | ⚠️ 8/9 | ⚠️ 8/9 | ⚠️ 8/9 |
| Formulário de contato | 14 | ✅ 14/14 | ✅ 14/14 | ✅ 14/14 |
| Responsividade e acessibilidade | 8 | ✅ 8/8 | ✅ 8/8 | ✅ 8/8 |
| **Total** | **52** | **51/52** | **51/52** | **51/52** |

### Bug conhecido

⚠️ **Tocar de novo no hambúrguer não fecha o menu mobile.** O menu aberto cobre o botão, então o toque no "X" não chega até ele. O menu ainda fecha com Escape ou ao escolher uma seção.

O cenário está marcado com `test.fail()`: a falha é esperada, por isso o Playwright a inclui no total de `156 passed`. Quando o bug for corrigido, o teste vai acusar que a marcação pode ser removida.

## O que é testado

- **Carregamento e conteúdo:** erros de JavaScript, recursos quebrados, SEO básico, experiências, projetos, skills e certificações
- **Links:** perfis, repositórios e abertura segura em nova aba
- **Navegação desktop:** rolagem até as seções, destaque no menu e "Voltar ao topo"
- **Menu mobile:** abertura, fechamento, foco e bloqueio da rolagem
- **Formulário de contato:** validações, limites, envio, falha da API e reenvio
- **Responsividade e acessibilidade:** larguras de 320 a 1920px, textos alternativos, uso pelo teclado e `prefers-reduced-motion`

## Como executar

Clone os dois repositórios e instale as dependencias:

```bash
git clone https://github.com/tcamargo89/Portifolio.git
git clone https://github.com/tcamargo89/Portifolio-test.git
cd Portifolio-test
npm install
npx playwright install
```

Rode os testes indicando a pasta do site:

```bash
SITE_DIR=../Portifolio npm test
```

Para abrir o relatório HTML da última execução:

```bash
npm run test:report
```
