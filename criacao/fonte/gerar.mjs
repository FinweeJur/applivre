// Gera a página autocontida /criacao/ (Criação de sites e apps) integrada ao AppLivre.
// Uso: node criacao/fonte/gerar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIA } from './dados.mjs';
import { injetarWidget } from '../../assistente/fonte/widget.mjs';

const fonte = path.dirname(fileURLToPath(import.meta.url));
const raizCriacao = path.join(fonte, '..');
const raizApp = path.join(raizCriacao, '..');
const cssBase = fs.readFileSync(path.join(raizApp, 'soberania', 'fonte', 'soberania.css'), 'utf8');
const cssExtra = fs.readFileSync(path.join(fonte, 'criacao.css'), 'utf8');
const homePixelCss = fs.readFileSync(path.join(fonte, 'home-pixelarticons.css'), 'utf8');
const js = fs.readFileSync(path.join(fonte, 'criacao.js'), 'utf8');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23FFF5EE'/%3E%3Crect x='4' y='4' width='24' height='24' fill='%23FFD400' stroke='%23111' stroke-width='3'/%3E%3Crect x='11' y='11' width='10' height='10' fill='%23111'/%3E%3C/svg%3E";

const PREF_SCRIPT = `<script>
/* Aplica preferências salvas antes da primeira pintura para evitar piscar o tema. */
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
  } catch (err) { /* sem armazenamento local: segue o padrão */ }
})();
</script>`;

const pi = (nome) => `<span class="pi pi--${nome}" aria-hidden="true"></span>`;

