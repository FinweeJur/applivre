# Temas visuais do AppLivre (`/temas/`)

Página e conjunto de temas visuais do AppLivre, adaptados da mesma família de cores dos temas do Controle Popular (Pequi, Cerrado, Mata Atlântica, Caatinga, Pantanal e Manguebeat) + os três modos base do AppLivre.

## Temas disponíveis (9)

| id | Nome | Tipo | Fundo | Superfície | Tinta | Destaque |
|---|---|---|---|---|---|---|
| `pequi` | Pequi | Bioma | `#0d0b08` | `#171310` | `#f7f0e6` | `#e4b33c` |
| `cerrado` | Cerrado | Bioma | `#1a1208` | `#231a0f` | `#f5e6d0` | `#ffc300` |
| `mata-atlantica` | Mata Atlântica | Bioma | `#0a1208` | `#111a0f` | `#e8f0e4` | `#ffd700` |
| `caatinga` | Caatinga | Bioma | `#161007` | `#1e170c` | `#f7ede1` | `#eab308` |
| `pantanal` | Pantanal | Bioma | `#071318` | `#0e1e24` | `#e0f2fe` | `#f59e0b` |
| `manguebeat` | Manguebeat | Bioma | `#0c1310` | `#161f19` | `#f5f0e4` | `#f2b705` |
| `claro` | Claro | Base | `#FFF5EE` | `#FFFFFF` | `#111111` | `#FFD400` |
| `escuro` | Escuro | Base | `#141210` | `#1D1A17` | `#FFF5EE` | `#FFD400` |
| `alto` | Alto contraste | Base | `#000000` | `#000000` | `#FFFFFF` | `#FFFF00` |

O alto contraste usa o atributo existente `data-contraste="alto"` (não `data-tema="alto"`); os demais usam `html[data-tema="<id>"]`. A preferência fica em `localStorage` (`applivre-soberania:tema` e `applivre-soberania:contraste`) e é compartilhada por todas as páginas, barra de acessibilidade, widget, Rádio e home SPA.

## Onde cada coisa mora

- `fonte/temas-dados.mjs` — catálogo das paletas e funções de luminância/contraste WCAG.
- `fonte/modelo.html` — estrutura da página `/temas/` com seletor, `aria-pressed`, status ao vivo e bloco de acessibilidade.
- `fonte/gerar.mjs` — gera `temas/index.html` autocontido (CSS/JS inline + widget global). Mede os contrastes e falha se texto/superfície, texto suave, foco ou destaque ficarem abaixo do piso.
- `soberania/fonte/soberania.css` — blocos `html[data-tema="<id>"]` com os tokens `--bg`, `--ink`, `--superficie`, `--superficie-2`, `--texto-suave`, `--amarelo`, `--amarelo-seguro`, `--sombra`, `--foco`, `--tema-primario`, `--tema-primario-ink`; `--amarelo` é o amarelo/dourado de destaque do bioma. Estilos de `.temas-*`, `.tema-card` e `.tema-preview`; `@media` para 2 e 1 coluna.
- `assistente/fonte/widget.css` — tokens `--aa-t-*` por tema para o widget, o Rádio (`--ar-*`), a home SPA (Tailwind compilado) e a seção “Rede AppLivre”.
- `assistente/fonte/widget.js` — a barra de acessibilidade da home aceita os temas; comandos do chat entendem `tema claro`, `tema escuro`, `tema pequi`, `tema cerrado`, `tema mata atlântica`, `tema caatinga`, `tema pantanal` e `tema manguebeat`.
- `soberania/fonte/soberania.js` e `criacao/fonte/criacao.js` — `TEMAS_VISUAIS` + `aplicarTema`/`temaAtual` reconhecem os biomas.
- Pré-pintura (anti-flash) nas páginas estáticas e na home — lista `TEMAS` com os oito ids de `data-tema` (o alto contraste é `data-contraste`).
- `ia/fonte/gerar.mjs` — inclui `/temas/` no sitemap, no `llms.txt` e no `llms-full.txt` (via base de conhecimento).

## Medições e regras

- Contraste medido pela fórmula de luminância relativa do WCAG 2.x; não estimar.
- Pisos no gerador: texto/superfície e texto suave ≥ 4,5:1 (≥ 7:1 no alto contraste); anel de foco ≥ 3:1; destaque com tinta ≥ 4,5:1. Os números exibidos nos cartões vêm do mesmo cálculo.
- Nada de emoji como ícone na interface: amostras de cor são quadradinhos + nomes; ícones de interface são Pixelarticons.
- Para adicionar ou mudar um tema: editar `fonte/temas-dados.mjs`, bloco no `soberania.css`, tokens `--aa-t-*` no `widget.css`, listas `TEMAS` nos scripts/pré-pintura e rodar `node temas/fonte/gerar.mjs`.
- Verificação: abrir `/temas/`, testar os 9 botões, conferir `localStorage`, recarregar e navegar para outra página; rodar axe-core na página em todos os temas (0 violações) e conferir 320 px sem rolagem lateral.
