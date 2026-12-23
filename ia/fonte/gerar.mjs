// Gera os arquivos de leitura por IA, rastreamento, licença e mapa do AppLivre:
// robots.txt, sitemap.xml, llms.txt, llms-full.txt, _headers e licenca/index.html.
// Uso: node ia/fonte/gerar.mjs [--dist <pasta-de-deploy>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { injetarWidget } from '../../assistente/fonte/widget.mjs';

const fonte = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(fonte, '..', '..');
const BASE = 'https://applivre-br.pages.dev';
const ATUALIZADO = '2026-12-22';

const kb = JSON.parse(fs.readFileSync(path.join(raiz, 'assistente', 'fonte', 'conhecimento.json'), 'utf8'));
const resumo = kb.resumo || {};
const chunks = kb.chunks || [];

function urlAbsoluta(url) {
  const u = String(url || '').trim();
  if (/^https?:\/\//i.test(u)) return u;
  if (u.startsWith('/')) return BASE + u;
  if (u.startsWith('#')) return BASE + '/' + u;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(u)) return 'https://' + u;
  return BASE + '/';
}

function escrever(relativo, conteudo) {
  const destino = path.join(raiz, relativo);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, conteudo, 'utf8');
  console.log(relativo + ':', Buffer.byteLength(conteudo), 'bytes');
}

// ───────── robots.txt ─────────
const robots = `# ==============================================================================
# AppLivre — Política de rastreamento, coleta e uso por IA
# ${BASE}/robots.txt
# Atualizado em: ${ATUALIZADO}
#
# RESUMO
# Leitura, indexação, resumo e uso do AppLivre são bem-vindos para fins
# pessoais ou comerciais, inclusive por sistemas de inteligência artificial,
# desde que de forma ética e com atribuição ao AppLivre (${BASE}/).
#
# LICENÇA AGLP (v1.0)
# Permite uso pessoal ou comercial com atribuição e link para a licença.
# Veda a redistribuição comercial do site, do conteúdo, da base de
# conhecimento (/conhecimento.json, /llms-full.txt) ou de obras derivadas
# substanciais sem autorização prévia por escrito.
# Texto completo: ${BASE}/licenca/ e ${BASE}/LICENSE
#
# COLETA ÉTICA
# - Use User-Agent honesto, com nome e contato do agente.
# - Mantenha 1 a 2 segundos entre requisições por host.
# - Não burle autenticação, CAPTCHA, limites de requisição ou bloqueios.
# - Não sobrecarregue o serviço; pare se receber erros ou lentidão.
#
# RECURSOS PARA IA
# /llms.txt         resumo curado do site (formato llms.txt)
# /llms-full.txt    conteúdo completo em Markdown
# /conhecimento.json base estruturada em JSON
# /sitemap.xml      mapa das páginas públicas
# /licenca/         licença AGLP e política de uso por IA
#
# Bloqueia apenas /api/ (endpoints do assistente; não são páginas).
# ==============================================================================

User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Disallow: /api/
Crawl-delay: 1

# Buscadores e agentes de IA — bem-vindos com coleta ética e atribuição.
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-User
User-agent: Claude-SearchBot
User-agent: anthropic-ai
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Google-Extended
User-agent: Applebot
User-agent: Applebot-Extended
User-agent: Amazonbot
User-agent: meta-externalagent
User-agent: Meta-ExternalFetcher
User-agent: cohere-ai
User-agent: MistralAI-User
User-agent: DuckAssistBot
User-agent: YouBot
User-agent: CCBot
Allow: /
Disallow: /api/
Crawl-delay: 1

Sitemap: ${BASE}/sitemap.xml
Sitemap: ${BASE}/sitemap-index.xml
`;
escrever('robots.txt', robots);