const PI_SECOES = ['cores', 'tipografia', 'icones', 'ilustracoes', 'fundos', 'fotos', 'ia', 'compressao', 'logos', 'maquetes', 'edicao', 'conversao', 'animacoes', 'acessibilidade', 'hospedagem'];
const PI_APIS = ['arte', 'fotos', 'edicao', 'graficos', 'logos', 'tipografia', 'icones'];
const GRUPOS_API_PT = ['Arte e inspiração', 'Imagens e bancos de fotos', 'Edição e processamento', 'Gráficos e códigos QR', 'Logos e favicons', 'Fontes', 'Ícones'];
const LEGENDAS_SECOES = [
  {
    titulo: 'Cores e sistema visual',
    original: 'Design System & Cores',
    texto: 'Design System (sistema de design) é o conjunto de regras visuais — cores, espaçamentos, botões e componentes — que mantém as telas de um site ou aplicativo parecidas e fáceis de usar. As ferramentas abaixo ajudam a montar paletas de cores e a testar combinações.'
  },
  {
    titulo: 'Tipografia (fontes)',
    original: 'Tipografia',
    texto: 'Tipografia é a escolha das fontes, ou seja, dos tipos de letra, e do jeito de organizar títulos, textos e espaçamentos. Uma boa combinação deixa o conteúdo legível e dá personalidade ao projeto.'
  },
  {
    titulo: 'Ícones',
    original: 'Ícones',
    texto: 'Ícones são pequenos símbolos visuais que representam ações ou ideias — uma lupa para buscar, uma casa para a página inicial. Eles ajudam quem lê com mais dificuldade e deixam a interface mais rápida de entender.'
  },
  {
    titulo: 'Ilustrações e vetores (SVG)',
    original: 'Ilustrações & Vetores',
    texto: 'Ilustrações são desenhos que explicam ou decoram uma página. Vetor, ou SVG, é um tipo de imagem feita de formas matemáticas que pode crescer ou diminuir sem ficar borrada e ocupa pouco espaço.'
  },
  {
    titulo: 'Fundos e desenhos vetoriais',
    original: 'Backgrounds & SVGs',
    texto: 'Background (em inglês, fundo) é a cor, textura ou desenho que fica atrás do conteúdo de uma página, seção ou cartão. SVG é um formato de desenho vetorial que não perde qualidade ao ampliar. Os geradores abaixo criam fundos e formas prontos para copiar o código.'
  },
  {
    titulo: 'Fotos em bancos de imagens',
    original: 'Imagens (Banco de Fotos)',
    texto: 'Bancos de imagens são sites com fotos para usar em projetos, muitas vezes de graça e sem cadastro. Antes de publicar, confira a licença e os créditos exigidos por cada banco.'
  },
  {
    titulo: 'Geração de imagens com IA',
    original: 'Geração de Imagens com IA',
    texto: 'Inteligência Artificial (IA) generativa cria imagens novas a partir de uma descrição em texto. Algumas opções rodam no seu próprio computador, sem enviar seus dados para a nuvem.'
  },
  {
    titulo: 'Compressão de imagens',
    original: 'Compressão & Otimização de Imagens',
    texto: 'Comprimir é reduzir o tamanho do arquivo de imagem sem perder muita qualidade. Imagens mais leves fazem o site abrir mais rápido, sobretudo no celular e em conexões lentas.'
  },
  {
    titulo: 'Logos e favicons',
    original: 'Logos & Favicons',
    texto: 'Logo é a marca que identifica um projeto ou empresa. Favicon é o pequeno ícone que aparece na aba do navegador e nos favoritos, ajudando a reconhecer o site rapidamente.'
  },
  {
    titulo: 'Maquetes e capturas de tela',
    original: 'Mockups & Screenshots',
    texto: 'Mockup (maquete) é uma montagem que mostra como o site ou aplicativo ficaria dentro de um celular, notebook ou janela. Screenshot é uma captura da tela real. Servem para apresentar e testar ideias antes de publicar.'
  },
  {
    titulo: 'Edição de imagens online',
    original: 'Edição de Imagem Online',
    texto: 'Editar é cortar, mudar cores, remover o fundo ou ajustar fotos direto no navegador, sem instalar programa. Confira se a versão gratuita atende ao que você precisa antes de começar.'
  },
  {
    titulo: 'Conversão entre formatos',
    original: 'Conversão entre Formatos',
    texto: 'Converter é transformar um arquivo de um formato em outro — por exemplo, um desenho vetorial (SVG) em código de programação ou regras de estilo (CSS) em outro formato de escrita. Isso poupa trabalho manual na hora de programar.'
  },
  {
    titulo: 'Animações para web',
    original: 'Animações CSS/Web',
    texto: 'Animação é o movimento dos elementos na tela: um botão que muda de cor ou um menu que abre suavemente. CSS é a linguagem que define a aparência e essas transições nas páginas web. Use com moderação e respeite quem prefere menos movimento.'
  },
  {
    titulo: 'Acessibilidade',
    original: 'Acessibilidade',
    texto: 'Acessibilidade é garantir que o site funcione para todas as pessoas, incluindo quem usa leitor de tela, navega só pelo teclado, tem baixa visão ou daltonismo. Contraste adequado, textos alternativos e foco visível são alguns cuidados.'
  },
  {
    titulo: 'Hospedagem gratuita',
    original: 'Hospedagem Gratuita',
    texto: 'Hospedagem é o serviço que mantém o site publicado e acessível na internet. Planos gratuitos costumam ter limite de tráfego e endereço próprio; leia os termos antes de escolher.'
  }
];
const STACK_PT = { 'backgrounds': 'Fundos (backgrounds)', 'mockups': 'Maquetes (mockups)', 'logos': 'Logos e favicons' };
const PI_STACK = {
  'paleta de cores': 'cores',
  'tipografia': 'tipografia',
  'ícones': 'icones',
  'ilustrações': 'ilustracoes',
  'backgrounds': 'fundos',
  'fotos': 'fotos',
  'edição de imagem': 'edicao',
  'compressão': 'compressao',
  'logos': 'logos',
  'mockups': 'maquetes',
  'conversão': 'conversao',
  'hospedagem': 'hospedagem'
};
const piStack = (para) => PI_STACK[String(para || '').toLowerCase()] || 'sparkles';

