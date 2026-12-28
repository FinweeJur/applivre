# Assistente AppLivre + Rádio AppLivre

Adiciona ao AppLivre um chatbot global (inspirado no Seu Nonô do Controle Popular) e um player de rádio flutuante.

## Arquivos

- `fonte/gerar-conhecimento.mjs` — monta a base de conhecimento do site em `fonte/conhecimento.json` (1.144 trechos): catálogo de 312 aplicativos, 6 kits, 23 receitas de usos, guia de Criação (94 ferramentas + 27 APIs + stack + legendas), SoberanIA TecnologIA BR (89 projetos, 3 eixos, 4 documentos com transcrição integral e WAICO), funcionalidades do site e 52 estações de rádio.
- `fonte/rag.mjs` + `fonte/rag.test.mjs` — busca determinística pura (tokens com IDF, aliases do domínio e intenções fixas para as páginas do site), sem rede nem LLM; o `gerar-worker.mjs` embute o `rag.mjs` no `_worker.js`. Teste: `node --test assistente/fonte/rag.test.mjs`.
- `fonte/worker-template.js` + `fonte/gerar-worker.mjs` — geram `_worker.js` (Cloudflare Pages Advanced Mode), que serve os arquivos estáticos e a rota `POST /api/chat`.
  - Fallback de modelos: `Ling-2.6-flash` (Ling, primeiro) → `Ling-2.6-1T` → `Ring-2.6-1T` → `deepseek-v4-flash` (DeepSeek) → `sabiazinho-4` (Maritaca) → **`glm-4.5-flash` (GLM-4.5 Flash grátis, Z.ai/BigModel)**, com suporte à chave genérica `AI_API_KEY` + `AI_BASE_URL` + `AI_MODEL`. A chave `AI_API_KEY_LING` foi copiada do `.env.local` do Controle Popular e a `AI_API_KEY_GLM` da variável `ZAI_API_KEY` do ambiente; ambas ficam no `.env` local e nos segredos do Cloudflare Pages (o worker também aceita `ZAI_API_KEY` como alternativa). Se todos os modelos de um provedor retornarem “model is offline”, o provedor fica em cooldown de 5 minutos antes de ser tentado de novo (evita latência repetida; a DeepSeek assume a resposta).
  - Prompt com revisão obrigatória de citações e fatos, links visíveis, português do Brasil sempre, tom educado/proativo, linguagem acessível com explicação de termos técnicos e emojis moderados. Se a resposta vier sem citações válidas, não há nova tentativa por prompt: cai na resposta local determinística.
  - RAG determinístico por palavras-chave sobre a base local; se todos os modelos falharem ou não houver chaves, responde com os trechos encontrados e seus links (`semIa: true`, sem inventar).
  - Rate limit simples por IP (20 perguntas/min por isolate), pergunta limitada a 500 caracteres.
- `fonte/widget.css`, `fonte/widget.js`, `fonte/widget.mjs` — widget global autocontido:
  - **Assistente**: botão flutuante, painel com 9 perguntas pré-sugeridas, histórico, citações `[n]` clicáveis, fontes expansíveis, botão Ouvir resposta (speechSynthesis), Copiar resposta e comandos de acessibilidade pelo chat (alto contraste, tema, tamanho do texto, leitura fácil, pausar animações, VLibras, ouvir página e resetar).
  - **Rádio**: botão flutuante acima do chat, 52 estações do acervo do Controle Popular (streams HTTPS conferidos em 03/10/2026; MP3/AAC/OGG nativos e HLS via hls.js sob demanda). O painel reproduz o índice do player do Controle Popular: lista agrupada por categoria (Pública federal, Universitária, Comunitária, Popular), ordenada por região/estado/nome, com efeito de proximidade (barra de acento e deslize), hover e dica (hover tip) com a descrição após 1 s, play/pause, estação anterior/próxima, botão de mudo e medidor de volume vertical de líquido (arraste ou setas do teclado), com preferências em `localStorage`. Sem filtros por chips nem busca; sem autoplay. Timeout de 12 s mostra erro amigável se a estação não responder. Cores seguem a paleta do AppLivre (creme, tinta, amarelo; claro/escuro/alto contraste), com ícones Pixelarticons e fontes do AppLivre (Archivo, Silkscreen e IBM Plex Mono).
  - **Rádio contínuo entre páginas**: links internos são carregados num iframe em tela cheia sobre a página atual (o widget e o `<audio>` ficam vivos no documento superior); a URL do topo é atualizada por `history.pushState`, voltar/avançar restaura a página e o iframe é removido ao voltar para a página inicial. A barra de acessibilidade da home SPA é injetada pelo widget (mesmos botões, preferências e atalhos do chat das páginas estáticas), logo abaixo da navbar; nas páginas estáticas a barra fica dentro do bloco fixo do topo, depois do cabeçalho.
  - Ícones Pixelarticons (MIT) em máscaras inline; visual AppLivre; acessibilidade (foco visível, Esc, rótulos, `aria-live`, alvo de toque); fecha o chatbot antigo da home via CSS (`[aria-label="Abrir chat"]`).
- `fonte/estacoes.mjs` — estações copiadas de `controle-popular/apps/web/lib/radio/estacoes.ts`.
- `fonte/dados-home.json` — snapshot do catálogo (312 apps), kits e usos extraído da home.
- `fonte/pixelarticons-widget.json` — ícones Pixelarticons usados no widget.

## Gerar

```bash
node assistente/fonte/gerar-conhecimento.mjs
node assistente/fonte/gerar-worker.mjs
node criacao/fonte/extrair-guia.mjs # se o guia mudar
node criacao/fonte/gerar.mjs
node soberania/fonte/gerar.mjs
node criacao/fonte/gerar.mjs --home "C:/Users/teste/AppData/Local/Temp/opencode/applivre-dist/index.html"
node ia/fonte/gerar.mjs --dist "C:/Users/teste/AppData/Local/Temp/opencode/applivre-dist"
```

O widget é injetado automaticamente nos geradores de Criação e SoberanIA e no patch `--home` (marcadores `<!-- AA-WIDGET-INICIO -->` / `<!-- AA-WIDGET-FIM -->`). O `_worker.js` deve ser copiado para a raiz do diretório de deploy.

## Segredos e deploy

`.env` e `.dev.vars` são ignorados pelo git. Use `.env.example` como modelo.

```bash
npx wrangler@4.86.0 pages secret put AI_API_KEY_DEEPSEEK --project-name applivre
npx wrangler@4.86.0 pages secret put AI_API_KEY_MARITACA --project-name applivre
```

Em produção, o `wrangler pages deploy applivre-dist --project-name applivre --branch main` publica `_worker.js` junto com os estáticos. Para testar localmente: `wrangler pages dev applivre-dist --port 8788 --compatibility-date=2026-05-03` com `.dev.vars` na pasta de execução.

## Observações

- A chave da Maritaca presente no ambiente local respondeu `insufficient_funds` em 18/12/2026; o fallback local entra em ação se a DeepSeek também falhar.
- O endpoint `GET /api/chat` informa os provedores disponíveis (sem expor chaves) e o tamanho da base.
- Alertas de gasto: cada pergunta usa um provedor de IA; o uso é o mesmo modelo barato do Controle Popular.