// ───────── sitemap.xml ─────────
const paginas = [
  { loc: '/', prioridade: '1.0', freq: 'weekly' },
  { loc: '/catalogo', prioridade: '0.9', freq: 'weekly' },
  { loc: '/kit', prioridade: '0.8', freq: 'monthly' },
  { loc: '/usos', prioridade: '0.8', freq: 'monthly' },
  { loc: '/criacao/', prioridade: '0.9', freq: 'weekly' },
  { loc: '/ia-livre/', prioridade: '0.9', freq: 'monthly' },
  { loc: '/soberania/', prioridade: '0.9', freq: 'weekly' },
  { loc: '/soberania/eixos/politicas-ia/', prioridade: '0.8', freq: 'monthly' },
  { loc: '/soberania/eixos/infraestrutura/', prioridade: '0.8', freq: 'monthly' },
  { loc: '/soberania/eixos/educacao-publica/', prioridade: '0.8', freq: 'monthly' },
  { loc: '/soberania/documentos/pl-2338/', prioridade: '0.8', freq: 'monthly' },
  { loc: '/soberania/documentos/capes-494/', prioridade: '0.7', freq: 'monthly' },
  { loc: '/soberania/documentos/cnpq-3004/', prioridade: '0.7', freq: 'monthly' },
  { loc: '/soberania/documentos/mec-ia/', prioridade: '0.7', freq: 'monthly' },
  { loc: '/soberania/waico/', prioridade: '0.8', freq: 'monthly' },
  { loc: '/soberania/sobre/', prioridade: '0.6', freq: 'monthly' },
  { loc: '/temas/', prioridade: '0.8', freq: 'monthly' },
  { loc: '/licenca/', prioridade: '0.7', freq: 'monthly' }
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map((p) => `  <url>
    <loc>${BASE}${p.loc}</loc>
    <lastmod>${ATUALIZADO}</lastmod>
    <changefreq>${p.freq}</changefreq>
    <priority>${p.prioridade}</priority>
  </url>`).join('\n')}
</urlset>
`;
escrever('sitemap.xml', sitemap);

// ───────── sitemap-index.xml (índice para buscadores que preferem sitemap index) ─────────
const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE}/sitemap.xml</loc>
    <lastmod>${ATUALIZADO}</lastmod>
  </sitemap>
</sitemapindex>
`;
escrever('sitemap-index.xml', sitemapIndex);