function linkExterno(url, rotulo) {
  const externo = /^https?:/i.test(url);
  return `<a class="link-ref" href="${esc(url)}"${externo ? ' target="_blank" rel="noopener noreferrer"' : ''}>${rotulo}${externo ? '<span class="sr-only"> (abre em nova aba)</span>' : ''}</a>`;
}

function tagsFerramenta(it) {
  const tags = [];
  if (it.openSource) tags.push(`<span class="tag tag--forte">${pi('coracao')} Open Source</span>`);
  if (it.freemium) tags.push(`<span class="tag guia-tag--freemium">${pi('aviso')} Freemium</span>`);
  if (it.gratis && !it.openSource) tags.push(`<span class="tag">${pi('check')} Grátis</span>`);
  if (!tags.length) tags.push(`<span class="tag">${pi('sparkles')} ${esc(it.status || 'Grátis')}</span>`);
  return tags.join('');
}

function cardFerramenta(it, catLabel, catSlug) {
  const busca = norm([it.nome, it.uso, it.status, catLabel].join(' '));
  const statusIcon = it.freemium ? 'aviso' : 'check';
  return `<article class="ia-card guia-item" data-item data-tipo="ferramenta" data-cat="${esc(catSlug)}" data-busca="${esc(busca)}">
          <div class="ia-card__topo">${tagsFerramenta(it)}</div>
          <h3>${linkExterno(it.url, esc(it.nome))}</h3>
          <p>${esc(it.uso)}</p>
          <p class="ia-card__meta">${pi(statusIcon)} Status: ${esc(it.status)}</p>
        </article>`;
}

function cardApi(it, catLabel) {
  const auth = it.auth || 'Nenhuma';
  const authTexto = /^nenhuma$/i.test(auth) ? 'Sem autenticação' : auth;
  const authIcon = /^nenhuma$/i.test(auth) ? 'unlock' : 'chave';
  const busca = norm([it.nome, it.uso, auth, 'API', catLabel].join(' '));
  return `<article class="ia-card guia-item" data-item data-tipo="api" data-cat="apis-publicas" data-busca="${esc(busca)}">
          <div class="ia-card__topo"><span class="tag tag--forte">${pi('apis')} API</span><span class="tag">${pi(authIcon)} ${esc(authTexto)}</span></div>
          <h3>${linkExterno(it.url, esc(it.nome))}</h3>
          <p>${esc(it.uso)}</p>
          <p class="ia-card__meta">${pi('apis')} API pública · <span class="guia-api-auth">${pi('chave')} Auth: ${esc(auth)}</span></p>
        </article>`;
}

const secoesFerramentas = GUIA.secoes.filter((s) => Array.isArray(s.itens) && s.itens.length > 0);
const secaoApi = GUIA.secoes.find((s) => Array.isArray(s.categorias));
const totalFerramentas = secoesFerramentas.reduce((n, s) => n + s.itens.length, 0);
const totalApis = secaoApi ? secaoApi.todosItens.length : 0;
const totalItens = totalFerramentas + totalApis;
const totalOpenSource = secoesFerramentas.reduce((n, s) => n + s.itens.filter((it) => it.openSource).length, 0);

const legendaDe = (idx) => LEGENDAS_SECOES[idx] || { titulo: secoesFerramentas[idx].titulo, original: secoesFerramentas[idx].titulo, texto: '' };

const chips = [
  `<button type="button" class="chip" data-filtro-cat="todas" data-label="Todas" aria-pressed="true">${pi('layout')} Todas · ${totalItens}</button>`,
  ...secoesFerramentas.map((s, idx) => {
    const leg = legendaDe(idx);
    return `<button type="button" class="chip" data-filtro-cat="${esc(s.slug)}" data-label="${esc(leg.titulo)}" aria-pressed="false">${pi(PI_SECOES[idx] || 'sparkles')} ${esc(leg.titulo)} · ${s.itens.length}</button>`;
  }),
  ...(secaoApi ? [`<button type="button" class="chip" data-filtro-cat="apis-publicas" data-label="APIs públicas" aria-pressed="false">${pi('apis')} APIs públicas · ${totalApis}</button>`] : [])
].join('\n          ');

