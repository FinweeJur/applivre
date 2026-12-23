import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EIXOS, DOCUMENTOS } from './paginas-dados.mjs';
import { injetarWidget } from '../../assistente/fonte/widget.mjs';

const fonte = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(fonte, '..');
const css = fs.readFileSync(path.join(fonte, 'soberania.css'), 'utf8');
const dados = fs.readFileSync(path.join(fonte, 'dados.js'), 'utf8');
const js = fs.readFileSync(path.join(fonte, 'soberania.js'), 'utf8');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inlineCssJs(html, corpoJs) {
  const alvoCss = /<link rel="stylesheet" href="\/soberania\/soberania\.css\?v=[^"]*">/;
  if (!alvoCss.test(html)) throw new Error('Tag do CSS não encontrada.');
  html = html.replace(alvoCss, () => '<style>\n' + css + '\n</style>');
  const alvoJs = /<script src="\/soberania\/soberania\.js\?v=[^"]*"><\/script>/;
  if (!alvoJs.test(html)) throw new Error('Tag do JS não encontrada.');
  const inline = '<script>\n' + corpoJs.replace(/<\/script/gi, '<\\/script') + '\n</script>';
  // Usa função como replacement para preservar sequências como $$ do JavaScript.
  html = html.replace(alvoJs, () => inline);
  return injetarWidget(html.replace(/\n{3,}/g, '\n\n'));
}

function montar({ modelo, saida, incluirDados }) {
  let html = fs.readFileSync(path.join(fonte, modelo), 'utf8');
  let corpo = js;
  if (incluirDados) {
    const alvoDados = /<script src="\/soberania\/dados\.js\?v=[^"]*"><\/script>/;
    if (!alvoDados.test(html)) throw new Error('Tag dos dados não encontrada em ' + modelo + '.');
    corpo = dados + '\n' + js;
    html = html.replace(alvoDados, () => '');
  }
  html = inlineCssJs(html, corpo);
  escrever(saida, html);
}

function escrever(saida, html) {
  const destino = path.join(raiz, saida);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, html, 'utf8');
  console.log(saida + ' gerado:', Buffer.byteLength(html), 'bytes');
}

const TEMAS = [
  ['visao', '/soberania/', 'Visão geral'],
  ['eixo1', '/soberania/eixos/politicas-ia/', 'Políticas de IA'],
  ['eixo2', '/soberania/eixos/infraestrutura/', 'Infraestrutura'],
  ['eixo3', '/soberania/eixos/educacao-publica/', 'TecnologIA da educação pública'],
  ['leis', '/soberania/#documentos', 'Normas e projetos de lei'],
  ['sobre', '/soberania/sobre/', 'Sobre o portal']
];

function navTemas(ativo) {
  const itens = TEMAS.map(([chave, url, rotulo]) =>
    `<a href="${url}"${chave === ativo ? ' aria-current="page"' : ''}>${rotulo}</a>`
  ).join('\n      ');
  return `<nav class="temas-nav" aria-label="Temas da SoberanIA TecnologIA">
  <div class="wrap temas-nav__inner">
      ${itens}
  </div>
</nav>`;
}

const BARRA_A11Y = `<a class="pular" href="#conteudo">Pular para o conteúdo</a>

<p id="aviso-a11y" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p>`;

const PREF_SCRIPT = `<script>
(function () {
  try {
    var r = document.documentElement;
    var t = localStorage.getItem('applivre-soberania:tema');
    if (['claro','escuro','pequi','cerrado','mata-atlantica','caatinga','pantanal','manguebeat'].indexOf(t) < 0) t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
    r.setAttribute('data-tema', t);
    if (localStorage.getItem('applivre-soberania:contraste') === '1') r.setAttribute('data-contraste', 'alto');
    if (localStorage.getItem('applivre-soberania:leitura') === '1') r.setAttribute('data-leitura', 'facil');
    if (localStorage.getItem('applivre-soberania:movimento') === 'off') r.setAttribute('data-movimento', 'off');
    var e = parseFloat(localStorage.getItem('applivre-soberania:escala'));
    if (e >= 0.9 && e <= 1.5) r.style.setProperty('--escala-texto', String(e));
  } catch (err) {}
})();
</script>`;