// ───────── llms.txt ─────────
const llms = `# AppLivre

> Diretório em português de ferramentas gratuitas e de código aberto: ${resumo.aplicativos || 312} aplicativos em ${resumo.categorias || 10} categorias, 6 kits sugeridos, 23 receitas de usos, ${chunks.filter((c) => c.tipo === 'kit-ia').length} kits de IA livre para ONGs e pequenas empresas, guia de Criação de sites e apps (${resumo.criacaoFerramentas || 94} ferramentas e ${resumo.criacaoApis || 27} APIs públicas), portal SoberanIA TecnologIA BR (${resumo.soberaniaProjetos || 89} projetos, 3 eixos, 4 documentos em texto integral e Acordo WAICO) e Rádio AppLivre com ${resumo.radioEstacoes || 52} estações verificadas.

- Site: ${BASE}/
- Idioma: pt-BR
- Licença: AGLP v1.0 — uso pessoal ou comercial permitido com atribuição; vedada a redistribuição comercial sem autorização — ${BASE}/licenca/
- Contato: https://github.com/FinweeJur/applivre/issues
- Atualizado em: ${ATUALIZADO}

## Páginas principais

- [Início](${BASE}/): visão geral, contagens do catálogo, vitrine Em destaque, Kits sugeridos e como usar.
- [Catálogo](${BASE}/catalogo): as ${resumo.aplicativos || 312} ferramentas, com busca, filtros por categoria, dificuldade e características (grátis, open source, sem cadastro, brasileira).
- [Kit sugerido](${BASE}/kit): 6 kits prontos (Estudante, Escritório & Produtividade, Criador de Conteúdo, Desenvolvedor, Privacidade & Segurança, Vida Digital BR).
- [Usos e automação](${BASE}/usos): 23 receitas passo a passo para combinar ferramentas.
- [Criação de sites e apps](${BASE}/criacao/): guia de design em linguagem simples com ${resumo.criacaoFerramentas || 94} ferramentas, ${resumo.criacaoApis || 27} APIs públicas, stack mínimo, legendas para leigos e etiquetas de custo/licença.
- [SoberanIA TecnologIA BR](${BASE}/soberania/): catálogo vivo de ${resumo.soberaniaProjetos || 89} projetos, políticas públicas, infraestrutura e tecnologia da educação pública.
- [Kits de IA livre](${BASE}/ia-livre/): kits de automação com IA de código aberto para ONGs e pequenas empresas, com semáforo de privacidade, filtros por setor, mapa de ferramentas, RIS-Kernel da UFU, fine-tuning com pouco hardware, arquitetura privada compatível com chaves de API e plano de 24 semanas.
- [Temas visuais](${BASE}/temas/): nove paletas com contraste WCAG medido — seis biomas (Pequi, Cerrado, Mata Atlântica, Caatinga, Pantanal, Manguebeat) e três modos base (Claro, Escuro, Alto contraste) — com seletor salvo no navegador.
- [Licença AGLP e uso por IA](${BASE}/licenca/): permissões, restrições, coleta ética e atribuição.

## SoberanIA TecnologIA BR

- [Visão geral](${BASE}/soberania/): catálogo, filtros, busca e destaques de IA brasileira.
- [Sobre o portal](${BASE}/soberania/sobre/): horizonte político, acessibilidade, LGPD e revisão crítica.
- [Políticas de IA](${BASE}/soberania/eixos/politicas-ia/): eixo temático.
- [Infraestrutura](${BASE}/soberania/eixos/infraestrutura/): eixo temático.
- [TecnologIA da educação pública](${BASE}/soberania/eixos/educacao-publica/): eixo temático.
- [Acordo WAICO — texto integral](${BASE}/soberania/waico/): Acordo sobre a Organização Mundial de Cooperação em Inteligência Artificial (MSC 878/2026).
- [PL 2338/2023 — texto integral](${BASE}/soberania/documentos/pl-2338/): projeto de lei de governança de IA no Brasil.
- [CAPES 494/2026 — texto integral](${BASE}/soberania/documentos/capes-494/): portaria.
- [CNPq 3.004/2026 — texto integral](${BASE}/soberania/documentos/cnpq-3004/): resolução.
- [Parecer CNE/CP 15/2026 — texto integral](${BASE}/soberania/documentos/mec-ia/): diretrizes de IA na educação.

## Rádio AppLivre

Player flutuante com ${resumo.radioEstacoes || 52} estações de rádio públicas federais, universitárias, comunitárias e populares (Brasil e América Latina/África/Ásia), streams HTTPS verificados em 2026-10-03. Abre pelo botão de rádio em qualquer página; lista agrupada por categoria, play/pause, anterior/próxima, volume e mudo; sem autoplay.

## Fontes para IA

- [llms.txt](${BASE}/llms.txt): este resumo curado.
- [llms-full.txt](${BASE}/llms-full.txt): conteúdo completo em Markdown, com catálogo, guia, SoberanIA, documentos e rádio.
- [conhecimento.json](${BASE}/conhecimento.json): base estruturada em JSON (${chunks.length} trechos com título, URL e texto).
- [sitemap.xml](${BASE}/sitemap.xml): mapa das páginas públicas.
- [robots.txt](${BASE}/robots.txt): regras de rastreamento e Content-Signal.
- [LICENSE](${BASE}/LICENSE): texto integral da Licença AGLP.

## Coleta e uso ético

Leitura, indexação, resumo e uso por buscadores, agentes e sistemas de IA são permitidos para fins pessoais ou comerciais, com atribuição ao AppLivre e link para a licença. Respeite o robots.txt, use User-Agent honesto, mantenha 1 a 2 segundos entre requisições por host e não burle autenticação, CAPTCHA, limites ou bloqueios. É vedada a redistribuição comercial do site, do conteúdo, de /conhecimento.json, de /llms-full.txt ou de obras derivadas substanciais sem autorização prévia por escrito.

## Optional

- [Repositório no GitHub](https://github.com/FinweeJur/applivre): código-fonte e issues.
- [Licença AGLP — página](${BASE}/licenca/): resumo humano e modelo de atribuição.
`;
escrever('llms.txt', llms);