const secoesHtml = secoesFerramentas.map((s, idx) => {
  const leg = legendaDe(idx);
  const intro = leg.texto
    ? `<p class="guia-legenda">${leg.original && norm(leg.original) !== norm(leg.titulo) ? `<strong>${esc(leg.original)}:</strong> ` : ''}${esc(leg.texto)}</p>`
    : '';
  return `<section class="secao guia-categoria" id="cat-${esc(s.slug)}" data-cat="${esc(s.slug)}" aria-labelledby="titulo-${esc(s.slug)}">
    <span class="kicker">Categoria ${String(s.numero).padStart(2, '0')} de ${String(secoesFerramentas.length).padStart(2, '0')} · ${s.itens.length} ${s.itens.length === 1 ? 'ferramenta' : 'ferramentas'}</span>
    <h2 class="titulo-secao" id="titulo-${esc(s.slug)}">${pi(PI_SECOES[idx] || 'sparkles')} ${esc(leg.titulo)}</h2>
    ${intro}
    <div class="ia-cards">
        ${s.itens.map((it) => cardFerramenta(it, [leg.titulo, leg.original, s.titulo].join(' '), s.slug)).join('\n        ')}
    </div>
  </section>`;
}).join('\n\n  ');

const apiHtml = secaoApi ? `<section class="secao guia-categoria" id="apis" data-cat="apis-publicas" aria-labelledby="titulo-apis">
    <span class="kicker">Categoria 16 de 16 · ${totalApis} APIs</span>
    <h2 class="titulo-secao" id="titulo-apis">${pi('apis')} APIs públicas</h2>
    <p class="guia-legenda"><strong>API:</strong> é uma “porta de entrada” que permite um programa pedir dados ou serviços a outro programa automaticamente. As APIs abaixo são gratuitas (muitas sem cadastro) e ajudam a integrar imagens, cores, ícones e outros recursos direto no seu código. No fim de cada cartão, <strong>Auth</strong> indica como o serviço pede autorização: <strong>Nenhuma</strong> dispensa cadastro; <strong>apiKey</strong> pede uma chave de acesso (um código secreto da sua conta); <strong>OAuth</strong> usa login autorizado em outro serviço.</p>
    ${secaoApi.descricao ? `<p class="secao__introducao">${esc(secaoApi.descricao)}</p>` : ''}
    ${secaoApi.categorias.map((cat, ci) => {
      const tituloPt = GRUPOS_API_PT[ci] || cat.titulo;
      return `<div class="guia-subgrupo">
      <h3>${pi(PI_APIS[ci] || 'apis')} ${esc(tituloPt)}</h3>
      <div class="ia-cards">
        ${cat.itens.map((it) => cardApi(it, [tituloPt, cat.titulo].join(' '))).join('\n        ')}
      </div>
    </div>`;
    }).join('\n    ')}
  </section>` : '';

const stackHtml = GUIA.stack.map((s) => {
  const label = STACK_PT[String(s.para || '').toLowerCase()] || s.para;
  return `<article class="guia-stack__item">
      <span class="guia-stack__para">${pi(piStack(s.para))} ${esc(label)}</span>
      <p class="guia-stack__use">${esc(String(s.use).replace(/\(egress grátis\)/i, '(tráfego de saída grátis)'))}</p>
    </article>`;
}).join('\n    ');

const dicaTexto = (GUIA.dica[0] || '').replace(/^[⚡✅⚠️💡]\s*/u, '');
const dicaHtml = dicaTexto ? `<p class="guia-dica">${pi('info')} <strong>Dica:</strong> ${esc(dicaTexto.replace(/^Dica:\s*/i, ''))}</p>` : '';

