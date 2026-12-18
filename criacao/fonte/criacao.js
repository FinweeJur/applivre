/* Criação de sites e apps — interações da página integrada ao AppLivre.
   Reaproveita a barra de acessibilidade do AppLivre (preferências compartilhadas com a página Soberania).
   Sem dependências externas. Acessibilidade, magnet, leitura em voz alta, VLibras sob demanda e busca/filtros do guia. */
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

  /* Altura real da barra de acessibilidade para posicionar o topo fixo logo abaixo. */
  function ajustarAlturaBarra() {
    var barra = document.querySelector('.barra-a11y');
    if (!barra) return;
    var altura = Math.ceil(barra.getBoundingClientRect().height);
    if (altura > 0) raiz.style.setProperty('--altura-barra', altura + 'px');
  }
  ajustarAlturaBarra();
  window.addEventListener('resize', ajustarAlturaBarra);
  if (window.ResizeObserver) {
    var barraObs = document.querySelector('.barra-a11y');
    if (barraObs) new ResizeObserver(ajustarAlturaBarra).observe(barraObs);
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


  /* ═══ BUSCA E FILTROS DO GUIA DE DESIGN ═══ */
  (function guiaDesign() {
    var itens = $$('.guia-item');
    if (!itens.length) return;
    var categorias = $$('.guia-categoria');
    var chips = $$('[data-filtro-cat]');
    var busca = $('#busca-guia');
    var form = $('#form-busca-guia');
    var totalEl = $('#guia-resultado-total');
    var ativosEl = $('#guia-filtros-ativos');
    var vazio = $('#guia-vazio');
    var catAtiva = 'todas';

    function normalizar(s) {
      return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }
    itens.forEach(function (el) {
      el.__busca = normalizar((el.getAttribute('data-busca') || '') + ' ' + (el.textContent || ''));
    });

    function aplicar() {
      var termo = normalizar(busca ? busca.value : '').trim();
      var visiveis = 0;
      itens.forEach(function (el) {
        var okCat = catAtiva === 'todas' || el.getAttribute('data-cat') === catAtiva;
        var okBusca = !termo || el.__busca.indexOf(termo) !== -1;
        var mostrar = okCat && okBusca;
        el.hidden = !mostrar;
        if (mostrar) visiveis += 1;
      });
      categorias.forEach(function (sec) {
        sec.hidden = !sec.querySelector('.guia-item:not([hidden])');
      });
      $$('.guia-subgrupo').forEach(function (grupo) {
        grupo.hidden = !grupo.querySelector('.guia-item:not([hidden])');
      });
      if (totalEl) totalEl.textContent = String(visiveis);
      if (vazio) vazio.hidden = visiveis !== 0;
      if (ativosEl) {
        var partes = [];
        if (catAtiva !== 'todas') {
          var ativo = chips.filter(function (b) { return b.getAttribute('data-filtro-cat') === catAtiva; })[0];
          partes.push('Categoria: ' + (ativo ? (ativo.getAttribute('data-label') || ativo.textContent.trim()) : catAtiva));
        }
        if (termo) partes.push('Busca: “' + busca.value.trim() + '”');
        ativosEl.textContent = partes.join(' · ');
      }
      if (termo || catAtiva !== 'todas') anunciar(visiveis + (visiveis === 1 ? ' item encontrado' : ' itens encontrados'));
    }

    chips.forEach(function (btn) {
      btn.addEventListener('click', function () {
        catAtiva = btn.getAttribute('data-filtro-cat') || 'todas';
        chips.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        aplicar();
      });
    });
    if (busca) busca.addEventListener('input', aplicar);
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      aplicar();
      var alvo = $('#ferramentas');
      if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    aplicar();
  })();

  /* ═══ NAVEGAÇÃO INTERNA POR FETCH ═══
     Contorna a falha de navegação HTTP/2 do domínio (ERR_HTTP2_PROTOCOL_ERROR):
     as páginas do projeto são buscadas por fetch e trocadas no mesmo documento. */
  (function navegacaoLocal() {
    if (!window.history || !window.fetch || !window.DOMParser) return;
    var carregando = false;
    function ehInterna(url) {
      try {
        var u = new URL(url, location.href);
        if (u.origin !== location.origin) return false;
        if (u.pathname === '/soberania' || u.pathname === '/soberania/' || u.pathname.indexOf('/soberania/') === 0) return true;
        if (u.pathname === '/criacao' || u.pathname === '/criacao/' || u.pathname.indexOf('/criacao/') === 0) return true;
        /* Rotas gerais do AppLivre (SPA em página única): também carregadas por fetch. */
        return u.pathname === '/' || u.pathname === '/catalogo' || u.pathname === '/kit' || u.pathname === '/usos';
      } catch (e) { return false; }
    }
    function carregar(destino, empilhar, hash) {
      if (carregando) return;
      carregando = true;
      var u;
      try { u = new URL(destino, location.href); } catch (e) { carregando = false; location.href = destino; return; }
      fetch(u.pathname + u.search, { headers: { 'Accept': 'text/html' }, cache: 'no-cache' })
        .then(function (resposta) {
          if (!resposta.ok) throw new Error('HTTP ' + resposta.status);
          return resposta.text();
        })
        .then(function (html) {
          if (empilhar) {
            try { history.pushState({ soberania: true }, '', u.pathname + u.search + u.hash); } catch (e) { /* ignorado */ }
          }
          document.open();
          document.write(html);
          document.close();
          var destinoHash = hash || u.hash;
          window.setTimeout(function () {
            if (destinoHash) {
              var id = destinoHash.charAt(0) === '#' ? destinoHash.slice(1) : destinoHash;
              var alvo = null;
              try { alvo = document.getElementById(decodeURIComponent(id)); } catch (e) { alvo = document.getElementById(id); }
              if (alvo) { alvo.scrollIntoView(); return; }
            }
            window.scrollTo(0, 0);
          }, 50);
        })
        .catch(function () {
          /* fallback: navegação normal do navegador */
          location.href = destino;
        })
        .then(function () { carregando = false; });
    }
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#') return;
      var u;
      try { u = new URL(a.href, location.href); } catch (err) { return; }
      if (!ehInterna(u.href)) return;
      if (u.pathname === location.pathname && u.search === location.search) return; /* âncora na mesma página */
      e.preventDefault();
      carregar(u.href, true, u.hash);
    });
    window.addEventListener('popstate', function () {
      if (!ehInterna(location.href)) return;
      carregar(location.href, false, location.hash);
    });
  })();
})();