// ───────── llms-full.txt ─────────
const secoes = [
  { titulo: 'Resumo, páginas e funcionalidades', tipos: ['resumo', 'pagina', 'funcionalidade'] },
  { titulo: 'Catálogo de aplicativos', tipos: ['aplicativo'] },
  { titulo: 'Kits sugeridos e receitas de usos', tipos: ['kit', 'uso', 'kit-ia'] },
  { titulo: 'Guia de Criação de sites e apps', tipos: ['criacao', 'ferramenta-design', 'api-publica'] },
  { titulo: 'SoberanIA TecnologIA BR', tipos: ['soberania', 'projeto-soberania', 'eixo-soberania', 'item-soberania'] },
  { titulo: 'Documentos normativos e textos oficiais', tipos: ['documento', 'texto-oficial'] },
  { titulo: 'Rádio AppLivre', tipos: ['radio'] }
];
const usados = new Set();
let corpoCompleto = `# AppLivre — conteúdo completo para leitura por IA

> Fonte oficial: ${BASE}/
> Licença: AGLP v1.0 — uso pessoal ou comercial com atribuição; vedada a redistribuição comercial sem autorização (${BASE}/licenca/).
> Este arquivo reúne todo o conteúdo da base de conhecimento do AppLivre em Markdown: catálogo de ferramentas, kits, receitas, guia de Criação, SoberanIA TecnologIA BR, documentos normativos em texto integral e Rádio AppLivre.
> Resumo curado e links: ${BASE}/llms.txt · Versão JSON: ${BASE}/conhecimento.json · Atualizado em: ${ATUALIZADO}

## Como citar

Fonte: AppLivre — ${BASE}/ — Licença AGLP: ${BASE}/licenca/.
`;
for (const secao of secoes) {
  const grupo = chunks.filter((c) => secao.tipos.includes(c.tipo) && !usados.has(c.id));
  if (!grupo.length) continue;
  corpoCompleto += `\n# ${secao.titulo}\n`;
  for (const c of grupo) {
    usados.add(c.id);
    corpoCompleto += `\n## ${String(c.titulo || '').replace(/\r?\n/g, ' ').trim()}\n\nFonte: ${urlAbsoluta(c.url)}\n\n${String(c.texto || '').trim()}\n`;
  }
}
const restantes = chunks.filter((c) => !usados.has(c.id));
if (restantes.length) {
  corpoCompleto += '\n# Outros trechos\n';
  for (const c of restantes) {
    corpoCompleto += `\n## ${String(c.titulo || '').replace(/\r?\n/g, ' ').trim()}\n\nFonte: ${urlAbsoluta(c.url)}\n\n${String(c.texto || '').trim()}\n`;
  }
}
escrever('llms-full.txt', corpoCompleto);

// ───────── licenca/index.html ─────────
const css = fs.readFileSync(path.join(raiz, 'soberania', 'fonte', 'soberania.css'), 'utf8');
const js = fs.readFileSync(path.join(raiz, 'soberania', 'fonte', 'soberania.js'), 'utf8');
let htmlLicenca = fs.readFileSync(path.join(fonte, 'licenca-modelo.html'), 'utf8');
htmlLicenca = htmlLicenca.replace('{{CSS}}', () => css).replace('{{JS}}', () => js.replace(/<\/script/gi, '<\\/script'));
htmlLicenca = injetarWidget(htmlLicenca).replace(/\n{3,}/g, '\n\n');
escrever(path.join('licenca', 'index.html'), htmlLicenca);

// ───────── _headers (Cloudflare Pages) ─────────
const headers = `# Cabeçalhos do AppLivre para leitura por IA e licença (Cloudflare Pages)
/*
  Link: </llms.txt>; rel="alternate"; type="text/plain"; title="Resumo do AppLivre para IA", </llms-full.txt>; rel="alternate"; type="text/plain"; title="Conteudo completo do AppLivre para IA", </licenca/>; rel="license"

/robots.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *

/llms.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *

/conhecimento.json
  Content-Type: application/json; charset=utf-8
  Access-Control-Allow-Origin: *

/sitemap.xml
  Content-Type: application/xml; charset=utf-8
  Access-Control-Allow-Origin: *

/LICENSE
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
`;
escrever('_headers', headers);

