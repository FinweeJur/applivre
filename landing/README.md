# Landing de apresentação do AppLivre

Página estática de apresentação/portfólio do AppLivre, com conteúdo extraído
do próprio repositório (`README`, `criacao/LEIAME.md`, `soberania/LEIAME.md`,
`assistente/LEIAME.md`) e prints das páginas existentes.

## Rodar localmente

```powershell
cd X:\DevCoder\applivre\landing
python -m http.server 8080
# abra http://localhost:8080
```

Ou abra `index.html` direto no navegador (os links externos apontam para
`https://applivre.pages.dev/`).

## Arquivos

- `index.html` — conteúdo e estrutura semântica.
- `assets/landing.css` — identidade AppLivre (creme `#FFF5EE`, tinta `#111`,
  amarelo `#FFD400`, bordas duras, tipografia Archivo/Silkscreen/Instrument
  Serif/IBM Plex Mono) e layout responsivo.
- `assets/landing.js` — canvas de fundo do hero, contadores acessíveis e
  vitrine presa ao scroll (só desktop, sem `prefers-reduced-motion`).
- `assets/motion.css` + `assets/motion.js` — kit da skill `animacoes-site`
  (reveals, stagger, parallax, tilt, botão magnético).
- `assets/applivre-*.png` — prints das páginas Catálogo, Criação e Soberania.

## Movimento usado (referências do curso Upward)

1. **Background animado** (aula 25): grade de pixels em canvas no hero, leve,
   pausada quando fora da tela e desligada em reduced motion/mobile pequeno.
2. **Reveals + stagger** (aulas 15/21): títulos, cards e números entram com
   fade/translate curto via `IntersectionObserver`.
3. **Tilt + botão magnético** (aula 27): cards das três frentes inclinam no
   máximo 3° no ponteiro fino; CTA principal segue de leve o cursor.
4. **Interação com scroll** (aulas 13/26): vitrine de 3 telas com container
   sticky e barra de progresso; no celular e em reduced motion as 3 telas
   ficam empilhadas e legíveis.
5. **Contadores** de números do acervo ao entrar na viewport.

Sem scroll-jacking; a página funciona sem JavaScript e com
`prefers-reduced-motion: reduce`.

## Conteúdo (fonte: repositório AppLivre)

- 312 apps gratuitos/open source, 6 kits, 23 receitas de uso, 52 estações de rádio.
- Criação: 94 ferramentas em 15 categorias, 27 APIs públicas em 7 grupos.
- Soberania Tecnológica BR: 89 projetos, 3 eixos, 4 documentos com transcrição.
- Acessibilidade: temas, leitura em voz alta, leitura fácil, VLibras, 320/390/1440 px.

## Status

Landing de apresentação pronta para revisão; **não publicada** e não integrada
ao menu da home atual. Deploy só depois de OK explícito.