const marqueeItens = [
  ['Coolors', 'cores'], ['Realtime Colors', 'cores'], ['Fontshare', 'tipografia'], ['Lucide', 'icones'],
  ['unDraw', 'ilustracoes'], ['fffuel.co', 'fundos'], ['Photopea', 'edicao'], ['Squoosh', 'compressao'],
  ['Transform.tools', 'conversao'], ['Cloudflare Pages', 'hospedagem'], ['Unsplash', 'fotos'], ['Fontsource', 'tipografia']
];
const marqueeGrupo = marqueeItens.map(([n, ic]) => `<span class="marquee__item">${pi(ic)} ${esc(n)} ${pi('animacoes')}</span>`).join('\n          ');

const navTemas = `<nav class="temas-nav" aria-label="Seções de Criação de sites e apps">
  <div class="wrap temas-nav__inner">
    <a href="/criacao/" aria-current="page">Visão geral</a>
    <a href="#stack">Stack mínimo</a>
    <a href="#ferramentas">Ferramentas</a>
    <a href="#apis">APIs públicas</a>
  </div>
</nav>`;

const conteudo = `<p class="waico__trilha"><a class="link-ref" href="/"><span class="pi pi--voltar" aria-hidden="true"></span> AppLivre</a> <span aria-hidden="true">/</span> Guia de design <span aria-hidden="true">/</span> Criação de sites e apps</p>

  <section class="hero guia-hero" aria-labelledby="hero-titulo">
    <p class="selo"><span class="pulso" aria-hidden="true"></span> ${pi('pincel')} Guia de design · ${pi('check')} Ferramentas grátis e open source</p>
    <h1 id="hero-titulo" class="hero__titulo">Criação de<br><span class="destaque">sites e apps</span> ${pi('stack')}</h1>
    <p class="hero__linha guia-hero__linha">Guia de design do AppLivre em linguagem simples: ferramentas gratuitas para cuidar da aparência e do funcionamento de sites e aplicativos — cores e sistema visual, tipografia (fontes), ícones, ilustrações e desenhos vetoriais (SVGs), fotos, geração de imagens por inteligência artificial, maquetes, edição, conversão de formatos, acessibilidade, hospedagem e APIs públicas, com links diretos para cada ferramenta.</p>
    <div class="hero__acoes">
      <a class="btn btn--primario" href="#ferramentas" data-magnet>${pi('busca')} Explorar ferramentas ${pi('seta')}</a>
      <a class="btn btn--contorno" href="#stack" data-magnet>${pi('stack')} Ver stack mínimo</a>
      <span class="hero__contagem">${pi('stack')} <strong>${totalItens}</strong> itens catalogados</span>
    </div>
    <ul class="selos" aria-label="Características do guia">
      <li class="selo-tag selo-tag--forte">${pi('check')} Grátis e open source</li>
      <li class="selo-tag">${pi('layout')} Design de interfaces</li>
      <li class="selo-tag">${pi('maquetes')} Sites e aplicativos</li>
    </ul>

    <form class="busca-topo" id="form-busca-guia" role="search" aria-labelledby="busca-guia-rotulo" data-no-fala>
      <label class="busca-topo__rotulo" for="busca-guia" id="busca-guia-rotulo">Busca rápida nas ferramentas</label>
      <div class="busca-topo__linha">
        <input type="search" id="busca-guia" name="busca-guia" placeholder="Ex.: cores, fonte, ícone, desenho vetorial, hospedagem." autocomplete="off" aria-describedby="busca-guia-dica">
        <button type="submit" class="btn btn--primario" data-magnet>${pi('busca')} Buscar ${pi('seta')}</button>
      </div>
      <p class="busca-topo__dica" id="busca-guia-dica">Digite para filtrar as ferramentas na hora e pressione Buscar para ir até os resultados. A busca acontece no seu navegador.</p>
    </form>

    <div class="marquee" aria-hidden="true">
      <div class="marquee__trilha">
        <div class="marquee__grupo">
          ${marqueeGrupo}
        </div>
        <div class="marquee__grupo">
          ${marqueeGrupo}
        </div>
      </div>
    </div>
  </section>

  <section class="secao" aria-labelledby="dados-guia-titulo">
    <div class="kicker-linha">
      <h2 class="kicker" id="dados-guia-titulo">Dados do guia</h2>
      <span class="kicker-linha__risco" aria-hidden="true"></span>
    </div>
    <dl class="stats">
      <div class="stat"><dt>${pi('stack')} Ferramentas de design</dt><dd>${totalFerramentas}</dd></div>
      <div class="stat"><dt>${pi('layout')} Categorias</dt><dd>${secoesFerramentas.length}</dd></div>
      <div class="stat"><dt>${pi('apis')} APIs públicas</dt><dd>${totalApis}</dd></div>
      <div class="stat"><dt>${pi('coracao')} Ferramentas open source</dt><dd>${totalOpenSource}</dd></div>
    </dl>
  </section>

  <section class="secao" id="stack" aria-labelledby="stack-titulo">
    <span class="kicker">Atalho para começar</span>
    <h2 class="titulo-secao" id="stack-titulo">${pi('stack')} Stack mínimo recomendado</h2>
    <p class="guia-legenda"><strong>O que é “stack”?</strong> Em tecnologia, stack (em português, pilha) é o conjunto de ferramentas e serviços que você combina para montar um projeto. O <strong>stack mínimo recomendado</strong> é a lista enxuta que cobre o essencial para começar sem pagar nada: uma escolha para cada necessidade.</p>
    <p class="secao__introducao">Se você está montando seu primeiro site ou aplicativo, estas combinações resolvem o essencial sem pagar nada. As escolhas abaixo seguem o guia original.</p>
    <div class="guia-stack">
    ${stackHtml}
    </div>
    ${dicaHtml}
  </section>

  <section class="secao" id="ferramentas" aria-labelledby="ferramentas-titulo">
    <span class="kicker">Catálogo do guia</span>
    <h2 class="titulo-secao" id="ferramentas-titulo">${pi('pincel')} Ferramentas de design</h2>
    <p class="secao__introducao">Filtre por categoria ou use a busca para encontrar a ferramenta certa. Os links abrem o site oficial de cada projeto em uma nova aba.</p>
    <ul class="guia-etiquetas" aria-label="Legenda das etiquetas de custo e licença">
      <li><span class="tag">${pi('check')} Grátis</span> <span>pode usar sem pagar; os limites estão descritos no cartão.</span></li>
      <li><span class="tag tag--forte">${pi('coracao')} Open Source</span> <span>código aberto: o programa pode ser estudado, modificado e redistribuído.</span></li>
      <li><span class="tag guia-tag--freemium">${pi('aviso')} Freemium</span> <span>tem versão gratuita limitada e recursos pagos opcionais.</span></li>
    </ul>
    <div class="guia-controles">
      <span class="guia-controles__rotulo" id="filtro-cat-rotulo">${pi('layout')} Filtrar por categoria</span>
      <div class="chips" role="group" aria-labelledby="filtro-cat-rotulo">
          ${chips}
      </div>
    </div>
    <div class="resultado" aria-live="polite">
      <span>${pi('layout')} <strong id="guia-resultado-total">${totalItens}</strong> itens exibidos</span>
      <span class="filtros-ativos" id="guia-filtros-ativos"></span>
    </div>
    <div id="guia-vazio" class="vazio" hidden>
      <p>${pi('busca')} Nenhuma ferramenta encontrada com esses filtros. Limpe a busca ou escolha outra categoria.</p>
    </div>
  </section>

  ${secoesHtml}

  ${apiHtml}

  <p class="nota-fonte">${pi('info')} Guia baseado no arquivo <strong>Guia de Design — Ferramentas Grátis &amp; Open Source</strong>. Preços, planos, licenças e disponibilidade podem mudar: confira o site oficial de cada ferramenta antes de usar. <span class="pi pi--subir" aria-hidden="true"></span> <a class="link-ref" href="#conteudo">Voltar ao topo</a>.</p>`;