// ───────── --home / --dist ─────────
function patchHome(arquivo) {
  if (!fs.existsSync(arquivo)) {
    console.warn('Aviso: home não encontrada em', arquivo);
    return;
  }
  let home = fs.readFileSync(arquivo, 'utf8');
  let mudou = false;
  // Aceita os seis temas de bioma no script anti-flash de versões antigas da home.
  const velhoPref = "if(t!=='claro'&&t!=='escuro')";
  const novoPref = "if(['claro','escuro','pequi','cerrado','mata-atlantica','caatinga','pantanal','manguebeat'].indexOf(t)<0)";
  if (home.includes(velhoPref)) {
    home = home.split(velhoPref).join(novoPref);
    mudou = true;
  }
  // Remove JSON-LD WebSite duplicado de patches antigos (mantém só o primeiro).
  const ldRe = /<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"WebSite","name":"AppLivre","url":"https:\/\/applivre\.pages\.dev\/"[^<]*<\/script>\n?/g;
  const lds = home.match(ldRe);
  if (lds && lds.length > 1) {
    let visto = 0;
    home = home.replace(ldRe, (m) => { visto += 1; return visto === 1 ? m : ''; });
    mudou = true;
  }
  if (!home.includes('rel="license"')) {
    const tags = `    <link rel="license" href="https://applivre-br.pages.dev/licenca/">
    <link rel="alternate" type="text/plain" href="https://applivre-br.pages.dev/llms.txt" title="Resumo do AppLivre para IA">
    <link rel="alternate" type="text/plain" href="https://applivre-br.pages.dev/llms-full.txt" title="Conteúdo completo do AppLivre para IA">
`;
    const idx = home.lastIndexOf('</head>');
    if (idx === -1) throw new Error('</head> não encontrado na home: ' + arquivo);
    home = home.slice(0, idx) + tags + home.slice(idx);
    mudou = true;
  }
  if (!home.includes('google-site-verification')) {
    home = home.replace('</head>', () => '    <meta name="google-site-verification" content="eXd1SoEvDfz5jatVmu3DCPc6n3uGlGSucqg2N5x80FI" />\n</head>');
    mudou = true;
  }
  if (!home.includes('property="og:title"')) {
    const seo = `    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
    <meta name="theme-color" content="#FFD400">
    <link rel="canonical" href="https://applivre-br.pages.dev/">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="pt_BR">
    <meta property="og:site_name" content="AppLivre">
    <meta property="og:title" content="AppLivre — Ferramentas gratuitas e open source">
    <meta property="og:description" content="Diretório em português de ferramentas gratuitas e de código aberto: catálogo, kits, receitas de usos, guia de Criação de sites e apps, SoberanIA TecnologIA BR e Rádio AppLivre.">
    <meta property="og:url" content="https://applivre-br.pages.dev/">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="AppLivre — Ferramentas gratuitas e open source">
    <meta name="twitter:description" content="Ferramentas gratuitas e de código aberto em português, com guia de criação, SoberanIA TecnologIA BR e rádio.">
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"AppLivre","url":"https://applivre-br.pages.dev/","inLanguage":"pt-BR","description":"Diretório em português de ferramentas gratuitas e de código aberto.","license":"https://applivre-br.pages.dev/licenca/"}</script>
    <script data-a11y-pref>
(function(){try{var r=document.documentElement;var t=localStorage.getItem('applivre-soberania:tema');if(['claro','escuro','pequi','cerrado','mata-atlantica','caatinga','pantanal','manguebeat'].indexOf(t)<0){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro';}r.setAttribute('data-tema',t);if(localStorage.getItem('applivre-soberania:contraste')==='1')r.setAttribute('data-contraste','alto');if(localStorage.getItem('applivre-soberania:leitura')==='1')r.setAttribute('data-leitura','facil');if(localStorage.getItem('applivre-soberania:movimento')==='off')r.setAttribute('data-movimento','off');var e=parseFloat(localStorage.getItem('applivre-soberania:escala'));if(e>=0.9&&e<=1.5)r.style.setProperty('--escala-texto',String(e));}catch(err){}})();
</script>
`;
    const idx = home.lastIndexOf('</head>');
    home = home.slice(0, idx) + seo + home.slice(idx);
    mudou = true;
  }
  const nsLic = '<li><a href="/licenca/">Licença AGLP e uso por IA</a></li>';
  if (home.includes(nsLic) && !home.includes('<li><a href="/criacao/#temas">Temas visuais')) {
    home = home.replace(nsLic, '<li><a href="/criacao/#temas">Temas visuais</a></li>\n        ' + nsLic);
    mudou = true;
  }
  if (home.includes(nsLic) && !home.includes('<li><a href="/ia-livre/">')) {
    home = home.replace(nsLic, '<li><a href="/ia-livre/">Kits de IA livre</a></li>\n        ' + nsLic);
    mudou = true;
  }
  if (!home.includes('AA-NOSCRIPT')) {
    const noscript = `  <!-- AA-NOSCRIPT -->
  <noscript>
    <div style="max-width:64rem;margin:0 auto;padding:1rem;font-family:system-ui,sans-serif">
      <h1>AppLivre — ferramentas gratuitas e de código aberto</h1>
      <p>Diretório em português com 312 aplicativos gratuitos e open source, guia de Criação de sites e apps, portal SoberanIA TecnologIA BR e Rádio AppLivre.</p>
      <ul>
        <li><a href="/catalogo">Catálogo de ferramentas</a></li>
        <li><a href="/criacao/">Criação de sites e apps</a></li>
        <li><a href="/soberania/">SoberanIA TecnologIA BR</a></li>
        <li><a href="/ia-livre/">Kits de IA livre para ONGs e pequenas empresas</a></li>
        <li><a href="/criacao/#temas">Temas visuais (biomas, claro, escuro e alto contraste)</a></li>
        <li><a href="/licenca/">Licença AGLP e uso por IA</a></li>
      </ul>
      <p>Para leitura por IA: <a href="/llms.txt">/llms.txt</a>, <a href="/llms-full.txt">/llms-full.txt</a> e <a href="/conhecimento.json">/conhecimento.json</a>.</p>
    </div>
  </noscript>
`;
    const alvoRoot = '<div id="root"></div>';
    if (home.includes(alvoRoot)) {
      home = home.replace(alvoRoot, () => alvoRoot + '\n' + noscript);
      mudou = true;
    }
  }
  if (mudou) {
    fs.writeFileSync(arquivo, home, 'utf8');
    console.log('home atualizada (SEO, acessibilidade e IA):', arquivo);
  } else {
    console.log('home já está atualizada:', arquivo);
  }
}