const REDE_APPLIVRE = `<!-- REDE-APPLIVRE-INICIO -->
<section class="wrap rede-applivre" aria-labelledby="rede-applivre-titulo">
  <div class="rede-applivre__cab">
    <span class="kicker">Rede AppLivre</span>
    <h2 class="titulo-bloco" id="rede-applivre-titulo">Continue explorando</h2>
    <p class="rede-applivre__intro">Os guias, o portal de soberania e a licença se conectam: ferramenta aberta, política pública e uso ético andam juntos.</p>
  </div>
  <div class="rede-applivre__grade">
    <a class="rede-card" href="/criacao/">
      <span class="rede-card__selo"><span class="icone-px icone-px--pincel" aria-hidden="true"></span> Guia de design</span>
      <strong>Criação de sites e apps</strong>
      <p>94 ferramentas gratuitas e 27 APIs públicas, stack mínimo e guia de design em linguagem simples para montar seu site ou app sem pagar caro.</p>
      <ul class="rede-card__itens"><li>94 ferramentas</li><li>27 APIs</li><li>Stack mínimo</li></ul>
      <span class="rede-card__acao">Abrir guia <span class="icone-px icone-px--proximo" aria-hidden="true"></span></span>
    </a>
    <a class="rede-card" href="/licenca/">
      <span class="rede-card__selo"><span class="icone-px icone-px--info" aria-hidden="true"></span> Licença e IA</span>
      <strong>Licença AGLP e uso por IA</strong>
      <p>Uso pessoal ou comercial com atribuição; redistribuição comercial vedada. Fontes prontas para IA: llms.txt, llms-full.txt, robots.txt e sitemap.</p>
      <ul class="rede-card__itens"><li>/llms.txt</li><li>/robots.txt</li><li>Uso ético</li></ul>
      <span class="rede-card__acao">Ver licença e regras <span class="icone-px icone-px--proximo" aria-hidden="true"></span></span>
    </a>
    <a class="rede-card" href="/catalogo">
      <span class="rede-card__selo"><span class="icone-px icone-px--busca" aria-hidden="true"></span> Catálogo e rádio</span>
      <strong>Catálogo, kits e rádio</strong>
      <p>312 ferramentas gratuitas e open source, 6 kits, 23 receitas de usos e o Rádio AppLivre com 52 estações para ouvir enquanto navega.</p>
      <ul class="rede-card__itens"><li>312 ferramentas</li><li>6 kits</li><li>52 rádios</li></ul>
      <span class="rede-card__acao">Ir ao catálogo <span class="icone-px icone-px--proximo" aria-hidden="true"></span></span>
    </a>
  </div>
  <p class="rede-applivre__dica">O Rádio AppLivre e o Assistente AppLivre ficam nos botões flutuantes do canto inferior direito, em qualquer página.</p>
</section>
<!-- REDE-APPLIVRE-FIM -->
`;

function paginaShell({ titulo, descricao, ativo, conteudo, caminho = '/' }) {
  const urlPagina = 'https://applivre-br.pages.dev' + caminho;
  const tituloCompleto = `${titulo} — SoberanIA TecnologIA BR — AppLivre`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: tituloCompleto,
    description: descricao,
    url: urlPagina,
    inLanguage: 'pt-BR',
    license: 'https://applivre-br.pages.dev/licenca/',
    isPartOf: { '@type': 'WebSite', name: 'AppLivre', url: 'https://applivre-br.pages.dev/' }
  }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="${esc(descricao)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#FFD400">