const html = `<!DOCTYPE html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="Guia de ferramentas gratuitas e open source para criação de sites e apps: cores, tipografia, ícones, ilustrações, imagens, mockups, hospedagem e APIs públicas. Integrado ao AppLivre.">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#FFD400">
<link rel="canonical" href="https://applivre-br.pages.dev/criacao/">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="AppLivre">
<meta property="og:title" content="Criação de sites e apps — Guia de design — AppLivre">
<meta property="og:description" content="Guia de ferramentas gratuitas e open source para criação de sites e apps: cores, tipografia, ícones, ilustrações, imagens, mockups, hospedagem e APIs públicas.">
<meta property="og:url" content="https://applivre-br.pages.dev/criacao/">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="Criação de sites e apps — Guia de design — AppLivre">
<meta name="twitter:description" content="Ferramentas gratuitas e open source para criar sites e apps, explicadas em linguagem simples.">
<link rel="license" href="/licenca/">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Resumo do AppLivre para IA">
<link rel="alternate" type="text/plain" href="/llms-full.txt" title="Conteúdo completo do AppLivre para IA">
<title>Criação de sites e apps — Guia de design — AppLivre</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage","name":"Criação de sites e apps — Guia de design — AppLivre","description":"Guia de ferramentas gratuitas e open source para criação de sites e apps: cores, tipografia, ícones, ilustrações, imagens, mockups, hospedagem e APIs públicas.","url":"https://applivre-br.pages.dev/criacao/","inLanguage":"pt-BR","license":"https://applivre-br.pages.dev/licenca/","isPartOf":{"@type":"WebSite","name":"AppLivre","url":"https://applivre-br.pages.dev/"}}</script>
<link rel="icon" href="${FAVICON}">
${PREF_SCRIPT}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400..900&family=Instrument+Serif:ital@0;1&family=Silkscreen:wght@400;700&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<style>
${cssBase}
${cssExtra}
</style>
</head>
<body>

<a class="pular" href="#conteudo">Pular para o conteúdo</a>

<p id="aviso-a11y" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p>

<div class="topo-fixo">
<header class="cabecalho">
  <div class="wrap cabecalho__inner">
    <a class="logo" href="/" aria-label="AppLivre — página inicial">AppLivre<span aria-hidden="true">_</span></a>
    <nav class="nav" aria-label="Principal">
      <a href="/">Início</a>
      <a href="/catalogo">Catálogo</a>
      <a href="/kit">Kit sugerido</a>
      <a href="/usos">Usos</a>
      <a href="/criacao/" aria-current="page">Criação</a>
      <a href="/soberania/">SoberanIA</a>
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

${navTemas}
</div>

<main id="conteudo" class="wrap principal principal--waico" tabindex="-1">
${conteudo}
</main>

<!-- REDE-APPLIVRE-INICIO -->
<section class="wrap rede-applivre" aria-labelledby="rede-applivre-titulo">
  <div class="rede-applivre__cab">
    <span class="kicker">Rede AppLivre</span>
    <h2 class="titulo-bloco" id="rede-applivre-titulo">Continue explorando</h2>
    <p class="rede-applivre__intro">Os guias, o portal de soberania e a licença se conectam: ferramenta aberta, política pública e uso ético andam juntos.</p>
  </div>
  <div class="rede-applivre__grade">
    <a class="rede-card" href="/soberania/">
      <span class="rede-card__selo"><span class="icone-px icone-px--estrela" aria-hidden="true"></span> Portal</span>
      <strong>SoberanIA TecnologIA BR</strong>
      <p>89 projetos catalogados, 3 eixos de políticas públicas e infraestrutura, 4 documentos em texto integral e o Acordo WAICO.</p>
      <ul class="rede-card__itens"><li>89 projetos</li><li>Documentos</li><li>WAICO</li></ul>
      <span class="rede-card__acao">Abrir portal <span class="icone-px icone-px--proximo" aria-hidden="true"></span></span>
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

<footer class="rodape">
  <div class="wrap">
    <div class="rodape__base">
      <p>AppLivre — ferramentas gratuitas e de código aberto, em português. Feito pela comunidade.</p>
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

<script>
${js.replace(/<\/script/gi, '<\\/script')}
</script>
</body>
</html>
`;

