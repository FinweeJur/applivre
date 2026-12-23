# SoberanIA TecnologIA BR — página integrada ao AppLivre

Página estática servida em `https://applivre-br.pages.dev/soberania/`.

## Arquivos

- `index.html` — **página final autocontida**: CSS, dados dos 89 projetos e JavaScript embutidos no próprio HTML. Só depende de uma requisição (o HTML) e do Google Fonts; assim continua estilizada e funcional mesmo quando o navegador/rede bloqueia sub-recursos do domínio (erro `ERR_HTTP2_PROTOCOL_ERROR`).
- `fonte/modelo.html` — modelo editável com as tags externas.
- `fonte/soberania.css` - design system do AppLivre (creme `#FFF5EE`, tinta `#111`, amarelo `#FFD400`, bordas duras, sombra 4 px), temas claro/escuro, alto contraste, leitura fácil, movimento reduzido e ícones Pixelarticons (MIT) em máscaras CSS inline.
- `fonte/soberania.js` — busca e filtros do catálogo, barra de acessibilidade, leitura em voz alta, VLibras sob demanda e efeito ímã (`data-magnet`).
- `fonte/dados.js` — os 89 projetos do catálogo original (nome, descrição, categoria, tags, status, linguagem, estrelas, livre, acessível, URL).
- `fonte/waico-modelo.html` — modelo da subpágina `waico/index.html` (Acordo WAICO: texto integral em português, transcrição fiel da MSC 878/2026 / Câmara dos Deputados, com links oficiais e acessibilidade).
- `fonte/paginas-dados.mjs` — dados das páginas por eixo e por documento (links, textos, categorias, linha do tempo).
- `fonte/gerar.mjs` — gera `index.html`, `waico/index.html`, as páginas de cada eixo (`eixos/*/index.html`) e de cada documento (`documentos/*/index.html`), com CSS e JS embutidos.
- `temas-nav` em todas as páginas: botões para Visão geral, Políticas de IA, Infraestrutura, TecnologIA da educação pública, Normas e projetos de lei e Sobre o portal.
- `fonte/sobre-modelo.html` — subpágina `sobre/index.html` (“Sobre o portal”) com Horizonte político, Compromisso (acessibilidade), Conformidade (LGPD/ética) e Revisão crítica, que saíram da página principal.
- Páginas próprias: `/soberania/eixos/politicas-ia/`, `/soberania/eixos/infraestrutura/`, `/soberania/eixos/educacao-publica/`, `/soberania/documentos/pl-2338/`, `/soberania/documentos/capes-494/`, `/soberania/documentos/cnpq-3004/`, `/soberania/documentos/mec-ia/`, `/soberania/waico/` e `/soberania/sobre/`.
- O cartão do Eixo 2 no painel tem um botão “Fonte ↗” em cada frase, apontando para a página específica; os cartões de documentos e o PL 2338/2023 têm sanfona (`details/summary`) e página própria.

Para editar: mexa em `fonte/` e rode

```bash
node soberania/fonte/gerar.mjs
```

## Conteúdo e recursos

- **Busca no topo** (`#busca-topo`): filtra o catálogo em tempo real, sincronizada com a busca da seção do catálogo; o botão Buscar leva até os resultados.
- **Catálogo em blocos ou lista compacta**: botões `Blocos` / `Lista compacta` com `aria-pressed`, persistência em `localStorage` e layout de lista resumido no desktop e no celular.
- **Leis de IA no Brasil, sem juridiquês**: resumo do guia cidadão da Oficina IA (PL 2338/2023, linha do tempo, três passos, como participar e glossário), atualizado em 15/12/2026.
- **IA brasileira em destaque**: seção própria com LLMs/modelos abertos (Sabiá/Maritaca, Tucano, Ceia Lumi, BERTimbau, BR Sovereign LLM, ZucaSeek, TybyrIA) e iniciativas agênticas (Cutia, Lattes Agent, Vaire, Hermes Desktop, llm-br, Orch-Mind).
- **Tags — repositórios que dialogam com IA**: 15 repositórios filtráveis por tags (Brasil, IA local, Inferência eficiente, Longo contexto, Agentes, PT-BR, Modelo aberto, Pesquisa, Privacidade), com projetos brasileiros primeiro e referências internacionais como RIS-Kernel, AirLLM e llama.cpp.
- **Seção única final** (`#principios`): Horizonte político, Compromisso (acessibilidade), Conformidade (LGPD/ética) e Revisão crítica reunidos antes do rodapé.

## Acessibilidade

- HTML nativo primeiro; skip link, landmarks, um `h1`, hierarquia de títulos.
- Barra superior: A−/A+ (90%–150%), alto contraste, tema claro/escuro, leitura fácil, ouvir página (pausar/retomar/parar), pausar animações e VLibras sob demanda.
- Alvos de toque com 44 px na barra, navegação e controles; foco visível; reflow em 320 px; sem rolagem lateral em 320, 390 e 1440 px.
- `prefers-reduced-motion` desliga pulso, ímã, faixa rolante e transições; o botão "Pausar animações" faz o mesmo manualmente.
- Nenhum dado sai do navegador; preferências ficam em `localStorage` (`applivre-soberania:*`).
- Links externos abrem em nova aba com `rel="noopener noreferrer"`.

## Testes executados

- `node --check fonte/soberania.js` e `node --check fonte/dados.js`.
- Puppeteer (Chrome): busca do topo sincronizada, envio para o catálogo, chips, filtros, limpar filtros, alternância blocos/lista, filtro por tags de IA, tema persistente, contraste, leitura fácil, escala de fonte, pausa de animações, fala (ouvir/pausar/parar), VLibras sob demanda e magnet.
- axe-core (WCAG 2.0/2.1/2.2 A/AA + best-practice): 0 violações.
- Layout sem rolagem lateral em 1440, 390 e 320 px.
- Página final testada como arquivo único (sem sub-recursos do domínio) e em produção no Chrome sem bypass de HTTP/2.

## Publicação

A home do AppLivre é uma SPA cujo bundle é publicado à parte (Cloudflare Pages, projeto `applivre`, sem integração Git). Para publicar junto com a home, o diretório de deploy precisa conter:

1. `index.html` e `assets/` da home atual (com os itens "Criação" e "SoberanIA" no menu apontando para `/criacao/` e `/soberania/`);
2. as pastas `soberania/` e `criacao/` deste repositório.

```bash
npx wrangler pages deploy <pasta-dist> --project-name applivre --branch main
```

Para prévia sem tocar na produção, use `--branch soberania`.