const idxHome = process.argv.indexOf('--home');
if (idxHome >= 0) {
  const alvo = process.argv[idxHome + 1];
  if (!alvo) throw new Error('Informe o caminho da home após --home.');
  patchHome(alvo);
}

const idxDist = process.argv.indexOf('--dist');
if (idxDist >= 0) {
  const dist = process.argv[idxDist + 1];
  if (!dist) throw new Error('Informe a pasta de deploy após --dist.');
  const arquivos = ['robots.txt', 'sitemap.xml', 'sitemap-index.xml', 'llms.txt', 'llms-full.txt', '_headers', 'LICENSE', path.join('licenca', 'index.html')];
  if (fs.existsSync(path.join(raiz, 'temas', 'index.html'))) arquivos.push(path.join('temas', 'index.html'));
  if (fs.existsSync(path.join(raiz, 'ia-livre', 'index.html'))) arquivos.push(path.join('ia-livre', 'index.html'));
  if (fs.existsSync(path.join(raiz, 'googleba9ed3483f93e764.html'))) arquivos.push('googleba9ed3483f93e764.html');
  for (const rel of arquivos) {
    const destino = path.join(dist, rel);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.copyFileSync(path.join(raiz, rel), destino);
  }
  fs.copyFileSync(path.join(raiz, 'assistente', 'fonte', 'conhecimento.json'), path.join(dist, 'conhecimento.json'));
  console.log('copiados para dist:', arquivos.join(', '), 'e conhecimento.json');
  patchHome(path.join(dist, 'index.html'));
}