const destino = path.join(raizCriacao, 'index.html');
const htmlFinal = injetarWidget(html);
fs.writeFileSync(destino, htmlFinal, 'utf8');
console.log('criacao/index.html gerado:', Buffer.byteLength(htmlFinal), 'bytes');

// ───────── Patch idempotente da home inline do AppLivre (dist) ─────────
// A home é um SPA pré-compilado em página única; adicionamos o link "Criação"
// no menu e fazemos o interceptador de cliques também tratar /criacao/.
if (process.argv.includes('--home')) {
  const alvo = process.argv[process.argv.indexOf('--home') + 1];
  if (!alvo) throw new Error('Informe o caminho da home inline após --home.');
  let home = fs.readFileSync(alvo, 'utf8');
  const sobLink = 'c.jsx("a",{href:"/soberania/",className:"inline-flex items-center whitespace-nowrap border border-ink px-3 py-1 text-sm font-medium transition-colors bg-transparent hover:bg-amarelo/40",children:"SoberanIA"})';
  const criLink = 'c.jsx("a",{href:"/criacao/",className:"inline-flex items-center whitespace-nowrap border border-ink px-3 py-1 text-sm font-medium transition-colors bg-transparent hover:bg-amarelo/40",children:"Criação"})';
  const temasLink = 'c.jsx("a",{href:"/temas/",className:"inline-flex items-center whitespace-nowrap border border-ink px-3 py-1 text-sm font-medium transition-colors bg-transparent hover:bg-amarelo/40",children:"Temas"})';
  if (home.includes(sobLink) && !home.includes(criLink)) {
    home = home.replace(sobLink, criLink + ',' + sobLink);
  } else if (!home.includes(sobLink)) {
    console.warn('Aviso: link de SoberanIA não encontrado na home inline.');
  }
  if (home.includes(sobLink) && !home.includes(temasLink)) {
    home = home.replace(sobLink, sobLink + ',' + temasLink);
  }
  const antigoCondition = "if (!(href === '/soberania/' || href === '/soberania' || href.indexOf('/soberania/') === 0)) return;";
  const novoCondition = "if (!(href === '/soberania/' || href === '/soberania' || href.indexOf('/soberania/') === 0 || href === '/criacao/' || href === '/criacao' || href.indexOf('/criacao/') === 0)) return;";
  if (home.includes(antigoCondition)) home = home.split(antigoCondition).join(novoCondition);
  // Ícones Pixelarticons no menu principal da home SPA (inline, sem sub-recursos).
  const pixelOpen = '<style data-pixelarticons>';
  const pixelRe = /<style data-pixelarticons>[\s\S]*?<\/style>\n?/;
  const pixelBlock = pixelOpen + '\n' + homePixelCss.trim() + '\n</style>\n';
  if (pixelRe.test(home)) home = home.replace(pixelRe, () => pixelBlock);
  else if (home.includes('</head>')) home = home.replace('</head>', () => pixelBlock + '</head>');
  else console.warn('Aviso: </head> não encontrado na home inline para inserir os ícones.');
  home = injetarWidget(home);
  fs.writeFileSync(alvo, home, 'utf8');
  console.log('home inline atualizada:', alvo);
}