<link rel="canonical" href="${urlPagina}">
<meta property="og:type" content="article">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="AppLivre">
<meta property="og:title" content="${esc(tituloCompleto)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${urlPagina}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(tituloCompleto)}">
<meta name="twitter:description" content="${esc(descricao)}">
<link rel="license" href="/licenca/">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Resumo do AppLivre para IA">
<link rel="alternate" type="text/plain" href="/llms-full.txt" title="Conteúdo completo do AppLivre para IA">
<title>${esc(tituloCompleto)}</title>
<script type="application/ld+json">${jsonLd}</script>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23FFF5EE'/%3E%3Crect x='4' y='4' width='24' height='24' fill='%23FFD400' stroke='%23111' stroke-width='3'/%3E%3Crect x='11' y='11' width='10' height='10' fill='%23111'/%3E%3C/svg%3E">
${PREF_SCRIPT}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400..900&family=Instrument+Serif:ital@0;1&family=Silkscreen:wght@400;700&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/soberania/soberania.css?v=20261217">
</head>
<body>

${BARRA_A11Y}

<div class="topo-fixo">
<header class="cabecalho">
  <div class="wrap cabecalho__inner">
    <a class="logo" href="/" aria-label="AppLivre — página inicial">AppLivre<span aria-hidden="true">_</span></a>
    <nav class="nav" aria-label="Principal">
      <a href="/">Início</a>
      <a href="/catalogo">Catálogo</a>
      <a href="/kit">Kit sugerido</a>
      <a href="/usos">Usos</a>
      <a href="/criacao/">Criação</a>
      <a href="/soberania/" aria-current="page">SoberanIA</a>
      <a href="/criacao/#temas">Temas</a>
    </nav>
  </div>
</header>

<aside class="barra-a11y" aria-label="Ferramentas de acessibilidade">
  <div class="wrap barra-a11y__inner">
    <span class="barra-a11y__rotulo" aria-hidden="true">Acessibilidade</span>
    <div class="barra-a11y__botoes">
      <button type="button" id="btn-fonte-menos">A−<span class="sr-only"> Diminuir tamanho do texto</span></button>
      <output id="escala-valor" class="barra-a11y__escala" aria-label="Tamanho atual do texto">100%</output>
      <button type="button" id="btn-fonte-mais">A+<span class="sr-only"> Aumentar tamanho do texto</span></button>
      <button type="button" id="btn-contraste" aria-pressed="false">Alto contraste</button>
      <button type="button" id="btn-tema" aria-pressed="false">Tema escuro</button>
      <button type="button" id="btn-leitura" aria-pressed="false">Leitura fácil</button>
      <button type="button" id="btn-ouvir" aria-pressed="false">Ouvir página</button>
      <button type="button" id="btn-parar" hidden>Parar leitura</button>
      <button type="button" id="btn-movimento" aria-pressed="false">Pausar animações</button>
      <button type="button" id="btn-libras" aria-pressed="false">Ativar VLibras</button>
      <span id="nota-voz" class="barra-a11y__nota" hidden>Leitura em voz alta indisponível neste navegador.</span>
    </div>
  </div>
</aside>

${navTemas(ativo)}
</div>

<main id="conteudo" class="wrap principal principal--waico" tabindex="-1">
${conteudo}
</main>

${REDE_APPLIVRE}

<footer class="rodape">
  <div class="wrap">
    <div class="rodape__base">
      <p>AppLivre — ferramentas gratuitas e de código aberto, em português.</p>
      <nav aria-label="Navegação do rodapé">
        <a href="/">Início</a>
        <a href="/catalogo">Catálogo</a>
        <a href="/criacao/">Criação</a>
        <a href="/soberania/">SoberanIA</a>
      <a href="/criacao/#temas">Temas</a>
        <a href="/soberania/sobre/">Sobre o portal</a>
        <a href="/licenca/">Licença e uso por IA</a>
        <a href="#conteudo">Voltar ao topo</a>
      </nav>
    </div>
  </div>
</footer>

