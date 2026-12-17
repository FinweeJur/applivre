# Soberania Tecnológica BR — página integrada ao AppLivre

Página estática servida em `https://applivre.pages.dev/soberania/`.

## Arquivos

- `index.html` — **página final autocontida**: CSS, dados dos 89 projetos e JavaScript embutidos no próprio HTML. Só depende de uma requisição (o HTML) e do Google Fonts; assim continua estilizada e funcional mesmo quando o navegador/rede bloqueia sub-recursos do domínio (erro `ERR_HTTP2_PROTOCOL_ERROR`).
- `fonte/modelo.html` — modelo editável com as tags externas.
- `fonte/soberania.css` — design system do AppLivre (creme `#FFF5EE`, tinta `#111`, amarelo `#FFD400`, bordas duras, sombra 4 px), temas claro/escuro, alto contraste, leitura fácil e movimento reduzido.
- `fonte/soberania.js` — busca e filtros do catálogo, barra de acessibilidade, leitura em voz alta, VLibras sob demanda e efeito ímã (`data-magnet`).
- `fonte/dados.js` — os 89 projetos do catálogo original (nome, descrição, categoria, tags, status, linguagem, estrelas, livre, acessível, URL).
- `fonte/gerar.mjs` — gera `index.html` a partir dos arquivos acima.

Para editar: mexa em `fonte/` e rode

```bash
node soberania/fonte/gerar.mjs
```

## Acessibilidade

- HTML nativo primeiro; skip link, landmarks, um `h1`, hierarquia de títulos.
- Barra superior: A−/A+ (90%–150%), alto contraste, tema claro/escuro, leitura fácil, ouvir página (pausar/retomar/parar), pausar animações e VLibras sob demanda.
- Alvos de toque com 44 px na barra, navegação e controles; foco visível; reflow em 320 px; sem rolagem lateral em 320, 390 e 1440 px.
- `prefers-reduced-motion` desliga pulso, ímã, faixa rolante e transições; o botão "Pausar animações" faz o mesmo manualmente.
- Nenhum dado sai do navegador; preferências ficam em `localStorage` (`applivre-soberania:*`).
- Links externos abrem em nova aba com `rel="noopener noreferrer"`.

## Testes executados

- `node --check soberania.js` e `node --check dados.js`.
- Puppeteer (Chrome): busca, chips, filtros, limpar filtros, tema persistente, contraste, leitura fácil, escala de fonte, pausa de animações, fala (ouvir/pausar/parar), VLibras sob demanda e magnet.
- axe-core (WCAG 2.0/2.1/2.2 A/AA + best-practice): 0 violações.
- Layout sem rolagem lateral em 1440, 390 e 320 px.

## Publicação

A home do AppLivre é uma SPA cujo bundle é publicado à parte (Cloudflare Pages, projeto `applivre`, sem integração Git). Para publicar junto com a home, o diretório de deploy precisa conter:

1. `index.html` e `assets/` da home atual (com o item "Soberania" no menu apontando para `/soberania/`);
2. a pasta `soberania/` deste repositório.

```bash
npx wrangler pages deploy <pasta-dist> --project-name applivre --branch main
```

Para prévia sem tocar na produção, use `--branch soberania`.
