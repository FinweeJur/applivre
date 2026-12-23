/* Assistente AppLivre + Rádio AppLivre — interações autocontidas, sem dependências.
   Injeta o widget no fim do <body>, funciona na home SPA e nas páginas estáticas. */
(function () {
  'use strict';
  /* Dentro do iframe de navegação persistente o widget já vive na janela de
     cima (com o áudio do rádio); não monta uma segunda cópia aqui. */
  try { if (window.self !== window.top) return; } catch (e) { return; }
  if (window.__applivreWidgetMontado) return;
  window.__applivreWidgetMontado = true;

  var doc = document;
  var navFrame = null;
  var navAtiva = false;
  function docAtivo() {
    try {
      if (navAtiva && navFrame && navFrame.contentDocument && navFrame.contentDocument.documentElement) {
        return navFrame.contentDocument;
      }
    } catch (e) { /* iframe ainda carregando */ }
    return doc;
  }
  var ESTACOES = Array.isArray(window.__AA_ESTACOES) ? window.__AA_ESTACOES : [];
  var RADIO_VERIFICADO = window.__AA_RADIO_VERIFICADO || '';
  var TIPOS = { federal: 'Pública federal', universitaria: 'Universitária', comunitaria: 'Comunitária', popular: 'Popular' };
  var SUGESTOES = [
    'O que é o AppLivre e como usar?',
    'Qual ferramenta gratuita edita vídeo?',
    'O que é o Rádio AppLivre e quais estações tocam?',
    'O que é o stack mínimo para criar um site?',
    'O que é o SoberanIA TecnologIA BR?',
    'O que diz o PL 2338/2023 sobre IA?',
    'Qual a diferença entre Criação e SoberanIA?',
    'Como funciona o Kit Estudante?',
    'Ativar alto contraste'
  ];

  function ic(nome) {
    return '<span class="aa-pi aa-i--' + nome + '" aria-hidden="true"></span>';
  }
  function normalizar(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  function criar(tag, classe, texto) {
    var el = doc.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined && texto !== null) el.textContent = texto;
    return el;
  }
  function lerLS(chave, padrao) {
    try { var v = window.localStorage.getItem(chave); return v === null ? padrao : v; } catch (e) { return padrao; }
  }
  function salvarLS(chave, valor) {
    try { window.localStorage.setItem(chave, String(valor)); } catch (e) { /* modo privado */ }
  }
  function dataBR(iso) {
    var p = String(iso || '').split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(iso || '');
  }

  var root = doc.createElement('div');
  root.id = 'aa-root';
  root.innerHTML =
    '<button type="button" class="aa-fab aa-fab--chat" id="aa-chat-fab" aria-label="Abrir Assistente AppLivre" aria-haspopup="dialog" aria-expanded="false" aria-controls="aa-chat-panel">' + ic('chat') + '</button>' +
    '<button type="button" class="aa-fab aa-fab--radio" id="aa-radio-fab" aria-label="Abrir Rádio AppLivre" aria-haspopup="dialog" aria-expanded="false" aria-controls="aa-radio-panel">' + ic('radio') + '<span class="aa-radio-indicator" id="aa-radio-indicator" hidden aria-hidden="true"></span></button>' +
    '<section class="aa-panel aa-chat" id="aa-chat-panel" role="dialog" aria-labelledby="aa-chat-titulo" hidden>' +
      '<div class="aa-head"><div class="aa-head__marca"><span class="aa-selo" aria-hidden="true">' + ic('chat') + '</span><div class="aa-head__texto"><span class="aa-kicker">IA · conteúdo do site</span><h2 id="aa-chat-titulo">Assistente AppLivre</h2></div></div><button type="button" class="aa-fechar" id="aa-chat-close" aria-label="Fechar Assistente AppLivre">' + ic('close') + '</button></div>' +
      '<div class="aa-msgs" id="aa-chat-msgs" role="log" aria-live="polite" aria-relevant="additions text"></div>' +
      '<div class="aa-sugestoes" id="aa-chat-sugestoes" role="group" aria-label="Perguntas sugeridas"></div>' +
      '<form class="aa-form" id="aa-chat-form" role="search"><label class="aa-sr" for="aa-chat-input">Pergunte ao Assistente AppLivre</label><input id="aa-chat-input" type="text" maxlength="500" placeholder="Pergunte sobre ferramentas, normas, rádio..." autocomplete="off" enterkeyhint="send"><button type="submit" id="aa-chat-send">' + ic('send') + '<span class="aa-sr">Enviar pergunta</span></button></form>' +
      '<p class="aa-nota">Respostas de IA a partir do conteúdo do site; a IA pode errar — confira as fontes. <a href="/soberania/sobre/">Sobre o portal</a></p>' +
    '</section>' +
    '<section class="aa-panel aa-radio-panel" id="aa-radio-panel" role="dialog" aria-labelledby="aa-radio-titulo" hidden>' +
      '<div class="aa-radio-shell">' +
        '<div class="aa-radio-col">' +
          '<div class="aa-radio-head">' +
            '<h2 class="aa-radio-head__titulo" id="aa-radio-titulo"><span class="aa-radio-head__ic" aria-hidden="true">' + ic('radio') + '</span>Índice de rádios</h2>' +
            '<span class="aa-radio-head__conta">' + ESTACOES.length + ' estações</span>' +
            '<button type="button" class="aa-radio-fechar" id="aa-radio-close" aria-label="Fechar Rádio AppLivre" title="Fechar">' + ic('close') + '</button>' +
          '</div>' +
          '<div class="aa-radio-tools">' +
            '<div class="aa-radio-atual"><span class="aa-radio-nome" id="aa-radio-nome">Carregando estações…</span><span class="aa-radio-meta" id="aa-radio-meta"></span></div>' +
            '<div class="aa-radio-ctrl">' +
              '<button type="button" class="aa-rbtn" id="aa-radio-prev" aria-label="Estação anterior" title="Estação anterior">' + ic('prev') + '</button>' +
              '<button type="button" class="aa-rbtn aa-rbtn--play" id="aa-radio-play" aria-label="Tocar estação" title="Tocar">' + ic('play') + '</button>' +
              '<button type="button" class="aa-rbtn" id="aa-radio-next" aria-label="Próxima estação" title="Próxima estação">' + ic('next') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="aa-radio-lista" id="aa-radio-lista" role="region" aria-label="Estações de rádio"></div>' +
        '</div>' +
        '<div class="aa-radio-side">' +
          '<button type="button" class="aa-radio-mute" id="aa-radio-mute" aria-label="Silenciar rádio" aria-pressed="false" title="Silenciar">' + ic('volume') + '</button>' +
          '<div class="aa-slosh" id="aa-radio-volume" role="slider" tabindex="0" aria-label="Volume da rádio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="80" aria-orientation="vertical">' +
            '<span class="aa-slosh__valor" aria-hidden="true">80%</span>' +
            '<div class="aa-slosh__liquido" aria-hidden="true"><span class="aa-slosh__valor">80%</span></div>' +
            '<div class="aa-slosh__marcas" aria-hidden="true"></div>' +
            '<div class="aa-slosh__marca" aria-hidden="true"></div>' +
          '</div>' +
          '<span class="aa-radio-vol-label" id="aa-radio-vol-label" aria-hidden="true">80%</span>' +
        '</div>' +
      '</div>' +
      '<audio id="aa-audio" preload="none"></audio>' +
    '</section>' +
    '<div class="aa-radio-tip" id="aa-radio-tip" role="tooltip" hidden></div>' +
    '<div class="aa-sr" id="aa-status" role="status" aria-live="polite"></div>';

  if (!doc.body) { doc.addEventListener('DOMContentLoaded', function () { doc.body.appendChild(root); }); }
  else doc.body.appendChild(root);

  var $ = function (sel) { return root.querySelector(sel); };
  var statusEl = $('#aa-status');
  function anunciar(msg) {
    if (!statusEl) return;
    statusEl.textContent = '';
    window.setTimeout(function () { statusEl.textContent = msg; }, 30);
  }

  /* ═══════════ ASSISTENTE ═══════════ */
  var chatFab = $('#aa-chat-fab');
  var chatPanel = $('#aa-chat-panel');
  var chatClose = $('#aa-chat-close');
  var chatMsgs = $('#aa-chat-msgs');
  var chatSug = $('#aa-chat-sugestoes');
  var chatForm = $('#aa-chat-form');
  var chatInput = $('#aa-chat-input');
  var chatSend = $('#aa-chat-send');
  var carregandoChat = false;
  var falaAtual = null;
  var falaBotao = null;

  function pararFala() {
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    if (falaBotao) {
      falaBotao.classList.remove('is-falando');
      falaBotao.textContent = 'Ouvir resposta';
    }
    falaAtual = null;
    falaBotao = null;
  }

  function rolarMsgs() {
    if (chatMsgs) chatMsgs.scrollTop = chatMsgs.scrollHeight;
  }

  function adicionarMensagemUsuario(texto) {
    var linha = criar('div', 'aa-msg aa-msg--user');
    var bolha = criar('div', 'aa-bolha', texto);
    linha.appendChild(bolha);
    chatMsgs.appendChild(linha);
    rolarMsgs();
  }

  function adicionarCarregando() {
    var linha = criar('div', 'aa-msg aa-msg--bot');
    linha.id = 'aa-msg-carregando';
    var bolha = criar('div', 'aa-bolha');
    var span = criar('span', 'aa-carregando', 'Consultando o conteúdo do site…');
    bolha.appendChild(span);
    linha.appendChild(bolha);
    chatMsgs.appendChild(linha);
    rolarMsgs();
    return linha;
  }

  function adicionarErro(texto) {
    var linha = criar('div', 'aa-msg aa-msg--bot');
    var bolha = criar('div', 'aa-bolha');
    var p = criar('p', '', texto);
    p.style.margin = '0';
    bolha.appendChild(p);
    linha.appendChild(bolha);
    chatMsgs.appendChild(linha);
    rolarMsgs();
  }

  function urlFonte(f) {
    var u = (f && (f.url || f.rota)) || '#';
    return String(u);
  }

  function criarLinkFonte(f, numero, classe) {
    var url = urlFonte(f);
    var a = criar('a', classe || '', '');
    a.href = url;
    a.textContent = numero !== undefined ? String(numero) : (f.titulo || url);
    if (/^https?:/i.test(url)) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    if (url === '#radio') {
      a.addEventListener('click', function (e) { e.preventDefault(); abrirRadio(); });
    }
    return a;
  }

  function limparMarkdown(s) {
    return String(s || '')
      .replace(/\r/g, '')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '$1 ($2)')
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*/g, '');
  }

  function adicionarResposta(j) {
    var texto = limparMarkdown(j.resposta || 'Sem resposta.');
    var fontes = Array.isArray(j.fontes) ? j.fontes : [];
    var linha = criar('div', 'aa-msg aa-msg--bot');
    var bolha = criar('div', 'aa-bolha');

    var corpo = criar('div', 'aa-resposta');
    var partes = texto.split(/(\[\d+\])/g);
    partes.forEach(function (parte) {
      var m = parte.match(/^\[(\d+)\]$/);
      if (m) {
        var n = Number(m[1]);
        var fonte = fontes.filter(function (f) { return f.indice === n; })[0];
        if (fonte) {
          var url = urlFonte(fonte);
          var a = criar('a', 'aa-cit', String(n));
          a.href = url;
          a.title = 'Abrir fonte ' + n + ': ' + (fonte.titulo || url);
          a.setAttribute('aria-label', 'Abrir fonte ' + n + ': ' + (fonte.titulo || url));
          if (/^https?:/i.test(url)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          if (url === '#radio') a.addEventListener('click', function (e) { e.preventDefault(); abrirRadio(); });
          corpo.appendChild(a);
        } else {
          corpo.appendChild(doc.createTextNode(parte));
        }
      } else if (parte) {
        corpo.appendChild(doc.createTextNode(parte));
      }
    });
    bolha.appendChild(corpo);

    var meta = criar('div', 'aa-msg__meta');
    if (j.provedor === 'Comandos de acessibilidade') {
      meta.textContent = '♿ Acessibilidade do site · recurso aplicado neste navegador.';
    } else {
      var quem = j.semIa ? 'Busca local no site (IA indisponível)' : (j.provedor || j.modelo || 'IA') + (j.modelo ? ' · ' + j.modelo : '');
      meta.textContent = quem + (j.data ? ' · ' + dataBR(j.data) : '') + ' · resposta gerada a partir do conteúdo do AppLivre; confira as fontes.';
    }
    bolha.appendChild(meta);

    var acoes = criar('div', 'aa-msg__acoes');
    if ('speechSynthesis' in window) {
      var btnOuvir = criar('button', 'aa-btn-mini', 'Ouvir resposta');
      btnOuvir.type = 'button';
      btnOuvir.addEventListener('click', function () {
        if (falaBotao === btnOuvir) { pararFala(); return; }
        pararFala();
        var fala = new SpeechSynthesisUtterance(texto.replace(/\[\d+\]/g, ''));
        fala.lang = 'pt-BR';
        fala.rate = 1;
        fala.onend = function () { if (falaBotao === btnOuvir) pararFala(); };
        falaBotao = btnOuvir;
        falaAtual = fala;
        btnOuvir.classList.add('is-falando');
        btnOuvir.textContent = 'Parar leitura';
        try { window.speechSynthesis.speak(fala); } catch (e) { pararFala(); }
      });
      acoes.appendChild(btnOuvir);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      var btnCopiar = criar('button', 'aa-btn-mini', 'Copiar resposta');
      btnCopiar.type = 'button';
      btnCopiar.addEventListener('click', function () {
        navigator.clipboard.writeText(texto).then(function () {
          btnCopiar.textContent = 'Copiado!';
          anunciar('Resposta copiada.');
          window.setTimeout(function () { btnCopiar.textContent = 'Copiar resposta'; }, 1600);
        }).catch(function () { /* sem permissão */ });
      });
      acoes.appendChild(btnCopiar);
    }
    if (acoes.childNodes.length) bolha.appendChild(acoes);

    if (fontes.length) {
      var details = criar('details', 'aa-fontes');
      var summary = criar('summary', '', 'Fontes do site (' + fontes.length + ')');
      details.appendChild(summary);
      var ol = doc.createElement('ol');
      fontes.forEach(function (f, i) {
        var li = doc.createElement('li');
        var a = criarLinkFonte(f, undefined, '');
        a.textContent = '[' + (f.indice || i + 1) + '] ' + (f.titulo || urlFonte(f));
        li.appendChild(a);
        if (f.texto) {
          var small = criar('small', '', f.texto);
          li.appendChild(small);
        }
        ol.appendChild(li);
      });
      details.appendChild(ol);
      bolha.appendChild(details);
    }

    linha.appendChild(bolha);
    chatMsgs.appendChild(linha);
    rolarMsgs();
  }

  function travarChat(travar) {
    carregandoChat = travar;
    if (chatSend) chatSend.disabled = travar;
    Array.prototype.slice.call(chatSug.querySelectorAll('button')).forEach(function (b) { b.disabled = travar; });
  }

  function enviarPerguntaAPI(pergunta) {
    var urls = ['/api/chat', '/api/chat/'];
    var maxTentativas = 3;
    function esperar(i) {
      return new Promise(function (resolve) { window.setTimeout(resolve, 600 + i * 900); });
    }
    function tentar(i) {
      var ctrl = new AbortController();
      var timer = window.setTimeout(function () { ctrl.abort(); }, 35000);
      return fetch(urls[i % urls.length], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ pergunta: pergunta, pathname: location.pathname }),
        cache: 'no-store',
        credentials: 'same-origin',
        signal: ctrl.signal
      }).then(function (resp) {
        return resp.json().catch(function () {
          return { erro: 'Resposta inválida do servidor.' };
        }).then(function (dados) {
          window.clearTimeout(timer);
          if (resp.status >= 500 && i + 1 < maxTentativas) {
            return esperar(i).then(function () { return tentar(i + 1); });
          }
          return { ok: resp.ok, dados: dados };
        });
      }).catch(function (err) {
        window.clearTimeout(timer);
        if (err && err.name === 'AbortError') throw err;
        if (i + 1 < maxTentativas) {
          return esperar(i).then(function () { return tentar(i + 1); });
        }
        throw err;
      });
    }
    return tentar(0);
  }

  function perguntar(pergunta) {
    pergunta = String(pergunta || '').replace(/\s+/g, ' ').trim();
    if (!pergunta || pergunta.length < 3 || carregandoChat) return;
    if (chatSug && !chatSug.hidden) chatSug.hidden = true;
    pararFala();
    var respostaA11y = executarComandoAcessibilidade(pergunta);
    if (respostaA11y) {
      adicionarMensagemUsuario(pergunta);
      adicionarResposta({
        resposta: respostaA11y,
        fontes: [],
        modelo: '',
        provedor: 'Comandos de acessibilidade',
        semIa: false,
        data: new Date().toISOString().slice(0, 10)
      });
      anunciar('Comando de acessibilidade aplicado.');
      return;
    }
    travarChat(true);
    adicionarMensagemUsuario(pergunta);
    var carregando = adicionarCarregando();
    enviarPerguntaAPI(pergunta).then(function (r) {
      if (carregando && carregando.parentNode) carregando.parentNode.removeChild(carregando);
      if (!r.ok || r.dados.erro) {
        adicionarErro(r.dados.erro || 'Não consegui responder agora. Tente de novo em instantes.');
      } else {
        adicionarResposta(r.dados);
        anunciar('Resposta recebida.');
      }
    }).catch(function (err) {
      if (carregando && carregando.parentNode) carregando.parentNode.removeChild(carregando);
      adicionarErro(err && err.name === 'AbortError'
        ? 'A consulta demorou demais. Tente uma pergunta mais curta ou de novo em instantes.'
        : '🔌 Não consegui conectar ao assistente agora (falha de rede). Já tentei 3 vezes. Isso costuma ser temporário: tente de novo em alguns segundos ou recarregue a página com Ctrl+F5.');
    }).finally(function () {
      travarChat(false);
    });
  }

  function montarSugestoes() {
    chatSug.appendChild(criar('span', 'aa-sug-titulo', 'Perguntas sugeridas'));
    SUGESTOES.forEach(function (q) {
      var b = criar('button', 'aa-sug', q);
      b.type = 'button';
      b.addEventListener('click', function () { perguntar(q); });
      chatSug.appendChild(b);
    });
  }

  function boasVindas() {
    var linha = criar('div', 'aa-msg aa-msg--bot');
    var bolha = criar('div', 'aa-bolha');
    bolha.appendChild(criar('div', '', 'Oi! 👋 Sou o Assistente AppLivre, seu guia para usar o site.'));
    var p = criar('p', '', 'Conheço o catálogo de 312 ferramentas gratuitas, os kits, as receitas de usos, o guia de Criação de sites e apps, o SoberanIA TecnologIA BR e o Rádio AppLivre. Escolha uma pergunta sugerida abaixo ou escreva a sua. 💡 Você também pode pedir aqui "ativar alto contraste", "aumentar o texto" ou "pausar animações".');
    p.style.margin = '.45rem 0 0';
    bolha.appendChild(p);
    linha.appendChild(bolha);
    chatMsgs.appendChild(linha);
  }

  function sincronizarPainelAberto() {
    root.classList.toggle('aa-painel-aberto', !chatPanel.hidden || !radioPanel.hidden);
  }
  function abrirChat() {
    fecharRadio(false);
    chatPanel.hidden = false;
    sincronizarPainelAberto();
    chatFab.setAttribute('aria-expanded', 'true');
    chatFab.setAttribute('aria-label', 'Fechar Assistente AppLivre');
    try { chatInput.focus({ preventScroll: true }); } catch (e) {}
  }
  function fecharChat(devolverFoco) {
    if (chatPanel.hidden) return;
    chatPanel.hidden = true;
    sincronizarPainelAberto();
    chatFab.setAttribute('aria-expanded', 'false');
    chatFab.setAttribute('aria-label', 'Abrir Assistente AppLivre');
    pararFala();
    if (devolverFoco) { try { chatFab.focus({ preventScroll: true }); } catch (e) {} }
  }

  chatFab.addEventListener('click', function () { if (chatPanel.hidden) abrirChat(); else fecharChat(true); });
  chatClose.addEventListener('click', function () { fecharChat(true); });
  chatForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = chatInput.value.trim();
    if (!q) return;
    chatInput.value = '';
    perguntar(q);
  });
  chatSug.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var botoes = Array.prototype.slice.call(chatSug.querySelectorAll('button'));
    var atual = botoes.indexOf(doc.activeElement);
    if (atual === -1) return;
    e.preventDefault();
    var proximo = e.key === 'ArrowRight' ? atual + 1 : atual - 1;
    if (proximo < 0) proximo = botoes.length - 1;
    if (proximo >= botoes.length) proximo = 0;
    botoes[proximo].focus();
  });

  /* ═══════════ RÁDIO ═══════════
     Índice no mesmo desenho do player do Controle Popular: cabeçalho, lista
     agrupada por categoria (com efeito de proximidade e dica no hover) e
     coluna de volume com medidor de líquido. Mantém play e anterior/próxima. */
  var radioFab = $('#aa-radio-fab');
  var radioPanel = $('#aa-radio-panel');
  var radioClose = $('#aa-radio-close');
  var radioNome = $('#aa-radio-nome');
  var radioMetaEl = $('#aa-radio-meta');
  var radioPlay = $('#aa-radio-play');
  var radioPrev = $('#aa-radio-prev');
  var radioNext = $('#aa-radio-next');
  var radioMute = $('#aa-radio-mute');
  var radioVolLabel = $('#aa-radio-vol-label');
  var radioLista = $('#aa-radio-lista');
  var radioTip = $('#aa-radio-tip');
  var audio = $('#aa-audio');
  var radioIndicador = $('#aa-radio-indicator');
  var estacaoAtualId = null;
  var tocandoRadio = false;
  var sintonizando = false;
  var hlsPlayer = null;
  var hlsCarregandoPromise = null;
  var timerSintonizando = null;
  var ESTACAO_PADRAO = 'radio-brasil-de-fato';
  var volumeRadio = parseFloat(lerLS('applivre-radio:volume', '0.8'));
  if (!(volumeRadio >= 0 && volumeRadio <= 1)) volumeRadio = 0.8;
  var mudoRadio = lerLS('applivre-radio:mudo', '0') === '1';
  var estacaoSalva = lerLS('applivre-radio:estacao', '');
  var linhasRadio = {};
  var ORDEM_TIPOS = ['federal', 'universitaria', 'comunitaria', 'popular'];
  var ROTULO_GRUPO = { federal: 'Pública federal', universitaria: 'Universitária', comunitaria: 'Comunitária', popular: 'Popular' };
  var ORDEM_REGIOES = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul', 'America Latina', 'Africa', 'Asia e Caribe'];
  var NOME_ESTADO = {
    AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará',
    DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão',
    MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará',
    PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro',
    RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima',
    SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins'
  };

  function acharEstacao(id) {
    for (var i = 0; i < ESTACOES.length; i++) if (ESTACOES[i].id === id) return ESTACOES[i];
    return null;
  }
  function localEstacao(e) {
    return [e.cidade, e.uf, e.paisNome].filter(Boolean).join(', ');
  }
  function localCurto(e) {
    var pais = String(e.pais || '').toUpperCase();
    if (pais === 'BR') {
      var uf = e.uf ? String(e.uf).toUpperCase() : '';
      return uf ? 'BR · ' + uf : 'BR';
    }
    return pais || String(e.paisNome || '').slice(0, 2).toUpperCase();
  }
  function iniciaisEstacao(nome) {
    var limpo = String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9\s]/g, ' ');
    var palavras = limpo.split(/\s+/).filter(function (p) {
      return p.length > 0 && !/^(de|da|do|das|dos|fm|am|radio)$/i.test(p);
    });
    var letras = palavras.length === 1
      ? palavras[0].slice(0, 2).toUpperCase()
      : palavras.slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('');
    if (!letras) letras = limpo.replace(/\s+/g, '').slice(0, 2).toUpperCase();
    return letras || 'R';
  }
  function nomeDoEstado(e) {
    var uf = e.uf ? String(e.uf).trim().toUpperCase() : '';
    return uf ? (NOME_ESTADO[uf] || uf) : '\uffff';
  }
  function compararEstacoes(a, b) {
    var ra = ORDEM_REGIOES.indexOf(a.regiao), rb = ORDEM_REGIOES.indexOf(b.regiao);
    if (ra !== rb) return ra - rb;
    if (a.pais === 'BR' && b.pais === 'BR') {
      var ea = nomeDoEstado(a), eb = nomeDoEstado(b);
      if (ea !== eb) return ea.localeCompare(eb, 'pt-BR');
    } else if (a.pais !== b.pais) {
      return String(a.paisNome || a.pais).localeCompare(String(b.paisNome || b.pais), 'pt-BR');
    }
    return String(a.nome).localeCompare(String(b.nome), 'pt-BR');
  }
  var ESTACOES_ORDENADAS = ESTACOES.slice().sort(function (a, b) {
    var ta = ORDEM_TIPOS.indexOf(a.tipo), tb = ORDEM_TIPOS.indexOf(b.tipo);
    if (ta !== tb) return (ta === -1 ? 99 : ta) - (tb === -1 ? 99 : tb);
    return compararEstacoes(a, b);
  });

  /* Dica (hover tip) com a descrição da estação, como no Controle Popular:
     abre após 1 s no mouse e na hora no teclado; some ao sair, clicar ou rolar. */
  var tipTimer = null;
  var tipBotao = null;
  function posicionarTooltipRadio(botao) {
    if (!radioTip || !botao) return;
    var r = botao.getBoundingClientRect();
    var tw = radioTip.offsetWidth || 208;
    var th = radioTip.offsetHeight || 48;
    var vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.max(8, Math.min(r.left, vw - tw - 8));
    var top = r.top - th - 6;
    if (top < 8) top = r.bottom + 6;
    if (top + th > vh - 8) top = Math.max(8, vh - th - 8);
    radioTip.style.left = Math.round(left) + 'px';
    radioTip.style.top = Math.round(top) + 'px';
  }
  function esconderTooltipRadio() {
    if (tipTimer) { window.clearTimeout(tipTimer); tipTimer = null; }
    if (tipBotao) { tipBotao.removeAttribute('aria-describedby'); tipBotao = null; }
    if (radioTip) radioTip.hidden = true;
  }
  function mostrarTooltipRadio(id, botao) {
    var e = acharEstacao(id);
    if (!e || !radioTip || !botao) return;
    if (tipTimer) { window.clearTimeout(tipTimer); tipTimer = null; }
    if (tipBotao && tipBotao !== botao) tipBotao.removeAttribute('aria-describedby');
    tipBotao = botao;
    radioTip.textContent = e.descricao || e.programacao || e.nome;
    radioTip.hidden = false;
    botao.setAttribute('aria-describedby', 'aa-radio-tip');
    posicionarTooltipRadio(botao);
  }
  function agendarTooltipRadio(id, botao) {
    if (tipTimer) window.clearTimeout(tipTimer);
    tipTimer = window.setTimeout(function () {
      tipTimer = null;
      mostrarTooltipRadio(id, botao);
    }, 1000);
  }

  function renderListaRadio() {
    radioLista.textContent = '';
    linhasRadio = {};
    if (!ESTACOES_ORDENADAS.length) {
      radioLista.appendChild(criar('p', 'aa-radio-vazio', 'Nenhuma estação disponível.'));
      return;
    }
    ORDEM_TIPOS.forEach(function (tipo) {
      var grupo = ESTACOES_ORDENADAS.filter(function (e) { return e.tipo === tipo; });
      if (!grupo.length) return;
      var bloco = criar('div', 'aa-radio-grupo');
      bloco.appendChild(criar('p', 'aa-radio-grupo__titulo', ROTULO_GRUPO[tipo] || TIPOS[tipo] || tipo));
      var ul = doc.createElement('ul');
      ul.className = 'aa-radio-grupo__lista';
      grupo.forEach(function (e) {
        var li = doc.createElement('li');
        li.className = 'aa-radio-item';
        li.setAttribute('data-aa-prox', '');
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'aa-estacao';
        b.setAttribute('data-id', e.id);
        b.setAttribute('aria-label', e.nome + ' — ' + localEstacao(e));
        var logo = criar('span', 'aa-estacao__logo', iniciaisEstacao(e.nome));
        logo.setAttribute('aria-hidden', 'true');
        var nome = criar('span', 'aa-estacao__nome', e.nome);
        var status = criar('span', 'aa-estacao__status', 'Sintonizando…');
        status.hidden = true;
        var local = criar('span', 'aa-estacao__local', localCurto(e));
        local.setAttribute('aria-hidden', 'true');
        var acao = criar('span', 'aa-estacao__acao aa-pi aa-i--play');
        acao.setAttribute('aria-hidden', 'true');
        b.appendChild(logo);
        b.appendChild(nome);
        b.appendChild(status);
        b.appendChild(local);
        b.appendChild(acao);
        b.addEventListener('pointerdown', esconderTooltipRadio);
        b.addEventListener('mouseenter', function () { agendarTooltipRadio(e.id, b); });
        b.addEventListener('mouseleave', esconderTooltipRadio);
        b.addEventListener('focus', function () { mostrarTooltipRadio(e.id, b); });
        b.addEventListener('blur', esconderTooltipRadio);
        b.addEventListener('click', function () { esconderTooltipRadio(); tocarEstacao(e.id); });
        li.appendChild(b);
        ul.appendChild(li);
        linhasRadio[e.id] = { botao: b, status: status, acao: acao };
      });
      bloco.appendChild(ul);
      radioLista.appendChild(bloco);
    });
  }
  function atualizarSelecaoRadio() {
    Object.keys(linhasRadio).forEach(function (id) {
      var linha = linhasRadio[id];
      var ativa = id === estacaoAtualId;
      linha.botao.classList.toggle('is-ativa', ativa);
      if (ativa) linha.botao.setAttribute('aria-current', 'true');
      else linha.botao.removeAttribute('aria-current');
    });
  }
  function atualizarAcoesLinhas() {
    Object.keys(linhasRadio).forEach(function (id) {
      var linha = linhasRadio[id];
      var ativa = id === estacaoAtualId;
      var tocando = ativa && tocandoRadio;
      var carregando = ativa && sintonizando;
      linha.status.hidden = !carregando;
      linha.botao.classList.toggle('is-tocando', tocando);
      linha.botao.classList.toggle('is-sintonizando', carregando);
      linha.acao.className = 'aa-estacao__acao aa-pi ' + (tocando ? 'aa-i--pause' : 'aa-i--play');
    });
  }
  function garantirLinhaVisivel(id) {
    var linha = linhasRadio[id];
    if (!linha) return;
    var lr = radioLista.getBoundingClientRect();
    var br = linha.botao.getBoundingClientRect();
    if (br.top < lr.top + 4) radioLista.scrollTop -= (lr.top + 4 - br.top) + 26;
    else if (br.bottom > lr.bottom - 4) radioLista.scrollTop += (br.bottom - lr.bottom + 4) + 26;
  }
  function atualizarBotoesRadio(estado) {
    // estado: 'parado' | 'carregando' | 'tocando' | 'pausado'
    tocandoRadio = estado === 'tocando';
    sintonizando = estado === 'carregando';
    var e = acharEstacao(estacaoAtualId);
    radioIndicador.hidden = !tocandoRadio;
    if (!e) {
      radioPlay.innerHTML = ic('play');
      radioPlay.setAttribute('aria-label', 'Tocar estação');
      radioPlay.setAttribute('title', 'Tocar');
      radioNome.textContent = 'Escolha uma estação';
      radioNome.removeAttribute('title');
      radioMetaEl.textContent = ESTACOES.length + ' estações verificadas' + (RADIO_VERIFICADO ? ' em ' + dataBR(RADIO_VERIFICADO) : '') + '.';
      radioMetaEl.removeAttribute('title');
      atualizarAcoesLinhas();
      return;
    }
    radioNome.textContent = e.nome;
    radioNome.setAttribute('title', e.nome);
    var meta = (TIPOS[e.tipo] || e.tipo) + ' · ' + localEstacao(e) + (e.frequencia ? ' · ' + e.frequencia : '');
    if (estado === 'carregando') meta = 'Sintonizando… · ' + meta;
    else if (estado === 'parado' && radioMetaEl.getAttribute('data-erro') === '1') meta = 'Não foi possível tocar esta estação. Tente outra.';
    else if (e.programacao) meta += ' · ' + e.programacao;
    radioMetaEl.textContent = meta;
    radioMetaEl.setAttribute('title', meta);
    radioPlay.innerHTML = ic(tocandoRadio ? 'pause' : 'play');
    radioPlay.setAttribute('aria-label', tocandoRadio ? 'Pausar ' + e.nome : 'Tocar ' + e.nome);
    radioPlay.setAttribute('title', tocandoRadio ? 'Pausar' : 'Tocar');
    radioFab.setAttribute('aria-label', tocandoRadio ? 'Rádio AppLivre: tocando ' + e.nome + ' — abrir player' : 'Abrir Rádio AppLivre');
    atualizarAcoesLinhas();
  }
  function selecionarEstacao(id, salvar, rolarLinha) {
    var e = acharEstacao(id);
    if (!e) return;
    estacaoAtualId = e.id;
    radioMetaEl.setAttribute('data-erro', '0');
    if (salvar !== false) salvarLS('applivre-radio:estacao', e.id);
    atualizarSelecaoRadio();
    atualizarBotoesRadio(tocandoRadio ? 'tocando' : 'parado');
    if (rolarLinha) garantirLinhaVisivel(e.id);
  }
  function destruirHls() {
    if (hlsPlayer) {
      try { hlsPlayer.destroy(); } catch (e) {}
      hlsPlayer = null;
    }
  }
  function pararAudioRadio() {
    destruirHls();
    try { audio.pause(); } catch (e) {}
    try { audio.removeAttribute('src'); audio.load(); } catch (e) {}
    audio.onplaying = null;
    audio.onpause = null;
    audio.onerror = null;
  }
  function limparTimerSintonizando() {
    if (timerSintonizando) { window.clearTimeout(timerSintonizando); timerSintonizando = null; }
  }
  function falhaRadio(e) {
    limparTimerSintonizando();
    sintonizando = false;
    tocandoRadio = false;
    if (estacaoAtualId === (e && e.id)) pararAudioRadio();
    radioMetaEl.setAttribute('data-erro', '1');
    atualizarBotoesRadio('parado');
    anunciar('Não foi possível tocar ' + (e ? e.nome : 'a estação') + '. Tente outra estação.');
  }
  function suportaHlsNativo() {
    return !!(audio.canPlayType && audio.canPlayType('application/vnd.apple.mpegurl'));
  }
  function carregarHlsJs() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (hlsCarregandoPromise) return hlsCarregandoPromise;
    hlsCarregandoPromise = new Promise(function (resolve, reject) {
      var s = doc.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
      s.async = true;
      s.onload = function () {
        hlsCarregandoPromise = null;
        if (window.Hls) resolve(window.Hls); else reject(new Error('Hls ausente'));
      };
      s.onerror = function () { hlsCarregandoPromise = null; reject(new Error('Falha ao carregar hls.js')); };
      doc.head.appendChild(s);
    });
    return hlsCarregandoPromise;
  }
  function tocarEstacao(id, rolarLinha) {
    var e = acharEstacao(id);
    if (!e) return;
    if (estacaoAtualId === e.id && tocandoRadio) {
      audio.pause();
      atualizarBotoesRadio('pausado');
      anunciar('Rádio pausada.');
      return;
    }
    if (estacaoAtualId === e.id && sintonizando) return;
    estacaoAtualId = e.id;
    salvarLS('applivre-radio:estacao', e.id);
    radioMetaEl.setAttribute('data-erro', '0');
    atualizarSelecaoRadio();
    atualizarBotoesRadio('carregando');
    if (rolarLinha) garantirLinhaVisivel(e.id);
    anunciar('Sintonizando ' + e.nome + '.');
    pararAudioRadio();
    limparTimerSintonizando();
    timerSintonizando = window.setTimeout(function () {
      if (estacaoAtualId === e.id && sintonizando) falhaRadio(e);
    }, 12000);
    audio.volume = volumeRadio;
    audio.muted = mudoRadio;

    audio.onplaying = function () {
      limparTimerSintonizando();
      radioMetaEl.setAttribute('data-erro', '0');
      atualizarBotoesRadio('tocando');
      anunciar('Tocando ' + e.nome + '.');
    };
    audio.onpause = function () {
      if (audio.ended) return;
      if (estacaoAtualId === e.id && !sintonizando) atualizarBotoesRadio('pausado');
    };
    audio.onerror = function () {
      if (estacaoAtualId === e.id) falhaRadio(e);
    };

    if (e.formato === 'hls' && !suportaHlsNativo()) {
      carregarHlsJs().then(function (Hls) {
        if (estacaoAtualId !== e.id) return;
        if (!Hls || !Hls.isSupported || !Hls.isSupported()) { falhaRadio(e); return; }
        hlsPlayer = new Hls({ enableWorker: true, lowLatencyMode: false });
        hlsPlayer.loadSource(e.stream);
        hlsPlayer.attachMedia(audio);
        hlsPlayer.on(Hls.Events.MANIFEST_PARSED, function () {
          if (estacaoAtualId !== e.id) return;
          audio.play().catch(function (err) {
            if (err && err.name === 'AbortError') return;
            falhaRadio(e);
          });
        });
        hlsPlayer.on(Hls.Events.ERROR, function (ev, data) {
          if (data && data.fatal && estacaoAtualId === e.id) falhaRadio(e);
        });
      }).catch(function () { if (estacaoAtualId === e.id) falhaRadio(e); });
    } else {
      audio.src = e.stream;
      try { audio.load(); } catch (err) {}
      var p = audio.play();
      if (p && p.catch) p.catch(function (err) {
        if (err && err.name === 'AbortError') return;
        if (estacaoAtualId === e.id) falhaRadio(e);
      });
    }
  }
  function pausarRadio() {
    if (tocandoRadio) {
      audio.pause();
      atualizarBotoesRadio('pausado');
      anunciar('Rádio pausada.');
    }
  }
  function abrirRadio() {
    fecharChat(false);
    radioPanel.hidden = false;
    sincronizarPainelAberto();
    radioFab.setAttribute('aria-expanded', 'true');
    try { radioClose.focus({ preventScroll: true }); } catch (e) {}
  }
  function fecharRadio(devolverFoco) {
    if (radioPanel.hidden) return;
    esconderTooltipRadio();
    radioPanel.hidden = true;
    sincronizarPainelAberto();
    radioFab.setAttribute('aria-expanded', 'false');
    if (devolverFoco) { try { radioFab.focus({ preventScroll: true }); } catch (e) {} }
  }
  radioFab.addEventListener('click', function () { if (radioPanel.hidden) abrirRadio(); else fecharRadio(true); });
  radioClose.addEventListener('click', function () { fecharRadio(true); });
  radioPlay.addEventListener('click', function () {
    if (!estacaoAtualId) {
      var primeira = ESTACOES_ORDENADAS[0];
      if (primeira) tocarEstacao(primeira.id, true);
      return;
    }
    if (tocandoRadio) {
      audio.pause();
      atualizarBotoesRadio('pausado');
      anunciar('Rádio pausada.');
    } else {
      tocarEstacao(estacaoAtualId);
    }
  });
  function vizinha(delta) {
    var lista = ESTACOES_ORDENADAS;
    if (!lista.length) return null;
    var idx = -1;
    for (var i = 0; i < lista.length; i++) if (lista[i].id === estacaoAtualId) { idx = i; break; }
    if (idx === -1) idx = delta > 0 ? -1 : 0;
    var prox = (idx + delta + lista.length) % lista.length;
    return lista[prox];
  }
  radioPrev.addEventListener('click', function () { var e = vizinha(-1); if (e) tocarEstacao(e.id, true); });
  radioNext.addEventListener('click', function () { var e = vizinha(1); if (e) tocarEstacao(e.id, true); });

  /* Volume com medidor de líquido (adaptação do Slosh Gauge do Controle Popular). */
  function nivelVolumeAtual() {
    return mudoRadio ? 0 : Math.round(volumeRadio * 100);
  }
  function atualizarUIvolume() {
    var n = Math.round(volumeRadio * 100);
    var exib = (mudoRadio || volumeRadio === 0) ? 'mudo' : n + '%';
    if (radioVolLabel) radioVolLabel.textContent = exib;
    audio.volume = volumeRadio;
    audio.muted = mudoRadio;
    if (radioMute) {
      radioMute.setAttribute('aria-pressed', mudoRadio ? 'true' : 'false');
      radioMute.setAttribute('aria-label', mudoRadio ? 'Reativar som da rádio' : 'Silenciar rádio');
      radioMute.setAttribute('title', mudoRadio ? 'Ativar som' : 'Silenciar');
      var nomeIcone = (mudoRadio || volumeRadio === 0) ? 'mute' : 'volume';
      if (radioMute.getAttribute('data-icone') !== nomeIcone) {
        radioMute.innerHTML = ic(nomeIcone);
        radioMute.setAttribute('data-icone', nomeIcone);
      }
    }
  }
  function aoMudarVolume(n) {
    n = Math.max(0, Math.min(100, Math.round(n)));
    volumeRadio = n / 100;
    if (n > 0) mudoRadio = false;
    atualizarUIvolume();
    if (sloshVolume) sloshVolume.definir(nivelVolumeAtual());
    salvarLS('applivre-radio:volume', volumeRadio.toFixed(2));
    salvarLS('applivre-radio:mudo', mudoRadio ? '1' : '0');
  }
  var sloshVolume = (function () {
    var raiz = $('#aa-radio-volume');
    if (!raiz) return null;
    var liquido = raiz.querySelector('.aa-slosh__liquido');
    var marca = raiz.querySelector('.aa-slosh__marca');
    var textos = raiz.querySelectorAll('.aa-slosh__valor');
    var passoH = 1 / 120, dtMax = 0.05, ganhoInclinacao = 0.07, inclinacaoMax = 30;
    var repousoPos = 0.05, repousoVel = 2, passo = 2, grande = 10, faixa = 10;
    var viscosidade = 0.15, salpicos = 0.42, inclinacao = 0.45;
    var sim = { x: 0, v: 0, L: 0, raf: 0, ultimo: 0 };
    var pegada = null;
    function limitar(v, a, b) { return Math.min(b, Math.max(a, v)); }
    function reduzido() {
      var porPref = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return porPref || doc.documentElement.getAttribute('data-movimento') === 'off';
    }
    function pintar() {
      var W = raiz.offsetWidth || 56;
      var Hh = raiz.offsetHeight || 300;
      var th = reduzido() ? 0 : limitar(inclinacao * sim.v * ganhoInclinacao, -inclinacaoMax, inclinacaoMax);
      var inclinar = (Math.tan((th * Math.PI) / 180) * W) / 2;
      var topo = 100 - sim.x;
      if (liquido) liquido.style.clipPath = 'polygon(0 calc(' + topo + '% + ' + inclinar + 'px), 100% calc(' + topo + '% - ' + inclinar + 'px), 100% 100%, 0 100%)';
      if (marca) marca.style.transform = 'translateY(' + ((100 - sim.L) * Hh) / 100 + 'px)';
    }
    function anunciar() {
      var n = Math.round(sim.L);
      var s = n + '%';
      raiz.setAttribute('aria-valuenow', String(n));
      Array.prototype.slice.call(textos).forEach(function (t) { t.textContent = s; });
    }
    function bater(agora) {
      var s = sim;
      var dt = s.ultimo ? Math.min((agora - s.ultimo) / 1000, dtMax) : passoH;
      s.ultimo = agora;
      if (reduzido()) {
        s.x = s.L;
        s.v = 0;
      } else {
        var k = 1224 - 1044 * viscosidade;
        var zeta = 0.26 - 0.17 * viscosidade;
        var c = 2 * zeta * Math.sqrt(k);
        var nPassos = Math.ceil(dt / passoH), h = dt / nPassos;
        for (; nPassos > 0; nPassos -= 1) {
          s.v = s.v * Math.exp(-c * h) + k * (s.L - s.x) * h;
          s.x += s.v * h;
          if (s.x > 100) { s.x = 100; s.v = -s.v * salpicos; }
          else if (s.x < 0) { s.x = 0; s.v = -s.v * salpicos; }
        }
        if (!pegada && Math.abs(s.L - s.x) < repousoPos && Math.abs(s.v) < repousoVel) {
          s.x = s.L;
          s.v = 0;
        }
      }
      pintar();
      var estacionado = !pegada && s.x === s.L && s.v === 0;
      if (estacionado) {
        s.raf = 0;
        s.ultimo = 0;
      } else {
        s.raf = window.requestAnimationFrame(bater);
      }
    }
    function acordar() {
      if (!sim.raf) sim.raf = window.requestAnimationFrame(bater);
    }
    function definir(L, instantaneo) {
      var s = sim;
      s.L = limitar(L, 0, 100);
      if (instantaneo) { s.x = s.L; s.v = 0; }
      anunciar();
      pintar();
      acordar();
    }
    function nivelEm(clientY, g) {
      var h = raiz.offsetHeight || g.rect.height;
      return limitar(((g.rect.bottom - clientY) / g.escala / h) * 100, 0, 100);
    }
    function reportar() {
      var g = pegada;
      var n = Math.round(sim.L);
      if (g && n !== g.enviado) {
        g.enviado = n;
        aoMudarVolume(n);
      }
    }
    function pressionar(e) {
      if (pegada || e.button !== 0) return;
      var rect = raiz.getBoundingClientRect();
      var escala = rect.height / (raiz.offsetHeight || rect.height) || 1;
      var yMarca = rect.top + ((100 - sim.L) / 100) * rect.height;
      var g = {
        id: e.pointerId, rect: rect, escala: escala,
        faixa: Math.abs(e.clientY - yMarca) <= faixa * escala,
        agarre: null, inicio: sim.L, enviado: NaN
      };
      pegada = g;
      try { raiz.setPointerCapture(e.pointerId); } catch (err) {}
      raiz.setAttribute('data-held', 'true');
      if (g.faixa) {
        acordar();
      } else {
        definir(nivelEm(e.clientY, g));
        reportar();
      }
    }
    function mover(e) {
      var g = pegada;
      if (!g || g.id !== e.pointerId) return;
      var em = nivelEm(e.clientY, g);
      if (g.faixa && g.agarre === null) {
        g.agarre = sim.L - em;
        return;
      }
      definir(em + (g.agarre || 0));
      reportar();
    }
    function soltar(e, motivo) {
      var g = pegada;
      if (!g || g.id !== e.pointerId) return;
      pegada = null;
      try { raiz.releasePointerCapture(e.pointerId); } catch (err) {}
      raiz.removeAttribute('data-held');
      if (motivo === 'escape') {
        definir(g.inicio, true);
        aoMudarVolume(Math.round(g.inicio));
      } else {
        acordar();
      }
    }
    function tecla(e) {
      if (e.key === 'Escape') {
        if (pegada) soltar({ pointerId: pegada.id }, 'escape');
        return;
      }
      var L = sim.L;
      var d = e.shiftKey ? grande : passo;
      var mapa = {
        ArrowUp: L + d, ArrowRight: L + d, ArrowDown: L - d, ArrowLeft: L - d,
        PageUp: L + grande, PageDown: L - grande, Home: 0, End: 100
      };
      if (!(e.key in mapa)) return;
      e.preventDefault();
      var proximo = mapa[e.key];
      definir(proximo, true);
      aoMudarVolume(Math.round(proximo));
    }
    raiz.addEventListener('pointerdown', pressionar);
    raiz.addEventListener('pointermove', mover);
    raiz.addEventListener('pointerup', function (e) { soltar(e); });
    raiz.addEventListener('pointercancel', function (e) { soltar(e, 'cancelar'); });
    raiz.addEventListener('lostpointercapture', function (e) { soltar(e, 'cancelar'); });
    raiz.addEventListener('keydown', tecla);
    window.addEventListener('resize', pintar);
    return { definir: definir, acordar: acordar };
  })();

  radioMute.addEventListener('click', function () {
    mudoRadio = !mudoRadio;
    atualizarUIvolume();
    if (sloshVolume) sloshVolume.definir(nivelVolumeAtual());
    salvarLS('applivre-radio:mudo', mudoRadio ? '1' : '0');
    anunciar(mudoRadio ? 'Rádio sem som.' : 'Som da rádio ativado.');
  });

  /* Efeito de proximidade na lista (LineSidebar do Controle Popular): o item
     sob o ponteiro acende a barra de acento e desliza 4 px. Desligado no
     toque, em prefers-reduced-motion e quando as animações estão pausadas. */
  function iniciarProximidadeRadio() {
    if (!radioLista || !window.matchMedia) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cont = radioLista;
    var itens = [], atuais = [], alvos = [];
    var ponteiro = null, raf = 0, ultimo = 0;
    var raio = 100, tau = 0.1;
    function curva(p) { return p * p * (3 - 2 * p); }
    function movimentoPausado() {
      return doc.documentElement.getAttribute('data-movimento') === 'off';
    }
    function medir() {
      var agora = Array.prototype.slice.call(cont.querySelectorAll('[data-aa-prox]'));
      if (agora.length !== itens.length || agora.some(function (el, i) { return el !== itens[i]; })) {
        atuais = agora.map(function (_, i) { return atuais[i] || 0; });
        alvos = agora.map(function (_, i) { return alvos[i] || 0; });
        itens = agora;
      }
    }
    function quadro(agora) {
      var dt = Math.min((agora - ultimo) / 1000, 0.05);
      ultimo = agora;
      var k = 1 - Math.exp(-dt / tau);
      medir();
      if (movimentoPausado()) {
        for (var z = 0; z < itens.length; z += 1) {
          atuais[z] = 0; alvos[z] = 0;
          itens[z].style.setProperty('--aa-prox', '0');
        }
        raf = 0;
        return;
      }
      var r = cont.getBoundingClientRect();
      var dentro = !!ponteiro && ponteiro.x >= r.left && ponteiro.x <= r.right && ponteiro.y >= r.top && ponteiro.y <= r.bottom;
      if (!dentro || !ponteiro) {
        for (var i = 0; i < itens.length; i += 1) alvos[i] = 0;
      } else {
        var sob = -1;
        for (var j = 0; j < itens.length; j += 1) {
          var rj = itens[j].getBoundingClientRect();
          if (ponteiro.x >= rj.left && ponteiro.x <= rj.right && ponteiro.y >= rj.top && ponteiro.y <= rj.bottom) {
            sob = j;
            break;
          }
        }
        for (var q = 0; q < itens.length; q += 1) {
          if (sob >= 0) { alvos[q] = q === sob ? 1 : 0; continue; }
          var ri = itens[q].getBoundingClientRect();
          var dx = Math.max(ri.left - ponteiro.x, 0, ponteiro.x - ri.right);
          var dy = Math.max(ri.top - ponteiro.y, 0, ponteiro.y - ri.bottom);
          var dist = Math.sqrt(dx * dx + dy * dy);
          alvos[q] = curva(Math.max(0, 1 - dist / raio));
        }
      }
      var mexendo = false;
      for (var m = 0; m < itens.length; m += 1) {
        var alvo = alvos[m] || 0, atual = atuais[m] || 0;
        var proximo = atual + (alvo - atual) * k;
        var parado = Math.abs(alvo - proximo) < 0.0015;
        var valor = parado ? alvo : proximo;
        atuais[m] = valor;
        itens[m].style.setProperty('--aa-prox', valor.toFixed(4));
        if (!parado) mexendo = true;
      }
      raf = mexendo ? window.requestAnimationFrame(quadro) : 0;
    }
    function acordar() {
      if (movimentoPausado()) return;
      if (!raf) {
        ultimo = window.performance ? window.performance.now() : Date.now();
        raf = window.requestAnimationFrame(quadro);
      }
    }
    document.addEventListener('pointermove', function (e) {
      ponteiro = { x: e.clientX, y: e.clientY };
      acordar();
    }, { passive: true });
    document.addEventListener('pointerleave', function () { ponteiro = null; acordar(); });
    window.addEventListener('blur', function () { ponteiro = null; acordar(); });
    radioLista.addEventListener('scroll', acordar, { passive: true });
  }

  radioLista.addEventListener('scroll', function () {
    if (radioTip && !radioTip.hidden && tipBotao) posicionarTooltipRadio(tipBotao);
  }, { passive: true });
  window.addEventListener('resize', function () {
    if (radioTip && !radioTip.hidden && tipBotao) posicionarTooltipRadio(tipBotao);
  });

  montarSugestoes();
  boasVindas();
  renderListaRadio();
  if (ESTACOES.length) {
    var inicial = acharEstacao(estacaoSalva) || acharEstacao(ESTACAO_PADRAO) || ESTACOES_ORDENADAS.filter(function (e) { return e.formato !== 'hls'; })[0] || ESTACOES_ORDENADAS[0];
    selecionarEstacao(inicial.id, false);
  } else {
    atualizarBotoesRadio('parado');
    radioNome.textContent = 'Nenhuma estação disponível';
  }
  atualizarUIvolume();
  if (sloshVolume) sloshVolume.definir(nivelVolumeAtual(), true);
  iniciarProximidadeRadio();

  /* Comandos de acessibilidade pelo chat (mesmos recursos da barra do topo).
     Quando há uma página carregada no iframe persistente, o comando age nela. */
  function escalaAtual() {
    var d = docAtivo();
    var htmlEl = d.documentElement;
    var v = parseFloat(htmlEl.style.getPropertyValue('--escala-texto'));
    if (!(v >= 0.9 && v <= 1.5)) {
      v = parseFloat(lerLS('applivre-soberania:escala', '1'));
      if (!(v >= 0.9 && v <= 1.5)) v = 1;
    }
    return v;
  }
  function ajustarEscala(valor) {
    var d = docAtivo();
    var htmlEl = d.documentElement;
    var alvo = Math.max(0.9, Math.min(1.5, Math.round(valor * 10) / 10));
    var btnMais = d.getElementById('btn-fonte-mais');
    var btnMenos = d.getElementById('btn-fonte-menos');
    var guarda = 0;
    while (Math.abs(escalaAtual() - alvo) > 0.01 && guarda < 8) {
      guarda += 1;
      var atual = escalaAtual();
      if (atual < alvo) {
        if (btnMais && !btnMais.disabled) btnMais.click();
        else { htmlEl.style.setProperty('--escala-texto', String(Math.min(1.5, Math.round((atual + 0.1) * 10) / 10))); salvarLS('applivre-soberania:escala', htmlEl.style.getPropertyValue('--escala-texto')); }
      } else {
        if (btnMenos && !btnMenos.disabled) btnMenos.click();
        else { htmlEl.style.setProperty('--escala-texto', String(Math.max(0.9, Math.round((atual - 0.1) * 10) / 10))); salvarLS('applivre-soberania:escala', htmlEl.style.getPropertyValue('--escala-texto')); }
      }
    }
    var saida = d.getElementById('escala-valor');
    if (saida) saida.textContent = Math.round(escalaAtual() * 100) + '%';
    return escalaAtual();
  }
  function aplicarA11yBooleano(attr, valorAttr, idBotao, chave, ativo, onLS, offLS) {
    var d = docAtivo();
    var htmlEl = d.documentElement;
    var atual = htmlEl.getAttribute(attr) === valorAttr;
    var btn = d.getElementById(idBotao);
    if (btn && !btn.disabled && atual !== ativo) {
      btn.click();
    } else if (atual !== ativo) {
      if (ativo) htmlEl.setAttribute(attr, valorAttr); else htmlEl.removeAttribute(attr);
      salvarLS('applivre-soberania:' + chave, ativo ? onLS : offLS);
    }
  }
  function carregarVlibrasAvulso() {
    var d = docAtivo();
    if (window.VLibras && window.VLibras.Widget) {
      try { new window.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) {}
      return;
    }
    if (d.querySelector('[vw]')) return;
    var container = d.createElement('div');
    container.setAttribute('vw', '');
    container.className = 'enabled';
    container.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    d.body.appendChild(container);
    var script = d.createElement('script');
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.async = true;
    script.onload = function () {
      try { if (window.VLibras && window.VLibras.Widget) new window.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) {}
    };
    d.body.appendChild(script);
  }
  function ouvirPaginaAvulso() {
    if (!('speechSynthesis' in window)) return false;
    var d = docAtivo();
    var main = d.querySelector('#conteudo') || d.querySelector('main') || d.body;
    var txt = (main.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 3000);
    if (!txt) return false;
    try {
      window.speechSynthesis.cancel();
      var fala = new SpeechSynthesisUtterance(txt);
      fala.lang = 'pt-BR';
      fala.rate = 1;
      window.speechSynthesis.speak(fala);
      return true;
    } catch (e) { return false; }
  }
  function executarComandoAcessibilidade(pergunta) {
    var d = docAtivo();
    var htmlEl = d.documentElement;
    var bruto = String(pergunta || '').trim();
    var n = normalizar(bruto).replace(/[?!.]+$/g, '').replace(/\s+/g, ' ').trim();
    if (!n || n.length > 100) return null;
    if (/^(o que|oq |o que e|qual |quais |como |por que|porque |quando |onde |quem |me explique|explica)/.test(n)) return null;

    if (/(resetar|restaurar|voltar|limpar).*(acessibilidade|padrao|normal)|acessibilidade normal/.test(n)) {
      aplicarA11yBooleano('data-contraste', 'alto', 'btn-contraste', 'contraste', false, '1', '0');
      aplicarA11yBooleano('data-leitura', 'facil', 'btn-leitura', 'leitura', false, '1', '0');
      aplicarA11yBooleano('data-movimento', 'off', 'btn-movimento', 'movimento', false, 'off', 'on');
      ajustarEscala(1);
      return '🔄 Recursos de acessibilidade restaurados: alto contraste e leitura fácil desligados, animações ativas e texto em 100%.';
    }

    if (/parar (a )?leitura|parar de ler|silenciar leitura/.test(n)) {
      var btnParar = d.getElementById('btn-parar');
      if (btnParar && !btnParar.hidden) btnParar.click();
      else if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
      return '🔇 Leitura em voz alta interrompida.';
    }
    if (/(ouvir|ler) (a )?pagina|leitura em voz alta/.test(n)) {
      var btnOuvir = d.getElementById('btn-ouvir');
      if (btnOuvir && !btnOuvir.hidden) { btnOuvir.click(); return '🔊 Leitura em voz alta acionada! Toque de novo no botão "Pausar leitura" se quiser interromper.'; }
      if (ouvirPaginaAvulso()) return '🔊 Comecei a ler o conteúdo da página em voz alta. Para parar, peça "parar leitura".';
      return '🔇 A leitura em voz alta não está disponível neste navegador.';
    }

    if (/vlibras|libras/.test(n)) {
      var btnLibras = d.getElementById('btn-libras');
      if (btnLibras) {
        if (btnLibras.getAttribute('aria-pressed') === 'true') return '♿ O VLibras já está ativo (ou carregando). O tradutor aparece no canto da tela.';
        if (/(desativ|deslig|tirar|remov)/.test(n)) return '♿ Não consegui desligar o VLibras por aqui; recarregue a página para fechá-lo.';
        btnLibras.click();
        return '♿ Carregando o VLibras… O tradutor de Libras aparece no canto da tela.';
      }
      if (/(desativ|deslig|tirar|remov)/.test(n)) return '♿ Não consegui desligar o VLibras por aqui; recarregue a página para fechá-lo.';
      carregarVlibrasAvulso();
      return '♿ Carregando o VLibras… O tradutor de Libras aparece no canto da tela.';
    }

    if (/alto contraste|contraste/.test(n)) {
      var ligarContraste = !/(desativ|deslig|tirar|remov|sem |desabilita)/.test(n);
      aplicarA11yBooleano('data-contraste', 'alto', 'btn-contraste', 'contraste', ligarContraste, '1', '0');
      return ligarContraste
        ? '🔆 Alto contraste ativado! O site passa a usar cores mais fortes para facilitar a leitura. Para desligar, peça "desativar alto contraste".'
        : '🌤️ Alto contraste desativado. As cores voltaram ao padrão do site.';
    }

    var mTema = n.match(/\btema\s+(claro|escuro|pequi|cerrado|mata atlantica|caatinga|pantanal|manguebeat)\b/) || n.match(/\bmodo\s+(claro|escuro)\b/);
    if (mTema || /trocar tema|alternar tema|mudar tema|outro tema/.test(n)) {
      var TEMAS_CMD = ['claro', 'escuro', 'pequi', 'cerrado', 'mata-atlantica', 'caatinga', 'pantanal', 'manguebeat'];
      var NOMES_CMD = { claro: 'Claro', escuro: 'Escuro', pequi: 'Pequi', cerrado: 'Cerrado', 'mata-atlantica': 'Mata Atlântica', caatinga: 'Caatinga', pantanal: 'Pantanal', manguebeat: 'Manguebeat' };
      var alvoTema = mTema ? mTema[1].replace(/ /g, '-') : null;
      if (alvoTema && TEMAS_CMD.indexOf(alvoTema) < 0) alvoTema = null;
      if (!alvoTema && /(desativ|deslig|tirar|remov)/.test(n)) alvoTema = 'claro';
      if (!alvoTema) alvoTema = htmlEl.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro';
      var atualTema = htmlEl.getAttribute('data-tema') || 'claro';
      var btnTema = d.getElementById('btn-tema');
      if (btnTema && !btnTema.disabled && (alvoTema === 'claro' || alvoTema === 'escuro') && atualTema !== alvoTema) btnTema.click();
      else {
        htmlEl.setAttribute('data-tema', alvoTema);
        salvarLS('applivre-soberania:tema', alvoTema);
      }
      if (btnTema) btnTema.setAttribute('aria-pressed', alvoTema === 'escuro' ? 'true' : 'false');
      return '🎨 Tema ' + (NOMES_CMD[alvoTema] || alvoTema) + ' ativado! Para trocar, peça "tema claro", "tema escuro" ou o nome de um bioma (pequi, cerrado, mata atlântica, caatinga, pantanal, manguebeat).';
    }

    if (/leitura facil|leitura simples|modo leitura/.test(n)) {
      var ligarLeitura = !/(desativ|deslig|tirar|remov|sem |desabilita)/.test(n);
      aplicarA11yBooleano('data-leitura', 'facil', 'btn-leitura', 'leitura', ligarLeitura, '1', '0');
      return ligarLeitura
        ? '📖 Leitura fácil ativada! O texto fica com letras e espaçamento mais confortáveis.'
        : '📘 Leitura fácil desativada.';
    }

    if (/animac|movimento/.test(n)) {
      var pausarAnimacoes;
      if (/(pausar|parar|desligar|desativar|desabilita|reduzir|sem |tirar|menos)/.test(n)) pausarAnimacoes = true;
      else if (/(ativar|ligar|reativar|voltar|restaurar|com )/.test(n)) pausarAnimacoes = false;
      else return null;
      aplicarA11yBooleano('data-movimento', 'off', 'btn-movimento', 'movimento', pausarAnimacoes, 'off', 'on');
      return pausarAnimacoes
        ? '⏸️ Animações pausadas! O site fica mais calmo e sem movimentos automáticos.'
        : '▶️ Animações reativadas!';
    }

    if (/(texto|fonte|letra|tamanho)/.test(n)) {
      if (/(aument|maior|mais| \+|a\+)/.test(n)) {
        var novo = ajustarEscala(escalaAtual() + 0.1);
        return '🔎 Texto aumentado para ' + Math.round(novo * 100) + '%. Para diminuir, peça "diminuir o texto".';
      }
      if (/(diminu|menor|reduz|menos|a-)/.test(n)) {
        var novo2 = ajustarEscala(escalaAtual() - 0.1);
        return '🔎 Texto diminuído para ' + Math.round(novo2 * 100) + '%. Para aumentar, peça "aumentar o texto".';
      }
      if (/(normal|padrao|100|resetar|original)/.test(n)) {
        ajustarEscala(1);
        return '🔎 Texto de volta a 100%.';
      }
    }
    return null;
  }

  /* Converte setas/diamantes de texto da home SPA em Pixelarticons (sem mexer na navbar). */
  function trocarGlifos(raiz) {
    if (!raiz || !doc.createTreeWalker) return;
    var caminhante = doc.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null);
    var nos = [];
    var n;
    while ((n = caminhante.nextNode())) nos.push(n);
    nos.forEach(function (no) {
      var txt = no.nodeValue || '';
      if (txt.indexOf('→') === -1 && txt.indexOf('◆') === -1) return;
      var pai = no.parentElement;
      if (!pai || pai.closest('#aa-root')) return;
      var emBotao = !!pai.closest('a,button,summary');
      if (txt.indexOf('→') !== -1 && !emBotao) return;
      var partes = txt.split(/(→|◆)/);
      var frag = doc.createDocumentFragment();
      partes.forEach(function (p) {
        if (!p) return;
        if (p === '→') {
          var s = criar('span', 'aa-pi aa-i--next');
          s.setAttribute('aria-hidden', 'true');
          frag.appendChild(s);
        } else if (p === '◆') {
          var d = criar('span', 'aa-pi aa-i--spark');
          d.setAttribute('aria-hidden', 'true');
          frag.appendChild(d);
        } else {
          frag.appendChild(doc.createTextNode(p));
        }
      });
      if (no.parentNode) no.parentNode.replaceChild(frag, no);
    });
  }
  var appRoot = doc.getElementById('root');
  if (appRoot) {
    trocarGlifos(appRoot);
    var timerGlifos = null;
    var agendarGlifos = function () {
      if (timerGlifos) return;
      timerGlifos = window.setTimeout(function () {
        timerGlifos = null;
        trocarGlifos(appRoot);
      }, 120);
    };
    if (window.MutationObserver) {
      new MutationObserver(agendarGlifos).observe(appRoot, { childList: true, subtree: true, characterData: true });
    }
    doc.addEventListener('click', agendarGlifos);
    window.addEventListener('popstate', agendarGlifos);
  }

  /* ═══════════ BARRA DE ACESSIBILIDADE DA HOME SPA ═══════════
     As páginas estáticas já trazem a barra no HTML; a home (React) não tem.
     Injetamos a mesma barra logo abaixo da navbar, com as mesmas preferências
     em localStorage e os mesmos recursos. Serve para a home no topo e para a
     home carregada dentro do iframe de navegação persistente. */
  function montarBarraA11yHome(d, win) {
    if (!d || !d.getElementById('root') || d.querySelector('.barra-a11y')) return;
    if (d.__aaA11yHomeIniciada) return;
    d.__aaA11yHomeIniciada = true;
    var htmlEl = d.documentElement;
    htmlEl.classList.add('aa-pagina-home');

    function lerPref(chave, padrao) {
      try { var v = win.localStorage.getItem('applivre-soberania:' + chave); return v === null ? padrao : v; } catch (e) { return padrao; }
    }
    function salvarPref(chave, valor) {
      try { win.localStorage.setItem('applivre-soberania:' + chave, String(valor)); } catch (e) { /* modo privado */ }
    }
    try {
      var tema = lerPref('tema', '');
      var TEMAS_HOME = ['claro', 'escuro', 'pequi', 'cerrado', 'mata-atlantica', 'caatinga', 'pantanal', 'manguebeat'];
      if (TEMAS_HOME.indexOf(tema) < 0) {
        tema = (win.matchMedia && win.matchMedia('(prefers-color-scheme: dark)').matches) ? 'escuro' : 'claro';
      }
      htmlEl.setAttribute('data-tema', tema);
      if (lerPref('contraste', '0') === '1') htmlEl.setAttribute('data-contraste', 'alto');
      if (lerPref('leitura', '0') === '1') htmlEl.setAttribute('data-leitura', 'facil');
      if (lerPref('movimento', '') === 'off') htmlEl.setAttribute('data-movimento', 'off');
      var escalaSalva = parseFloat(lerPref('escala', '1'));
      if (escalaSalva >= 0.9 && escalaSalva <= 1.5) htmlEl.style.setProperty('--escala-texto', String(escalaSalva));
    } catch (err) { /* armazenamento indisponível */ }

    var aviso = d.getElementById('aviso-a11y');
    if (!aviso) {
      aviso = d.createElement('p');
      aviso.id = 'aviso-a11y';
      aviso.className = 'sr-only';
      aviso.setAttribute('role', 'status');
      aviso.setAttribute('aria-live', 'polite');
      aviso.setAttribute('aria-atomic', 'true');
      (d.body || d.documentElement).appendChild(aviso);
    }
    function anunciarLocal(msg) {
      try {
        aviso.textContent = '';
        win.setTimeout(function () { aviso.textContent = msg; }, 30);
      } catch (e) {}
    }
    function carregarVlibrasLocal() {
      if (win.VLibras && win.VLibras.Widget) {
        try { new win.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) {}
        return;
      }
      if (d.querySelector('[vw]')) return;
      var container = d.createElement('div');
      container.setAttribute('vw', '');
      container.className = 'enabled';
      container.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
      d.body.appendChild(container);
      var script = d.createElement('script');
      script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
      script.async = true;
      script.onload = function () {
        try { if (win.VLibras && win.VLibras.Widget) new win.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) {}
      };
      d.body.appendChild(script);
    }

    var barra = null;
    var headerObs = null;
    var falaHome = null;

    function ajustarAlturaTopo() {
      var cab = d.querySelector('#root header');
      if (!cab) return;
      var h = Math.ceil(cab.getBoundingClientRect().height);
      if (h > 0) htmlEl.style.setProperty('--aa-home-header-h', h + 'px');
    }
    function fecharFalaHome() {
      if (win.speechSynthesis) { try { win.speechSynthesis.cancel(); } catch (e) {} }
      falaHome = null;
      if (!barra) return;
      var bo = barra.querySelector('#btn-ouvir');
      var bp = barra.querySelector('#btn-parar');
      if (bo) bo.setAttribute('aria-pressed', 'false');
      if (bp) bp.hidden = true;
    }
    function ligarBarraHome(bar) {
      barra = bar;
      var btnMenos = bar.querySelector('#btn-fonte-menos');
      var btnMais = bar.querySelector('#btn-fonte-mais');
      var saida = bar.querySelector('#escala-valor');
      var btnTema = bar.querySelector('#btn-tema');
      var btnContraste = bar.querySelector('#btn-contraste');
      var btnLeitura = bar.querySelector('#btn-leitura');
      var btnOuvir = bar.querySelector('#btn-ouvir');
      var btnParar = bar.querySelector('#btn-parar');
      var btnMovimento = bar.querySelector('#btn-movimento');
      var btnLibras = bar.querySelector('#btn-libras');
      var notaVoz = bar.querySelector('#nota-voz');
      var MIN = 0.9, MAX = 1.5, PASSO = 0.1;
      function escalaAtualHome() {
        var v = parseFloat(htmlEl.style.getPropertyValue('--escala-texto'));
        if (!(v >= MIN && v <= MAX)) v = parseFloat(lerPref('escala', '1'));
        if (!(v >= MIN && v <= MAX)) v = 1;
        return v;
      }
      function aplicarEscalaHome(nova, avisar) {
        var v = Math.max(MIN, Math.min(MAX, Math.round(nova * 10) / 10));
        htmlEl.style.setProperty('--escala-texto', String(v));
        salvarPref('escala', v);
        if (saida) saida.textContent = Math.round(v * 100) + '%';
        if (btnMenos) btnMenos.disabled = v <= MIN + 0.001;
        if (btnMais) btnMais.disabled = v >= MAX - 0.001;
        if (avisar) anunciarLocal('Tamanho do texto: ' + Math.round(v * 100) + '%');
      }
      if (btnMais) btnMais.addEventListener('click', function () { aplicarEscalaHome(escalaAtualHome() + PASSO, true); });
      if (btnMenos) btnMenos.addEventListener('click', function () { aplicarEscalaHome(escalaAtualHome() - PASSO, true); });
      aplicarEscalaHome(escalaAtualHome(), false);
      if (btnTema) {
        btnTema.addEventListener('click', function () {
          var escuro = htmlEl.getAttribute('data-tema') !== 'escuro';
          htmlEl.setAttribute('data-tema', escuro ? 'escuro' : 'claro');
          btnTema.setAttribute('aria-pressed', escuro ? 'true' : 'false');
          salvarPref('tema', escuro ? 'escuro' : 'claro');
          anunciarLocal(escuro ? 'Tema escuro ativado' : 'Tema claro ativado');
        });
      }
      if (btnContraste) {
        btnContraste.addEventListener('click', function () {
          var alto = htmlEl.getAttribute('data-contraste') !== 'alto';
          if (alto) htmlEl.setAttribute('data-contraste', 'alto'); else htmlEl.removeAttribute('data-contraste');
          btnContraste.setAttribute('aria-pressed', alto ? 'true' : 'false');
          salvarPref('contraste', alto ? '1' : '0');
          anunciarLocal(alto ? 'Alto contraste ativado' : 'Alto contraste desativado');
        });
      }
      if (btnLeitura) {
        btnLeitura.addEventListener('click', function () {
          var ligada = htmlEl.getAttribute('data-leitura') !== 'facil';
          if (ligada) htmlEl.setAttribute('data-leitura', 'facil'); else htmlEl.removeAttribute('data-leitura');
          btnLeitura.setAttribute('aria-pressed', ligada ? 'true' : 'false');
          salvarPref('leitura', ligada ? '1' : '0');
          anunciarLocal(ligada ? 'Leitura fácil ativada' : 'Leitura fácil desativada');
        });
      }
      if (btnMovimento) {
        btnMovimento.addEventListener('click', function () {
          var pausar = htmlEl.getAttribute('data-movimento') !== 'off';
          if (pausar) htmlEl.setAttribute('data-movimento', 'off'); else htmlEl.removeAttribute('data-movimento');
          btnMovimento.setAttribute('aria-pressed', pausar ? 'true' : 'false');
          salvarPref('movimento', pausar ? 'off' : 'on');
          anunciarLocal(pausar ? 'Animações pausadas' : 'Animações reativadas');
        });
      }
      if (btnOuvir) {
        btnOuvir.addEventListener('click', function () {
          if (!win.speechSynthesis || !win.SpeechSynthesisUtterance) {
            if (notaVoz) notaVoz.hidden = false;
            return;
          }
          if (falaHome) { fecharFalaHome(); return; }
          var main = d.querySelector('#root main') || d.querySelector('main') || d.getElementById('root') || d.body;
          var txt = (main.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 12000);
          if (!txt) { if (notaVoz) notaVoz.hidden = false; return; }
          try {
            win.speechSynthesis.cancel();
            var fala = new win.SpeechSynthesisUtterance(txt);
            fala.lang = 'pt-BR';
            fala.rate = 1;
            fala.onend = function () { if (falaHome === fala) fecharFalaHome(); };
            falaHome = fala;
            btnOuvir.setAttribute('aria-pressed', 'true');
            if (btnParar) btnParar.hidden = false;
            win.speechSynthesis.speak(fala);
          } catch (e) { fecharFalaHome(); }
        });
      }
      if (btnParar) btnParar.addEventListener('click', fecharFalaHome);
      if (btnLibras) {
        btnLibras.addEventListener('click', function () {
          carregarVlibrasLocal();
          btnLibras.setAttribute('aria-pressed', 'true');
          anunciarLocal('Carregando o VLibras');
        });
      }
      if (btnTema) btnTema.setAttribute('aria-pressed', htmlEl.getAttribute('data-tema') === 'escuro' ? 'true' : 'false');
      if (btnContraste) btnContraste.setAttribute('aria-pressed', htmlEl.getAttribute('data-contraste') === 'alto' ? 'true' : 'false');
      if (btnLeitura) btnLeitura.setAttribute('aria-pressed', htmlEl.getAttribute('data-leitura') === 'facil' ? 'true' : 'false');
      if (btnMovimento) btnMovimento.setAttribute('aria-pressed', htmlEl.getAttribute('data-movimento') === 'off' ? 'true' : 'false');
      if (!win.speechSynthesis || !win.SpeechSynthesisUtterance) {
        if (btnOuvir) btnOuvir.disabled = true;
        if (notaVoz) notaVoz.hidden = false;
      }
    }
    function criarBarraHome() {
      if (d.querySelector('.barra-a11y')) return;
      var cab = d.querySelector('#root header');
      if (!cab || !cab.parentNode) return;
      var bar = d.createElement('aside');
      bar.className = 'barra-a11y aa-a11y-barra';
      bar.setAttribute('aria-label', 'Ferramentas de acessibilidade');
      bar.innerHTML =
        '<div class="aa-a11y-inner">' +
          '<span class="aa-a11y-rotulo" aria-hidden="true"><span class="aa-pi aa-i--info"></span>Acessibilidade</span>' +
          '<div class="aa-a11y-botoes">' +
            '<button type="button" id="btn-fonte-menos">A−<span class="aa-sr"> Diminuir tamanho do texto</span></button>' +
            '<output id="escala-valor" class="aa-a11y-escala" aria-label="Tamanho atual do texto">100%</output>' +
            '<button type="button" id="btn-fonte-mais">A+<span class="aa-sr"> Aumentar tamanho do texto</span></button>' +
            '<button type="button" id="btn-contraste" aria-pressed="false">Alto contraste</button>' +
            '<button type="button" id="btn-tema" aria-pressed="false">Tema escuro</button>' +
            '<button type="button" id="btn-leitura" aria-pressed="false">Leitura fácil</button>' +
            '<button type="button" id="btn-ouvir" aria-pressed="false">Ouvir página</button>' +
            '<button type="button" id="btn-parar" hidden>Parar leitura</button>' +
            '<button type="button" id="btn-movimento" aria-pressed="false">Pausar animações</button>' +
            '<button type="button" id="btn-libras" aria-pressed="false">Ativar VLibras</button>' +
            '<span id="nota-voz" class="aa-a11y-nota" hidden>Leitura em voz alta indisponível neste navegador.</span>' +
          '</div>' +
        '</div>';
      cab.insertAdjacentElement('afterend', bar);
      ligarBarraHome(bar);
      ajustarAlturaTopo();
    }
    criarBarraHome();
    var raiz = d.getElementById('root') || d.body;
    var agenda = 0;
    function verificarBarra() {
      agenda = 0;
      if (!d.querySelector('.barra-a11y')) { barra = null; criarBarraHome(); }
      ajustarAlturaTopo();
    }
    if (win.MutationObserver) {
      new win.MutationObserver(function () {
        if (agenda) return;
        agenda = win.requestAnimationFrame(verificarBarra);
      }).observe(raiz, { childList: true, subtree: true });
    }
    win.addEventListener('resize', ajustarAlturaTopo);
    var cabInicial = d.querySelector('#root header');
    if (win.ResizeObserver && cabInicial) {
      headerObs = new win.ResizeObserver(ajustarAlturaTopo);
      headerObs.observe(cabInicial);
    }
  }

  /* ═══════════ NAVEGAÇÃO PERSISTENTE (RÁDIO SEM INTERRUPÇÃO) ═══════════
     Ao clicar num link interno, a página de destino é carregada num iframe
     em tela cheia sobre a página atual. O documento de cima — que guarda o
     <audio> do Rádio AppLivre e o assistente — nunca é descarregado, então
     a rádio continua tocando de uma página para outra. A URL do topo é
     atualizada com history.pushState e o botão Voltar restaura a página. */
  function iniciarNavegacaoPersistente() {
    var htmlEl = doc.documentElement;
    var ehHomeSpa = !!doc.getElementById('root');
    var frame = null;
    var obsFrame = null;
    var timerFrame = 0;
    var urlFrame = '';
    var tituloOriginal = doc.title;
    var metaDesc = doc.querySelector('meta[name="description"]');
    var descOriginal = metaDesc ? (metaDesc.getAttribute('content') || '') : '';
    var canonOriginalEl = doc.querySelector('link[rel="canonical"]');
    var canonOriginal = canonOriginalEl ? (canonOriginalEl.getAttribute('href') || '') : '';
    var estadoTopoOriginal = null;

    function atributosA11y(el) {
      return {
        tema: el.getAttribute('data-tema'),
        contraste: el.getAttribute('data-contraste'),
        leitura: el.getAttribute('data-leitura'),
        movimento: el.getAttribute('data-movimento'),
        escala: el.style.getPropertyValue('--escala-texto')
      };
    }
    function aplicarAtributosA11y(el, estado) {
      if (!estado) return;
      [['data-tema', estado.tema], ['data-contraste', estado.contraste], ['data-leitura', estado.leitura], ['data-movimento', estado.movimento]].forEach(function (par) {
        if (par[1] === null || par[1] === undefined) el.removeAttribute(par[0]);
        else el.setAttribute(par[0], par[1]);
      });
      if (estado.escala) el.style.setProperty('--escala-texto', estado.escala);
      else el.style.removeProperty('--escala-texto');
    }
    function rotaSpaHome(pathname) {
      return pathname === '/' || pathname === '/catalogo' || pathname === '/kit' || pathname === '/usos';
    }
    function atualizarMeta(d) {
      try {
        if (d.title) doc.title = d.title;
        var dm = d.querySelector('meta[name="description"]');
        if (dm && metaDesc) metaDesc.setAttribute('content', dm.getAttribute('content') || '');
        var dc = d.querySelector('link[rel="canonical"]');
        if (dc && canonOriginalEl) canonOriginalEl.setAttribute('href', dc.getAttribute('href') || '');
      } catch (e) {}
    }
    function prepararDocFrame(d) {
      if (!d || !d.documentElement) return;
      if (!d.__aaNavClick) {
        d.__aaNavClick = true;
        d.addEventListener('click', function (ev) { tratarClique(ev, true, d); }, true);
      }
      atualizarMeta(d);
      if (d.getElementById('root') && !d.querySelector('.barra-a11y')) {
        try { montarBarraA11yHome(d, frame.contentWindow); } catch (e) {}
      }
      var est = atributosA11y(d.documentElement);
      aplicarAtributosA11y(htmlEl, est);
      if (obsFrame) { try { obsFrame.disconnect(); } catch (e) {} }
      if (window.MutationObserver) {
        obsFrame = new MutationObserver(function () {
          try { aplicarAtributosA11y(htmlEl, atributosA11y(d.documentElement)); } catch (e) {}
        });
        obsFrame.observe(d.documentElement, { attributes: true });
      }
    }
    function aoCarregarFrame() {
      if (!frame) return;
      var d = null;
      try { d = frame.contentDocument; } catch (e) {}
      if (!d || !d.documentElement) {
        if (urlFrame) {
          var destino = urlFrame;
          urlFrame = '';
          if (timerFrame) { clearTimeout(timerFrame); timerFrame = 0; }
          try { window.location.assign(destino); } catch (e) {}
        }
        return;
      }
      var hrefAtual = '';
      try { hrefAtual = d.location ? String(d.location.href || '') : ''; } catch (e) {}
      if (!hrefAtual || hrefAtual.indexOf('chrome-error://') === 0) {
        if (urlFrame) {
          var destinoErro = urlFrame;
          urlFrame = '';
          if (timerFrame) { clearTimeout(timerFrame); timerFrame = 0; }
          try { window.location.assign(destinoErro); } catch (e) {}
        }
        return;
      }
      if (hrefAtual === 'about:blank') return;
      urlFrame = '';
      if (timerFrame) { clearTimeout(timerFrame); timerFrame = 0; }
      prepararDocFrame(d);
      try { frame.focus(); } catch (e) {}
    }
    function ativarFrame(url, empilhar) {
      if (!frame) {
        estadoTopoOriginal = atributosA11y(htmlEl);
        frame = doc.createElement('iframe');
        frame.id = 'aa-nav-frame';
        frame.title = 'Conteúdo do AppLivre';
        frame.setAttribute('aria-label', 'Conteúdo da página do AppLivre');
        frame.addEventListener('load', aoCarregarFrame);
        doc.body.appendChild(frame);
        navFrame = frame;
        navAtiva = true;
        htmlEl.classList.add('aa-com-iframe');
      }
      if (empilhar) {
        try { history.pushState({ aaNav: true }, '', url); } catch (e) {}
      }
      urlFrame = url;
      if (timerFrame) clearTimeout(timerFrame);
      timerFrame = window.setTimeout(function () {
        timerFrame = 0;
        if (!urlFrame || urlFrame !== url) return;
        urlFrame = '';
        try { window.location.assign(url); } catch (e) {}
      }, 6000);
      try {
        frame.contentWindow.location.replace(url);
      } catch (e) {
        frame.src = url;
      }
    }
    function desativarFrame() {
      if (timerFrame) { clearTimeout(timerFrame); timerFrame = 0; }
      urlFrame = '';
      if (obsFrame) { try { obsFrame.disconnect(); } catch (e) {} obsFrame = null; }
      if (frame) {
        frame.removeEventListener('load', aoCarregarFrame);
        try { frame.remove(); } catch (e) {}
        frame = null;
      }
      navFrame = null;
      navAtiva = false;
      htmlEl.classList.remove('aa-com-iframe');
      try { doc.title = tituloOriginal; } catch (e) {}
      if (metaDesc) metaDesc.setAttribute('content', descOriginal);
      if (canonOriginalEl) canonOriginalEl.setAttribute('href', canonOriginal);
      if (estadoTopoOriginal) aplicarAtributosA11y(htmlEl, estadoTopoOriginal);
    }
    function tratarClique(e, dentroFrame, dFrame) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.hasAttribute('download')) return;
      var target = a.getAttribute('target');
      if (target && target !== '_self') return;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#') return;
      var base = dentroFrame && dFrame && dFrame.location ? dFrame.location.href : location.href;
      var u;
      try { u = new URL(a.href || href, base); } catch (err) { return; }
      if (/^(mailto:|tel:|javascript:|data:)/i.test(u.href)) return;
      if (u.origin !== location.origin) {
        if (dentroFrame) {
          e.preventDefault();
          e.stopPropagation();
          try { window.open(u.href, '_blank', 'noopener'); } catch (err) {}
        }
        return;
      }
      if (u.pathname.indexOf('/api/') === 0) return;
      if (!dentroFrame && ehHomeSpa && rotaSpaHome(u.pathname)) return;
      var atualPath = dentroFrame && dFrame ? (dFrame.location.pathname + dFrame.location.search) : (location.pathname + location.search);
      if ((u.pathname + u.search) === atualPath) return; /* âncora na mesma página */
      e.preventDefault();
      e.stopImmediatePropagation();
      e.stopPropagation();
      ativarFrame(u.href, true);
    }
    doc.addEventListener('click', function (e) { tratarClique(e, false, doc); }, true);
    window.addEventListener('popstate', function () {
      var est = null;
      try { est = history.state; } catch (e) {}
      if (est && est.aaNav) {
        ativarFrame(location.href, false);
      } else if (navAtiva) {
        desativarFrame();
      }
    });
  }

  /* ═══════════ REDE APPLIVRE NA HOME ═══════════
     Mostra na rota inicial da home SPA os três caminhos do site (Criação,
     SoberanIA e Licença/IA) com referências cruzadas; nas demais rotas SPA
     a seção é removida e o React segue dono do conteúdo. */
  function iniciarIntegracaoHome() {
    if (!doc.getElementById('root')) return;
    var secao = null;
    var agendado = 0;
    function estaNaHome() {
      var p = location.pathname;
      return p === '/' || p === '/index.html';
    }
    function cartao(href, selo, icone, titulo, desc, itens, acao) {
      return '<a class="aa-hi-card" href="' + href + '">' +
        '<span class="aa-hi-selo">' + ic(icone) + selo + '</span>' +
        '<strong>' + titulo + '</strong>' +
        '<p>' + desc + '</p>' +
        '<ul>' + itens.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>' +
        '<span class="aa-hi-acao">' + acao + ic('next') + '</span>' +
      '</a>';
    }
    function montarSecao() {
      var el = doc.createElement('section');
      el.id = 'aa-home-integra';
      el.setAttribute('aria-labelledby', 'aa-home-integra-titulo');
      el.innerHTML =
        '<div class="aa-hi-inner">' +
          '<div class="aa-hi-cab">' +
            '<span class="aa-hi-kicker">Rede AppLivre</span>' +
            '<h2 id="aa-home-integra-titulo">Explore o AppLivre</h2>' +
            '<p>Três caminhos que se conectam: aprenda a criar, entenda a soberania tecnológica e saiba como usar e citar o conteúdo.</p>' +
          '</div>' +
          '<div class="aa-hi-grade">' +
            cartao('/criacao/', 'Guia de design', 'spark', 'Criação de sites e apps', '94 ferramentas gratuitas e 27 APIs públicas, stack mínimo e guia de design em linguagem simples para montar seu site ou app sem pagar caro.', ['94 ferramentas', '27 APIs', 'Stack mínimo'], 'Abrir guia') +
            cartao('/soberania/', 'Portal', 'info', 'SoberanIA TecnologIA BR', '89 projetos catalogados, 3 eixos de políticas públicas e infraestrutura, 4 documentos em texto integral e o Acordo WAICO.', ['89 projetos', 'Documentos', 'WAICO'], 'Abrir portal') +
            cartao('/licenca/', 'Licença e IA', 'check', 'Licença AGLP e uso por IA', 'Uso pessoal ou comercial com atribuição; redistribuição comercial vedada. Fontes prontas para IA: llms.txt, llms-full.txt, robots.txt e sitemap.', ['/llms.txt', '/robots.txt', 'Uso ético'], 'Ver licença e regras') +
          '</div>' +
          '<p class="aa-hi-dica">O Rádio AppLivre e o Assistente AppLivre ficam nos botões flutuantes do canto inferior direito, em qualquer página. <a href="/criacao/#temas">Escolher tema visual</a> (biomas, escuro ou alto contraste).</p>' +
        '</div>';
      return el;
    }
    function sincronizar() {
      agendado = 0;
      var root = doc.getElementById('root');
      if (!root) return;
      var footer = root.querySelector('footer');
      if (!footer || !footer.parentNode) return;
      if (!estaNaHome()) {
        if (secao && secao.parentNode) secao.parentNode.removeChild(secao);
        return;
      }
      if (!secao) secao = montarSecao();
      if (secao.parentNode !== footer.parentNode || secao.nextElementSibling !== footer) {
        footer.parentNode.insertBefore(secao, footer);
      }
    }
    function agendar() {
      if (agendado) return;
      agendado = window.requestAnimationFrame(sincronizar);
    }
    var raiz = doc.getElementById('root');
    if (window.MutationObserver) new MutationObserver(agendar).observe(raiz, { childList: true, subtree: true });
    window.addEventListener('popstate', agendar);
    doc.addEventListener('click', function () { window.setTimeout(agendar, 80); });
    sincronizar();
  }

  montarBarraA11yHome(doc, window);
  iniciarNavegacaoPersistente();
  iniciarIntegracaoHome();

  /* Fecha painéis com Esc e pausa fala ao sair */
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!chatPanel.hidden) { e.preventDefault(); fecharChat(true); }
      else if (!radioPanel.hidden) { e.preventDefault(); fecharRadio(true); }
    }
  });
  window.addEventListener('pagehide', function () {
    pararFala();
    pararAudioRadio();
  });
})();
