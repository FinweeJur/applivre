# Criação de sites e apps - guia de design integrado ao AppLivre

Seção estática servida em `https://applivre-br.pages.dev/criacao/`, ao lado de SoberanIA e do catálogo de apps abertos.

## Arquivos

- `index.html` - **página final autocontida**: CSS, dados e JavaScript embutidos no próprio HTML. A única requisição externa é o Google Fonts (como nas demais páginas do AppLivre); não há sub-recursos do domínio.
- `fonte/extrair-guia.mjs` - converte o guia Markdown de origem (`guiadesign.md`) em dados estruturados.
- `fonte/dados.mjs` - catálogo estruturado: 15 categorias de ferramentas (94 itens), 27 APIs públicas em 7 subgrupos, stack mínimo recomendado e dica final.
- `fonte/criacao.css` - complemento ao design system do AppLivre (reaproveita `soberania/fonte/soberania.css`), com ícones Pixelarticons, legendas explicativas e etiquetas.
- `fonte/criacao.js` - barra de acessibilidade (preferências compartilhadas com SoberanIA), busca, filtros por categoria, magnet, leitura em voz alta, VLibras sob demanda e navegação interna por fetch.
- `fonte/home-pixelarticons.css` - ícones Pixelarticons (MIT) do menu principal da home SPA do AppLivre.
- `fonte/gerar.mjs` - gera `index.html` com CSS e JS inline; com `--home <caminho>` também aplica o patch idempotente do menu "Criação", do interceptador de cliques e dos ícones Pixelarticons na home inline do AppLivre.

## Conteúdo e linguagem

- **Ícones = Pixelarticons (MIT, via Iconify)** como máscaras CSS inline: categorias, chips, etiquetas de status, botões, stack, marquee, estatísticas, menu principal, temas, barra de acessibilidade, busca e seções. Nenhum emoji é usado como ícone de interface.
- **Emojis** ficam apenas como acentos expressivos no texto corrido (hero, dicas, notas e rodapé), sempre com `aria-hidden`.
- Legenda em linguagem simples em cada categoria (explica Design System, SVG, Background, mockup, favicon, API etc.) e preferência por termos em português.
- Explicação de "stack mínimo recomendado", da legenda Grátis / Open Source / Freemium e dos tipos de autenticação das APIs (Nenhuma, apiKey e OAuth).

## Como editar

1. Atualize o guia Markdown de origem (ou edite `fonte/dados.mjs`).
2. Regenere os dados e a página:

```bash
node criacao/fonte/extrair-guia.mjs "C:/Users/teste/Documents/Obsidian Vault/guias/guiadesign.md"
node criacao/fonte/gerar.mjs
```

3. Para atualizar a home inline de deploy:

```bash
node criacao/fonte/gerar.mjs --home "C:/Users/teste/AppData/Local/Temp/opencode/applivre-dist/index.html"
```

## Integração

- Menu principal: `Início`, `Catálogo`, `Kit sugerido`, `Usos`, `Criação`, `SoberanIA`.
- A home inline do AppLivre ganhou o link `/criacao/` e o interceptador de cliques também trata `/criacao/` por fetch (contorno do `ERR_HTTP2_PROTOCOL_ERROR`).
- As páginas do SoberanIA também apontam para `/criacao/` no menu e na navegação por fetch.
- A página tem barra de acessibilidade, temas claro/escuro, alto contraste, leitura fácil, busca em tempo real, filtros por categoria e layout sem rolagem lateral em 320, 390 e 1440 px.
