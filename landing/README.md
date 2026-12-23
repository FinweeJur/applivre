# Home e landing do AppLivre

A landing virou a página inicial do AppLivre (`X:\DevCoder\applivre\index.html`).
Ela tem hero com partículas reativas ao mouse, catálogo filtrável na própria
página, sete seções em destaque (Criação, IA livre, SoberanIA TecnologIA BR,
Temas, Rádio AppLivre, Assistente AppLivre e GambIArra), números do acervo e
vitrine com interação ao rolar. Os botões têm hover e efeito magnético.
A seção **GambIArra** fica em `/gambiarra/`, com 33 fichas de tecnologias
sociais, 7 guias práticos, linha do tempo, avisos de segurança e fontes.

O catálogo interativo antigo foi preservado em `catalogo/index.html`.
`/catalogo` agora redireciona para a seção `#catalogo` da home; `/kit` e
`/usos` ainda apontam para `catalogo/index.html` no Cloudflare Pages
(e o servidor local faz o mesmo).

## Ver no seu computador (jeito fácil)

1. Abra a pasta `X:\DevCoder\applivre\landing`.
2. Clique duas vezes em **ver-local.bat**.
3. A página abre em `http://localhost:8080` (catálogo na própria página).

Para parar, feche a janela preta. O comando por trás é:
`python landing/servidor-local.py 8080` rodando na raiz do repositório.

## Publicar (colocar no ar) — guia em português simples

Leia **`COMO_PUBLICAR.md`**. Resumo: use uma pasta limpa (sem `.env`, `.git`)
e publique com Wrangler no projeto Cloudflare Pages `applivre-br`.

## Arquivos

- `index.html` (raiz) — home integrada e autocontida (CSS, JS, catálogo,
  imagens e widget de rádio/chat inline).
- `catalogo/index.html` — catálogo interativo original preservado.
- `_redirects` — `/catalogo` redireciona para `/#catalogo`; `/kit` e `/usos`
  vão para `catalogo/index.html`.
- `landing/index.html` + `landing/assets/` — fonte da landing, CSS/JS, prints
  e kit de animação da skill `animacoes-site`.
- `landing/ver-local.bat` + `landing/servidor-local.py` — prévia local.
- `landing/COMO_PUBLICAR.md` — guia de publicação em linguagem simples.

## Movimento usado (referências do curso Upward)

1. Fundo em canvas no hero (background animado).
2. Reveals, stagger e entrada de títulos (aulas 15/21).
3. Tilt nos cards e botão magnético (aula 27).
4. Vitrine presa ao scroll com 4 telas (aulas 13/26).
5. Contadores dos números do acervo.
6. Tudo desliga em `prefers-reduced-motion`; no celular as 4 telas ficam empilhadas.

## Conteúdo (fonte: repositório AppLivre, commit 78f9f6c)

- 312 aplicativos, 6 kits sugeridos, 23 receitas de uso, 52 estações de rádio.
- Criação: 94 ferramentas em 15 categorias, 27 conexões públicas com outros sistemas em 7 grupos.
- IA livre: 17 kits (5 para ONGs, 12 para pequenas empresas), semáforo de privacidade e RIS-Kernel.
- SoberanIA TecnologIA BR: 89 projetos, 3 eixos, 4 documentos com transcrição integral.
- Acessibilidade: temas, leitura em voz alta, leitura fácil, VLibras, 320/390/1440 px.

## Status

Home integrada e **publicada** em `https://applivre-br.pages.dev/` em 22/12/2026
(Cloudflare Pages, projeto `applivre-br`, branch `main`; deployment
`https://cbc8a36a.applivre-br.pages.dev`). O endereço antigo
`https://applivre.pages.dev/` responde 302 e redireciona para o novo,
preservando o caminho e a consulta. Testada em produção: `/`, `/catalogo`,
`/kit`, `/usos`, `/ia-livre/`, `/soberania/` e as páginas antigas de SoberanIA
respondem 200. A navegação em iframe das páginas antigas foi desativada e
`/kit` e `/usos` voltaram a abrir o catálogo interativo.
