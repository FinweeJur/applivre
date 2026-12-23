# Leitura por IA, robots.txt e Licença AGLP

Arquivos que facilitam a leitura do AppLivre por buscadores, agentes e sistemas de IA, e que deixam explícitas as regras de coleta e a licença do site.

## Arquivos gerados na raiz

- `robots.txt` — regras de rastreamento com `Content-Signal: search=yes, ai-input=yes, ai-train=yes`; libera o conteúdo público (`Allow: /`), bloqueia apenas `/api/`, permite explicitamente buscadores e agentes de IA e aponta o `sitemap.xml`. Também registra a coleta ética (User-Agent honesto, 1–2 s entre requisições) e a Licença AGLP.
- `sitemap.xml` — URLs públicas do site (home SPA, Criação, SoberanIA, eixos, documentos, WAICO, Sobre e Licença).
- `llms.txt` — resumo curado no formato [llms.txt](https://llmstxt.org/): visão geral, páginas principais, SoberanIA, rádio, fontes para IA e regras de coleta/licença.
- `llms-full.txt` — conteúdo completo em Markdown gerado a partir de `assistente/fonte/conhecimento.json` (catálogo, kits, usos, guia de Criação, SoberanIA, documentos em texto integral e rádio).
- `licenca/index.html` — página autocontida da Licença AGLP e do uso por IA (mesmo design system, barra de acessibilidade, temas e widget do AppLivre).
- `_headers` — cabeçalhos do Cloudflare Pages: `Link` para `llms.txt`, `llms-full.txt` e licença; `Content-Type` e CORS para os arquivos de leitura por IA.
- `LICENSE` — texto integral da Licença AGLP v1.0 (português e resumo em inglês).

## Fontes e regeneração

O gerador lê `assistente/fonte/conhecimento.json` (rode `node assistente/fonte/gerar-conhecimento.mjs` antes se a base mudou) e o modelo `licenca-modelo.html`, reaproveitando `soberania/fonte/soberania.css`, `soberania/fonte/soberania.js` e o widget global.

```bash
node assistente/fonte/gerar-conhecimento.mjs
node assistente/fonte/gerar-worker.mjs
node ia/fonte/gerar.mjs --dist "C:/Users/teste/AppData/Local/Temp/opencode/applivre-dist"
```

Com `--dist`, o gerador copia `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `_headers`, `LICENSE`, `licenca/index.html` e `conhecimento.json` para a pasta de deploy e aplica o patch idempotente de `<link rel="license">` / `llms.txt` / JSON-LD no `<head>` da home inline. Sem `--dist`, ele apenas grava os arquivos versionados na raiz do repositório.

## Licença AGLP — resumo

- **Permitido:** ler, acessar, indexar, resumir, citar e usar o AppLivre para fins pessoais ou comerciais, inclusive por IA, com atribuição ao AppLivre e link para `/licenca/`.
- **Coleta ética:** respeitar `robots.txt`, User-Agent honesto, 1–2 s entre requisições por host, sem burlar autenticação, CAPTCHA, limites ou bloqueios.
- **Vedado:** vender, revender, sublicenciar ou redistribuir comercialmente o site, o conteúdo, `/conhecimento.json`, `/llms-full.txt` ou obras derivadas substanciais sem autorização prévia por escrito.
- **Terceiros:** ferramentas catalogadas, marcas, logos e documentos oficiais mantêm suas próprias licenças.

O texto completo fica em `LICENSE` e em `https://applivre-br.pages.dev/licenca/`.
