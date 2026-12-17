/* Soberania Tecnológica BR — interações da página integrada ao AppLivre.
   Sem dependências externas. Acessibilidade, busca/filtros, magnet, leitura em voz alta e VLibras sob demanda. */
(function () {
  'use strict';

  var raiz = document.documentElement;
  var CHAVE = 'applivre-soberania:';
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function ler(chave) {
    try { return window.localStorage.getItem(CHAVE + chave); } catch (e) { return null; }
  }
  function guardar(chave, valor) {
    try { window.localStorage.setItem(CHAVE + chave, String(valor)); } catch (e) { /* modo privado */ }
  }
  function anunciar(msg) {
    var el = $('#aviso-a11y');
    if (!el) return;
    el.textContent = '';
    window.setTimeout(function () { el.textContent = msg; }, 40);
  }

  var mediaMovimento = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var mediaPonteiro = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };

  /* ═══ MAGNET ═══ */
  var magnetAtual = null;
  var rafMagnet = 0;
  var ultimoX = 0;
  var ultimoY = 0;

  function movimentoPermitido() {
    return !mediaMovimento.matches && raiz.getAttribute('data-movimento') !== 'off';
  }
  function limparMagnet(el) {
    if (!el) return;
    el.style.removeProperty('--mag-x');
    el.style.removeProperty('--mag-y');
  }
  function resetMagnet() {
    if (magnetAtual) { limparMagnet(magnetAtual); magnetAtual = null; }
    if (rafMagnet) { window.cancelAnimationFrame(rafMagnet); rafMagnet = 0; }
  }
  function aplicarMagnet() {
    rafMagnet = 0;
    if (!magnetAtual) return;
    var r = magnetAtual.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var magX = parseFloat(magnetAtual.style.getPropertyValue('--mag-x')) || 0;
    var magY = parseFloat(magnetAtual.style.getPropertyValue('--mag-y')) || 0;
    var centroX = r.left - magX + r.width / 2;
    var centroY = r.top - magY + r.height / 2;
    var forca = 5;
    var dx = ((ultimoX - centroX) / (r.width / 2)) * forca;
    var dy = ((ultimoY - centroY) / (r.height / 2)) * forca;
    dx = Math.max(-forca, Math.min(forca, dx));
    dy = Math.max(-forca, Math.min(forca, dy));
    magnetAtual.style.setProperty('--mag-x', dx.toFixed(2) + 'px');
    magnetAtual.style.setProperty('--mag-y', dy.toFixed(2) + 'px');
  }
  function aoMoverPonteiro(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!mediaPonteiro.matches || !movimentoPermitido()) { resetMagnet(); return; }
    var alvo = e.target && e.target.closest ? e.target.closest('[data-magnet]') : null;
    if (alvo !== magnetAtual) {
      limparMagnet(magnetAtual);
      magnetAtual = alvo;
    }
    if (!magnetAtual) return;
    ultimoX = e.clientX;
    ultimoY = e.clientY;
    if (!rafMagnet) rafMagnet = window.requestAnimationFrame(aplicarMagnet);
  }
  document.addEventListener('pointermove', aoMoverPonteiro, { passive: true });
  document.addEventListener('pointercancel', resetMagnet);
  window.addEventListener('blur', resetMagnet);
  window.addEventListener('scroll', function () {
    if (magnetAtual) { limparMagnet(magnetAtual); magnetAtual = null; }
  }, { passive: true });

  /* ═══ BARRA DE ACESSIBILIDADE ═══ */
  var MIN_ESCALA = 0.9;
  var MAX_ESCALA = 1.5;
  var PASSO_ESCALA = 0.1;
  var btnMais = $('#btn-fonte-mais');
  var btnMenos = $('#btn-fonte-menos');
  var saidaEscala = $('#escala-valor');
  var escala = parseFloat(ler('escala'));
  if (!(escala >= MIN_ESCALA && escala <= MAX_ESCALA)) escala = 1;

  function aplicarEscala(anunciarMudanca) {
    escala = Math.round(escala * 100) / 100;
    raiz.style.setProperty('--escala-texto', String(escala));
    if (saidaEscala) saidaEscala.textContent = Math.round(escala * 100) + '%';
    if (btnMenos) btnMenos.disabled = escala <= MIN_ESCALA + 0.001;
    if (btnMais) btnMais.disabled = escala >= MAX_ESCALA - 0.001;
    guardar('escala', escala);
    if (anunciarMudanca) anunciar('Tamanho do texto: ' + Math.round(escala * 100) + '%');
  }
  if (btnMais) btnMais.addEventListener('click', function () {
    escala = Math.min(MAX_ESCALA, Math.round((escala + PASSO_ESCALA) * 100) / 100);
    aplicarEscala(true);
  });
  if (btnMenos) btnMenos.addEventListener('click', function () {
    escala = Math.max(MIN_ESCALA, Math.round((escala - PASSO_ESCALA) * 100) / 100);
    aplicarEscala(true);
  });
  aplicarEscala(false);

  var btnTema = $('#btn-tema');
  function temaAtual() { return raiz.getAttribute('data-tema') === 'escuro' ? 'escuro' : 'claro'; }
  function aplicarTema(tema, avisar, persistir) {
    if (tema !== 'escuro') tema = 'claro';
    raiz.setAttribute('data-tema', tema);
    if (btnTema) btnTema.setAttribute('aria-pressed', tema === 'escuro' ? 'true' : 'false');
    if (persistir) guardar('tema', tema);
    if (avisar) anunciar(tema === 'escuro' ? 'Tema escuro ativado' : 'Tema claro ativado');
  }
  if (btnTema) btnTema.addEventListener('click', function () {
    aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro', true, true);
  });
  aplicarTema(temaAtual(), false, false);

  var btnContraste = $('#btn-contraste');
  function aplicarContraste(alto, avisar, persistir) {
    if (alto) raiz.setAttribute('data-contraste', 'alto');
    else raiz.removeAttribute('data-contraste');
    if (btnContraste) btnContraste.setAttribute('aria-pressed', alto ? 'true' : 'false');
    if (persistir) guardar('contraste', alto ? '1' : '0');
    if (avisar) anunciar(alto ? 'Alto contraste ativado' : 'Alto contraste desativado');
  }
  if (btnContraste) btnContraste.addEventListener('click', function () {
    aplicarContraste(raiz.getAttribute('data-contraste') !== 'alto', true, true);
  });
  aplicarContraste(raiz.getAttribute('data-contraste') === 'alto', false, false);

  var btnLeitura = $('#btn-leitura');
  function aplicarLeitura(ligada, avisar, persistir) {
    if (ligada) raiz.setAttribute('data-leitura', 'facil');
    else raiz.removeAttribute('data-leitura');
    if (btnLeitura) btnLeitura.setAttribute('aria-pressed', ligada ? 'true' : 'false');
    if (persistir) guardar('leitura', ligada ? '1' : '0');
    if (avisar) anunciar(ligada ? 'Leitura fácil ativada' : 'Leitura fácil desativada');
  }
  if (btnLeitura) btnLeitura.addEventListener('click', function () {
    aplicarLeitura(raiz.getAttribute('data-leitura') !== 'facil', true, true);
  });
  aplicarLeitura(raiz.getAttribute('data-leitura') === 'facil', false, false);

  var btnMovimento = $('#btn-movimento');
  function sincronizarBotaoMovimento() {
    if (!btnMovimento) return;
    if (mediaMovimento.matches) {
      btnMovimento.disabled = true;
      btnMovimento.setAttribute('aria-pressed', 'true');
      btnMovimento.title = 'Seu sistema pede menos movimento; as animações estão desligadas.';
    } else {
      btnMovimento.disabled = false;
      btnMovimento.removeAttribute('title');
      btnMovimento.setAttribute('aria-pressed', raiz.getAttribute('data-movimento') === 'off' ? 'true' : 'false');
    }
  }
  function aplicarMovimento(pausar, avisar, persistir) {
    if (pausar) raiz.setAttribute('data-movimento', 'off');
    else raiz.removeAttribute('data-movimento');
    if (persistir) guardar('movimento', pausar ? 'off' : 'on');
    sincronizarBotaoMovimento();
    if (pausar || mediaMovimento.matches) resetMagnet();
    if (avisar) anunciar(pausar ? 'Animações pausadas' : 'Animações ativadas');
  }
  if (btnMovimento) btnMovimento.addEventListener('click', function () {
    if (mediaMovimento.matches) return;
    aplicarMovimento(raiz.getAttribute('data-movimento') !== 'off', true, true);
  });
  if (mediaMovimento.addEventListener) {
    mediaMovimento.addEventListener('change', function () {
      sincronizarBotaoMovimento();
      if (mediaMovimento.matches) resetMagnet();
    });
  }
  sincronizarBotaoMovimento();

  /* ═══ OUVIR PÁGINA ═══ */
  var btnOuvir = $('#btn-ouvir');
  var btnParar = $('#btn-parar');
  var notaVoz = $('#nota-voz');
  var sintese = (window.speechSynthesis && window.SpeechSynthesisUtterance) ? window.speechSynthesis : null;
  var estadoFala = 'parado'; /* parado | falando | pausado */
  var geracaoFala = 0;

  function atualizarBotoesFala() {
    if (btnOuvir) {
      btnOuvir.setAttribute('aria-pressed', estadoFala === 'falando' ? 'true' : 'false');
      btnOuvir.textContent = estadoFala === 'falando' ? 'Pausar leitura' : (estadoFala === 'pausado' ? 'Retomar leitura' : 'Ouvir página');
    }
    if (btnParar) btnParar.hidden = estadoFala === 'parado';
  }
  if (!sintese) {
    if (btnOuvir) btnOuvir.hidden = true;
    if (btnParar) btnParar.hidden = true;
    if (notaVoz) notaVoz.hidden = false;
  } else {
    atualizarBotoesFala();
  }

  function coletarTextoParaFala() {
    var main = $('#conteudo');
    if (!main) return '';
    var blocos = [];
    var seletores = 'h1, h2, h3, p, li';
    $$(seletores, main).forEach(function (el) {
      if (el.closest('[data-no-fala]')) return;
      if (el.closest('.sr-only, [hidden], [aria-hidden="true"]')) return;
      if (el.querySelector(seletores)) return; /* evita repetir texto aninhado */
      if (el.closest('.grade')) return;
      var txt = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt) blocos.push(txt);
    });
    return blocos.join('. ');
  }

  function pararFala(avisarMudanca) {
    geracaoFala += 1;
    if (sintese) {
      try { sintese.cancel(); } catch (e) { /* ignorado */ }
    }
    estadoFala = 'parado';
    atualizarBotoesFala();
    if (avisarMudanca) anunciar('Leitura interrompida');
  }

  function ouvirPagina() {
    if (!sintese) return;
    if (estadoFala === 'falando') {
      try { sintese.pause(); } catch (e) { /* alguns navegadores ignoram */ }
      estadoFala = 'pausado';
      atualizarBotoesFala();
      anunciar('Leitura pausada');
      return;
    }
    if (estadoFala === 'pausado') {
      try { sintese.resume(); } catch (e) { /* ignorado */ }
      estadoFala = 'falando';
      atualizarBotoesFala();
      anunciar('Leitura retomada');
      return;
    }
    var texto = coletarTextoParaFala();
    if (!texto) { anunciar('Nenhum texto disponível para leitura.'); return; }

    pararFala(false);
    geracaoFala += 1;
    var minhaGeracao = geracaoFala;
    estadoFala = 'falando';

    /* Divide em blocos de até ~240 caracteres para evitar falhas em textos longos. */
    var frases = texto.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [texto];
    var partes = [];
    var atual = '';
    frases.forEach(function (frase) {
      if (atual && (atual + frase).length > 240) {
        partes.push(atual.trim());
        atual = '';
      }
      atual += frase;
    });
    if (atual.trim()) partes.push(atual.trim());

    partes.forEach(function (parte, indice) {
      var fala = new SpeechSynthesisUtterance(parte);
      fala.lang = 'pt-BR';
      fala.rate = 1;
      fala.pitch = 1;
      fala.onend = function () {
        if (minhaGeracao !== geracaoFala) return;
        if (indice === partes.length - 1 && estadoFala === 'falando') {
          estadoFala = 'parado';
          atualizarBotoesFala();
          anunciar('Leitura concluída');
        }
      };
      fala.onerror = function (ev) {
        if (minhaGeracao !== geracaoFala) return;
        var erro = ev && ev.error ? ev.error : '';
        if (erro === 'interrupted' || erro === 'canceled') return;
        estadoFala = 'parado';
        atualizarBotoesFala();
        anunciar('Não foi possível concluir a leitura em voz alta.');
      };
      sintese.speak(fala);
    });

    atualizarBotoesFala();
    anunciar('Iniciando a leitura da página.');
  }

  if (sintese && btnOuvir) btnOuvir.addEventListener('click', ouvirPagina);
  if (sintese && btnParar) btnParar.addEventListener('click', function () { pararFala(true); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && estadoFala !== 'parado') pararFala(false);
  });
  window.addEventListener('pagehide', function () {
    if (estadoFala !== 'parado') pararFala(false);
  });

  /* ═══ VLIBRAS SOB DEMANDA ═══ */
  var btnLibras = $('#btn-libras');
  var vlibrasCarregando = false;
  function falhaVlibras() {
    vlibrasCarregando = false;
    if (!btnLibras) return;
    btnLibras.disabled = false;
    btnLibras.setAttribute('aria-pressed', 'false');
    btnLibras.textContent = 'Ativar VLibras';
    anunciar('Não foi possível carregar o VLibras. Verifique a conexão com a internet.');
  }
  if (btnLibras) btnLibras.addEventListener('click', function () {
    if (vlibrasCarregando) return;
    vlibrasCarregando = true;
    btnLibras.disabled = true;
    btnLibras.setAttribute('aria-pressed', 'true');
    btnLibras.textContent = 'Carregando VLibras…';
    anunciar('Carregando o widget VLibras.');

    var container = document.createElement('div');
    container.setAttribute('vw', '');
    container.className = 'enabled';
    container.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    document.body.appendChild(container);

    var script = document.createElement('script');
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.async = true;
    script.onload = function () {
      try {
        if (window.VLibras && window.VLibras.Widget) {
          new window.VLibras.Widget('https://vlibras.gov.br/app');
          if (btnLibras) btnLibras.textContent = 'VLibras ativo';
          anunciar('VLibras carregado. O widget aparece no canto da tela e não substitui intérpretes humanos.');
        } else {
          falhaVlibras();
        }
      } catch (e) { falhaVlibras(); }
    };
    script.onerror = falhaVlibras;
    document.body.appendChild(script);
  });

  /* ═══ CATÁLOGO ═══ */
  var dados = Array.isArray(window.PROJETOS) ? window.PROJETOS.slice() : [];
  var busca = $('#busca');
  var ordenar = $('#ordenar');
  var filtroLivre = $('#filtro-livre');
  var filtroAcessivel = $('#filtro-acessivel');
  var chipsEl = $('#chips');
  var gradeEl = $('#grade');
  var vazioEl = $('#vazio');
  var contagemEl = $('#contagem');
  var filtrosAtivosEl = $('#filtros-ativos');
  var formBusca = $('#form-busca');

  function normalizar(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function pontuacao(p) { return (p.livre ? 4 : 0) + (p.acessivel ? 2 : 0); }
  function formatarNumero(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  /* Estatísticas do acervo */
  if (dados.length) {
    var categoriasUnicas = [];
    dados.forEach(function (p) { if (categoriasUnicas.indexOf(p.cat) === -1) categoriasUnicas.push(p.cat); });
    var totais = {
      total: dados.length,
      livres: dados.filter(function (p) { return !!p.livre; }).length,
      acessiveis: dados.filter(function (p) { return !!p.acessivel; }).length,
      categorias: categoriasUnicas.length
    };
    var campos = {
      'total-projetos': totais.total,
      'stat-total': totais.total,
      'stat-livres': totais.livres,
      'stat-acessiveis': totais.acessiveis,
      'stat-categorias': totais.categorias
    };
    Object.keys(campos).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = formatarNumero(campos[id]);
    });
  }

  var CATEGORIAS = [];
  dados.forEach(function (p) {
    if (p.cat && CATEGORIAS.indexOf(p.cat) === -1) CATEGORIAS.push(p.cat);
  });
  CATEGORIAS.sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });

  var categoriaAtiva = 'Todas';

  function criarChip(rotulo, valor) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = rotulo;
    b.setAttribute('data-magnet', '');
    b.setAttribute('data-categoria', valor);
    b.setAttribute('aria-pressed', valor === categoriaAtiva ? 'true' : 'false');
    return b;
  }

  if (chipsEl) {
    chipsEl.textContent = '';
    chipsEl.appendChild(criarChip('Todas', 'Todas'));
    CATEGORIAS.forEach(function (c) { chipsEl.appendChild(criarChip(c, c)); });

    chipsEl.addEventListener('click', function (e) {
      var chip = e.target && e.target.closest ? e.target.closest('.chip') : null;
      if (!chip || !chipsEl.contains(chip)) return;
      var valor = chip.getAttribute('data-categoria') || 'Todas';
      if (valor === categoriaAtiva) return;
      categoriaAtiva = valor;
      $$('.chip', chipsEl).forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-categoria') === categoriaAtiva ? 'true' : 'false');
      });
      render();
    });
  }

  function criarTag(texto, classe) {
    var s = document.createElement('span');
    s.className = 'tag' + (classe ? ' ' + classe : '');
    s.textContent = texto;
    return s;
  }

  function criarCartao(p) {
    var card = document.createElement('article');
    card.className = 'card';
    card.setAttribute('data-magnet', '');

    var topo = document.createElement('div');
    topo.className = 'card__topo';
    var cat = document.createElement('span');
    cat.className = 'card__cat';
    cat.textContent = p.cat || 'Projeto';
    topo.appendChild(cat);
    var status = criarTag(p.status || 'Sem status', 'tag--status');
    topo.appendChild(status);
    card.appendChild(topo);

    var h3 = document.createElement('h3');
    h3.className = 'card__titulo';
    var a = document.createElement('a');
    a.className = 'card__link';
    a.href = p.url || '#';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = p.nome || 'Projeto sem nome';
    a.setAttribute('aria-label', 'Abrir ' + (p.nome || 'projeto') + ' (site externo, abre em nova aba)');
    h3.appendChild(a);
    card.appendChild(h3);

    var desc = document.createElement('p');
    desc.className = 'card__desc';
    desc.textContent = p.desc || '';
    card.appendChild(desc);

    var tags = document.createElement('div');
    tags.className = 'card__tags';
    if (p.livre) tags.appendChild(criarTag('Software livre', 'tag--forte'));
    if (p.acessivel) tags.appendChild(criarTag('Acessível', 'tag--acess'));
    (Array.isArray(p.tags) ? p.tags : []).forEach(function (t) {
      tags.appendChild(criarTag(t));
    });
    card.appendChild(tags);

    var rodape = document.createElement('div');
    rodape.className = 'card__rodape';
    var lang = document.createElement('span');
    lang.className = 'card__lang';
    lang.textContent = p.lang && p.lang !== '—' ? p.lang : 'Linguagem —';
    rodape.appendChild(lang);
    if (p.estrelas) {
      var estrelas = document.createElement('span');
      estrelas.className = 'card__estrelas';
      estrelas.textContent = '★ ' + formatarNumero(p.estrelas);
      estrelas.setAttribute('aria-label', formatarNumero(p.estrelas) + ' estrelas no GitHub');
      rodape.appendChild(estrelas);
    }
    var abrir = document.createElement('span');
    abrir.className = 'card__abrir';
    abrir.setAttribute('aria-hidden', 'true');
    abrir.textContent = 'Abrir ↗';
    rodape.appendChild(abrir);
    card.appendChild(rodape);

    return card;
  }

  function render() {
    if (!gradeEl) return;

    var q = normalizar(busca ? busca.value.trim() : '');
    var apenasLivre = !!(filtroLivre && filtroLivre.checked);
    var apenasAcessivel = !!(filtroAcessivel && filtroAcessivel.checked);
    var ordem = ordenar ? ordenar.value : 'relevancia';

    var lista = dados.filter(function (p) {
      if (categoriaAtiva !== 'Todas' && p.cat !== categoriaAtiva) return false;
      if (apenasLivre && !p.livre) return false;
      if (apenasAcessivel && !p.acessivel) return false;
      if (!q) return true;
      var alvo = normalizar([p.nome, p.desc, p.cat, (p.tags || []).join(' '), p.lang || ''].join(' '));
      return q.split(/\s+/).every(function (termo) { return alvo.indexOf(termo) !== -1; });
    });

    if (ordem === 'nome') {
      lista.sort(function (a, b) { return String(a.nome).localeCompare(String(b.nome), 'pt-BR'); });
    } else if (ordem === 'estrelas') {
      lista.sort(function (a, b) { return (b.estrelas || 0) - (a.estrelas || 0); });
    } else if (ordem === 'status') {
      var pesos = { 'No ar': 0, 'Em desenvolvimento': 1, 'Pesquisa': 2, 'Pesquisa ativa': 2, 'Protótipo': 3, 'Conceito': 4 };
      lista.sort(function (a, b) {
        var pa = Object.prototype.hasOwnProperty.call(pesos, a.status) ? pesos[a.status] : 9;
        var pb = Object.prototype.hasOwnProperty.call(pesos, b.status) ? pesos[b.status] : 9;
        return pa - pb;
      });
    } else {
      lista.sort(function (a, b) {
        var sa = pontuacao(a), sb = pontuacao(b);
        if (sb !== sa) return sb - sa;
        var ea = a.estrelas || 0, eb = b.estrelas || 0;
        if (eb !== ea) return eb - ea;
        return String(a.nome).localeCompare(String(b.nome), 'pt-BR');
      });
    }

    gradeEl.textContent = '';
    var frag = document.createDocumentFragment();
    lista.forEach(function (p) { frag.appendChild(criarCartao(p)); });
    gradeEl.appendChild(frag);

    var vazio = lista.length === 0;
    gradeEl.hidden = vazio;
    if (vazioEl) vazioEl.hidden = !vazio;
    if (contagemEl) contagemEl.textContent = formatarNumero(lista.length);

    var partes = [];
    if (categoriaAtiva !== 'Todas') partes.push('categoria: ' + categoriaAtiva);
    if (apenasLivre) partes.push('somente software livre');
    if (apenasAcessivel) partes.push('somente acessíveis');
    if (q) partes.push('busca: “' + (busca ? busca.value.trim() : '') + '”');
    if (filtrosAtivosEl) filtrosAtivosEl.textContent = partes.length ? ' · ' + partes.join(' · ') : '';

    var temFiltro = !!(q || categoriaAtiva !== 'Todas' || apenasLivre || apenasAcessivel);
    $$('[data-limpar]').forEach(function (b) {
      if (b.closest('.vazio')) return;
      b.hidden = !temFiltro;
    });
  }

  function limparFiltros() {
    if (busca) busca.value = '';
    if (ordenar) ordenar.value = 'relevancia';
    if (filtroLivre) filtroLivre.checked = false;
    if (filtroAcessivel) filtroAcessivel.checked = false;
    categoriaAtiva = 'Todas';
    if (chipsEl) {
      $$('.chip', chipsEl).forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-categoria') === 'Todas' ? 'true' : 'false');
      });
    }
    render();
    anunciar('Filtros limpos.');
    if (busca) busca.focus();
  }

  if (busca) busca.addEventListener('input', render);
  if (ordenar) ordenar.addEventListener('change', render);
  if (filtroLivre) filtroLivre.addEventListener('change', render);
  if (filtroAcessivel) filtroAcessivel.addEventListener('change', render);
  if (formBusca) formBusca.addEventListener('submit', function (e) { e.preventDefault(); render(); });
  if (busca) busca.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && busca.value) {
      busca.value = '';
      render();
      anunciar('Busca limpa.');
    }
  });
  document.addEventListener('click', function (e) {
    var alvo = e.target && e.target.closest ? e.target.closest('[data-limpar]') : null;
    if (alvo) limparFiltros();
  });

  render();
})();