<script src="/soberania/soberania.js?v=20261217"></script>
</body>
</html>
`;
}

function tag(texto, classe = '') {
  return `<span class="tag${classe ? ' ' + classe : ''}">${esc(texto)}</span>`;
}

function linkExterno(url, rotulo, classe = 'link-ref') {
  const externo = /^https?:/i.test(url);
  return `<a class="${classe}" href="${esc(url)}"${externo ? ' target="_blank" rel="noopener noreferrer"' : ''}>${rotulo}${externo ? '<span class="sr-only"> (abre em nova aba)</span>' : ''}</a>`;
}

function renderEixo(e) {
  const cats = e.categorias.map((cat, ci) => {
    const cards = cat.itens.map((it) => `<article class="ia-card">
          <div class="ia-card__topo">${(it.tags || []).map((t) => tag(t)).join('')}</div>
          <h3>${linkExterno(it.url, esc(it.nome))}</h3>
          <p>${esc(it.texto)}</p>
          ${it.veja ? `<p class="ia-card__veja"><strong>Veja também:</strong> ${linkExterno(it.veja.url, esc(it.veja.rotulo))}</p>` : ''}
          <p class="ia-card__meta">${esc(it.meta)}</p>
        </article>`).join('\n        ');
    return `<section class="secao" aria-labelledby="cat-${e.slug}-${ci + 1}">
      <span class="kicker">Categoria ${String(ci + 1).padStart(2, '0')}</span>
      <h2 class="titulo-secao" id="cat-${e.slug}-${ci + 1}">${esc(cat.titulo)}</h2>
      <div class="ia-cards">
        ${cards}
      </div>
    </section>`;
  }).join('\n\n  ');

  const conteudo = `  <p class="waico__trilha"><a class="link-ref" href="/soberania/"><span class="icone-px icone-px--voltar" aria-hidden="true"></span> SoberanIA TecnologIA BR</a> <span aria-hidden="true">/</span> Temas <span aria-hidden="true">/</span> ${esc(e.titulo)}</p>

  <header class="pagina-hero">
    <p class="selo"><span class="pulso" aria-hidden="true"></span> Eixo temático</p>
    <span class="kicker">${esc(e.kicker)}</span>
    <h1 class="pagina-hero__titulo">${esc(e.titulo)}</h1>
    <p class="waico__linha">${esc(e.subtitulo)}</p>
    <ul class="waico__meta" aria-label="Informações da página">
      ${(e.meta || []).map((m, i) => `<li class="selo-tag${i === 0 ? ' selo-tag--forte' : ''}">${esc(m)}</li>`).join('\n      ')}
    </ul>
  </header>

  ${cats}

  <p class="nota-fonte">Curadoria: cada item aponta para a fonte oficial ou para a página própria do documento. Estágios, valores e links mudam: confira sempre a fonte antes de reutilizar. <a class="link-ref" href="/soberania/#paineis">Voltar aos painéis temáticos</a>.</p>`;

  return paginaShell({
    titulo: e.titulo,
    descricao: `${e.titulo} — ${e.subtitulo}`,
    ativo: e.navKey,
    conteudo,
    caminho: `/soberania/eixos/${e.slug}/`
  });
}

function renderDoc(d) {
  const links = d.links.map((l) =>
    `<li><a class="btn-link" href="${esc(l.url)}"${/^https?:/i.test(l.url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(l.rotulo)}${/^https?:/i.test(l.url) ? '<span class="sr-only"> (abre em nova aba)</span>' : ''}</a></li>`
  ).join('\n      ');
  const cards = d.cards.map((c) => `<article>
        <h3>${esc(c.titulo)}</h3>
        <p>${esc(c.texto)}</p>
      </article>`).join('\n      ');
  const secoes = (d.secoes || []).map((s, si) => {
    const sid = s.id || `sec-${d.slug}-${si + 1}`;
    let corpo;
    if (s.html) {
      corpo = s.html;
    } else {
      const itens = (s.itens || []).map((it) => `<article class="ia-card">
          <h3>${it.url ? linkExterno(it.url, esc(it.titulo)) : esc(it.titulo)}</h3>
          <p>${esc(it.texto)}</p>
        </article>`).join('\n        ');
      corpo = `<div class="ia-cards">
        ${itens}
      </div>`;
    }
    return `<section class="secao" aria-labelledby="${sid}">
      <span class="kicker">${esc(s.kicker || 'Detalhes')}</span>
      <h2 class="titulo-secao" id="${sid}">${esc(s.titulo)}</h2>
      ${corpo}
    </section>`;
  }).join('\n\n  ');

  const textoPath = path.join(fonte, 'textos', d.slug + '.html');
  let textoIntegral = '';
  let atalhoTexto = '';
  if (fs.existsSync(textoPath)) {
    const fragmento = fs.readFileSync(textoPath, 'utf8').trim();
    atalhoTexto = `\n    <p class="texto-oficial__atalho"><a class="btn-link" href="#texto-oficial">Ler o texto oficial integral <span class="icone-px icone-px--baixo" aria-hidden="true"></span></a></p>`;
    textoIntegral = `
  <section class="secao" id="texto-oficial" aria-labelledby="texto-oficial-titulo">
    <span class="kicker">Transcrição integral</span>
    <h2 class="titulo-secao" id="texto-oficial-titulo">Texto oficial integral</h2>
    <p class="secao__introducao">${esc(d.textoNota || 'Transcrição fiel do texto oficial, sem resumo ou reescrita. Coteje sempre com o PDF oficial indicado acima.')}</p>
    <div class="texto-oficial">
${fragmento}
    </div>
  </section>`;
  }

  const conteudo = `  <p class="waico__trilha"><a class="link-ref" href="/soberania/"><span class="icone-px icone-px--voltar" aria-hidden="true"></span> SoberanIA TecnologIA BR</a> <span aria-hidden="true">/</span> <a class="link-ref" href="/soberania/#documentos">Normas e projetos de lei</a> <span aria-hidden="true">/</span> ${esc(d.kicker)}</p>

  <header class="pagina-hero">
    <p class="selo"><span class="pulso" aria-hidden="true"></span> Documento · página própria</p>
    <span class="kicker">${esc(d.kicker)}</span>
    <h1 class="pagina-hero__titulo">${esc(d.titulo)}</h1>
    <p class="waico__linha">${esc(d.subtitulo)}</p>
    <ul class="waico__meta" aria-label="Informações do documento">
      ${(d.metas || []).map((m, i) => `<li class="selo-tag${i === 0 ? ' selo-tag--forte' : ''}">${esc(m)}</li>`).join('\n      ')}
    </ul>
  </header>

  <section class="waico__fonte" aria-labelledby="fonte-${d.slug}">
    <h2 class="subtitulo-bloco" id="fonte-${d.slug}">Fonte oficial e situação</h2>
    <p>${esc(d.fonteTexto)}</p>
    <ul class="waico__links">
      ${links}
    </ul>${atalhoTexto}
  </section>

  <section aria-labelledby="essencial-${d.slug}">
    <span class="kicker">O essencial</span>
    <h2 class="titulo-secao" id="essencial-${d.slug}">Pontos-chave</h2>
    <div class="waico__resumo">
      ${cards}
    </div>
  </section>

  ${secoes}
${textoIntegral}

  <p class="nota-fonte">${esc(d.nota)} <a class="link-ref" href="/soberania/#documentos">Voltar a Normas e projetos de lei</a>.</p>`;

  return paginaShell({
    titulo: d.titulo,
    descricao: `${d.titulo} — ${d.subtitulo}`,
    ativo: d.navKey || 'leis',
    conteudo,
    caminho: `/soberania/documentos/${d.slug}/`
  });
}

// Páginas principais existentes
montar({ modelo: 'modelo.html', saida: 'index.html', incluirDados: true });
montar({ modelo: 'waico-modelo.html', saida: 'waico/index.html', incluirDados: false });
montar({ modelo: 'sobre-modelo.html', saida: 'sobre/index.html', incluirDados: false });

// Páginas dos eixos temáticos
for (const e of EIXOS) {
  escrever(`eixos/${e.slug}/index.html`, inlineCssJs(renderEixo(e), js));
}

// Páginas dos documentos e projetos de lei
for (const d of DOCUMENTOS) {
  escrever(`documentos/${d.slug}/index.html`, inlineCssJs(renderDoc(d), js));
}
