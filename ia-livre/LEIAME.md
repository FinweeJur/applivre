# Kits de IA livre (`/ia-livre/`)

Seção estática do AppLivre com kits de automação por inteligência artificial de código aberto para ONGs e pequenas empresas, pensados para rodar em computador comum e com privacidade desde a concepção.

## O que a página traz

- **17 kits** (5 para ONGs, 12 para pequenas empresas), cada um com: para quem, dor que resolve, ferramentas abertas, receita de 3 a 5 passos, máquina mínima e **semáforo de privacidade** (Verde: pode usar API externa · Amarelo: só sai texto anonimizado · Vermelho: só local).
- Busca, filtros por setor e por privacidade (salvos em `localStorage`, chave `applivre-ia-livre:filtros`) e botão **Copiar em Markdown** por kit. Os cartões vêm renderizados no HTML, então a página funciona sem JavaScript.
- Base comum de ferramentas, mapa em seis camadas (inferência, modelos leves, português, ajuste fino, agentes, RAG e avaliação).
- **RIS-Kernel** (Facom-UFU): contexto longo só em CPU, com os resultados publicados pelos autores.
- Escada para criar modelos próprios, receita mínima de fine-tuning e dicas para acelerar a pesquisa.
- Técnicas para pouco hardware (quantização, QLoRA, MoE, offload, atenção eficiente) e tabela de memória aproximada.
- Arquitetura **local por padrão, nuvem por escolha**: gateway LiteLLM, anonimização com Presidio, modelos locais e APIs externas opcionais com chave; regras de roteamento e boas práticas de LGPD.
- Plano de 24 semanas em sete fases, riscos e saídas, e fontes consultadas.

## Onde cada coisa mora

- `fonte/dados.mjs` — todo o conteúdo (kits, ferramentas, fases, fontes). **Edite aqui.**
- `fonte/modelo.html` — cabeçalho, menu, barra de acessibilidade, Rede AppLivre e rodapé, no mesmo padrão de `/temas/`.
- `fonte/ia-livre.css` — complemento ao design system (`soberania/fonte/soberania.css`), só com os tokens do tema; funciona nos nove temas e no alto contraste.
- `fonte/ia-livre.js` — busca, filtros e cópia em Markdown.
- `fonte/gerar.mjs` — gera `index.html` autocontido (CSS e JS inline + widget global) e valida os dados (ids únicos, setor, privacidade, 3 a 5 passos por receita).

## Integração

- `ia/fonte/gerar.mjs`: `/ia-livre/` no `sitemap.xml`, no `llms.txt`, no `noscript` e na lista de links da home (`--home`) e na cópia para deploy (`--dist`).
- `assistente/fonte/gerar-conhecimento.mjs`: uma página-resumo, um trecho do RIS-Kernel e um trecho por kit (tipo `kit-ia`) na base do Assistente, que também alimenta o `llms-full.txt`.

## Como regenerar

```bash
node ia-livre/fonte/gerar.mjs
node assistente/fonte/gerar-conhecimento.mjs
node assistente/fonte/gerar-worker.mjs
node ia/fonte/gerar.mjs
```

## Pendências

- O menu da home SPA (`/assets/index.js`) não está neste repositório: o link **IA livre** precisa ser adicionado lá. As páginas `/criacao/`, `/soberania/`, `/temas/` e `/licenca/` também podem ganhar o item no menu.
- Os números do RIS-Kernel são dos autores; reproduza antes de citar como resultado próprio.
- Nada de emoji como ícone de interface, como no resto do site.
