/* Assistente AppLivre + Rádio AppLivre — interações autocontidas, sem dependências.
   Injeta o widget no fim do <body>, funciona na home SPA e nas páginas estáticas. */
(function () {
  'use strict';
  if (window.__applivreWidgetMontado) return;
  window.__applivreWidgetMontado = true;

  var doc = document;
  var ESTACOES = Array.isArray(window.__AA_ESTACOES) ? window.__AA_ESTACOES : [];
  var RADIO_VERIFICADO = window.__AA_RADIO_VERIFICADO || '';
  var TIPOS = { federal: 'Federal', universitaria: 'Universitária', comunitaria: 'Comunitária', popular: 'Popular' };
  var SUGESTOES = [
    'O que é o AppLivre e como usar?',
    'Qual ferramenta gratuita edita vídeo?',
    'O que é o Rádio AppLivre e quais estações tocam?',
    'O que é o stack mínimo para criar um site?',
    'O que é o Soberania Tecnológica BR?',
    'O que diz o PL 2338/2023 sobre IA?',
    'Qual a diferença entre Criação e Soberania?',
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
      '<div class="aa-head"><div class="aa-head__marca"><span class="aa-selo" aria-hidden="true">' + ic('radio') + '</span><div class="aa-head__texto"><span class="aa-kicker">Rádio · ' + ESTACOES.length + ' estações</span><h2 id="aa-radio-titulo">Rádio AppLivre</h2></div></div><button type="button" class="aa-fechar" id="aa-radio-close" aria-label="Fechar Rádio AppLivre">' + ic('close') + '</button></div>' +
      '<div class="aa-radio-topo"><div class="aa-radio-atual"><span class="aa-radio-nome" id="aa-radio-nome">Carregando estações…</span><span class="aa-radio-meta" id="aa-radio-meta"></span></div>' +
        '<div class="aa-radio-ctrl"><button type="button" class="aa-rbtn" id="aa-radio-prev" aria-label="Estação anterior">' + ic('prev') + '</button><button type="button" class="aa-rbtn aa-rbtn--play" id="aa-radio-play" aria-label="Tocar estação">' + ic('play') + '</button><button type="button" class="aa-rbtn" id="aa-radio-next" aria-label="Próxima estação">' + ic('next') + '</button>' +
          '<div class="aa-radio-volume"><button type="button" class="aa-rbtn" id="aa-radio-mute" aria-label="Silenciar rádio" aria-pressed="false">' + ic('volume') + '</button><input type="range" id="aa-radio-volume" min="0" max="1" step="0.05" value="0.8" aria-label="Volume da rádio"></div></div></div>' +
      '<div class="aa-radio-filtros"><div class="aa-chips" id="aa-radio-chips" role="group" aria-label="Filtrar rádio por tipo"></div><div class="aa-radio-busca"><label class="aa-sr" for="aa-radio-busca">Buscar estação de rádio</label><input type="search" id="aa-radio-busca" placeholder="Buscar estação, cidade ou tema..." autocomplete="off"></div></div>' +
      '<ul class="aa-radio-lista" id="aa-radio-lista" aria-label="Estações de rádio"></ul>' +
      '<audio id="aa-audio" preload="none"></audio>' +
    '</section>' +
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
    var p = criar('p', '', 'Conheço o catálogo de 312 ferramentas gratuitas, os kits, as receitas de usos, o guia de Criação de sites e apps, o Soberania Tecnológica BR e o Rádio AppLivre. Escolha uma pergunta sugerida abaixo ou escreva a sua. 💡 Você também pode pedir aqui "ativar alto contraste", "aumentar o texto" ou "pausar animações".');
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

  /* ═══════════ RÁDIO ═══════════ */
  var radioFab = $('#aa-radio-fab');
  var radioPanel = $('#aa-radio-panel');
  var radioClose = $('#aa-radio-close');
  var radioNome = $('#aa-radio-nome');
  var radioMetaEl = $('#aa-radio-meta');
  var radioPlay = $('#aa-radio-play');
  var radioPrev = $('#aa-radio-prev');
  var radioNext = $('#aa-radio-next');
  var radioMute = $('#aa-radio-mute');
  var radioVolume = $('#aa-radio-volume');
  var radioChips = $('#aa-radio-chips');
  var radioBusca = $('#aa-radio-busca');
  var radioLista = $('#aa-radio-lista');
  var audio = $('#aa-audio');
  var radioIndicador = $('#aa-radio-indicator');
  var estacaoAtualId = null;
  var tocandoRadio = false;
  var sintonizando = false;
  var hlsPlayer = null;
  var hlsCarregandoPromise = null;
  var timerSintonizando = null;
  var ESTACAO_PADRAO = 'radio-brasil-de-fato';
  var tipoAtivo = 'todas';
  var volumeRadio = parseFloat(lerLS('applivre-radio:volume', '0.8'));
  if (!(volumeRadio >= 0 && volumeRadio <= 1)) volumeRadio = 0.8;
  var mudoRadio = lerLS('applivre-radio:mudo', '0') === '1';
  var estacaoSalva = lerLS('applivre-radio:estacao', '');

  function acharEstacao(id) {
    for (var i = 0; i < ESTACOES.length; i++) if (ESTACOES[i].id === id) return ESTACOES[i];
    return null;
  }
  function localEstacao(e) {
    return [e.cidade, e.uf, e.paisNome].filter(Boolean).join(', ');
  }
  function filtradas() {
    var termo = normalizar(radioBusca.value || '').trim();
    return ESTACOES.filter(function (e) {
      if (tipoAtivo !== 'todas' && e.tipo !== tipoAtivo) return false;
      if (!termo) return true;
      return normalizar([e.nome, e.tipo, TIPOS[e.tipo], e.cidade, e.uf, e.paisNome, e.regiao, e.programacao, e.descricao].join(' ')).indexOf(termo) !== -1;
    });
  }
  function montarChipsRadio() {
    var tipos = ['todas', 'federal', 'universitaria', 'comunitaria', 'popular'];
    tipos.forEach(function (tipo) {
      var total = tipo === 'todas' ? ESTACOES.length : ESTACOES.filter(function (e) { return e.tipo === tipo; }).length;
      if (tipo !== 'todas' && !total) return;
      var b = criar('button', 'aa-chip', (tipo === 'todas' ? 'Todas' : TIPOS[tipo]) + ' · ' + total);
      b.type = 'button';
      b.setAttribute('data-tipo', tipo);
      b.setAttribute('aria-pressed', tipo === tipoAtivo ? 'true' : 'false');
      b.addEventListener('click', function () {
        tipoAtivo = tipo;
        Array.prototype.slice.call(radioChips.querySelectorAll('button')).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        renderListaRadio();
      });
      radioChips.appendChild(b);
    });
  }
  function renderListaRadio() {
    var lista = filtradas();
    radioLista.textContent = '';
    if (!lista.length) {
      var liVazio = doc.createElement('li');
      liVazio.className = 'aa-radio-vazio';
      liVazio.textContent = 'Nenhuma estação encontrada com esse filtro. Tente outro tipo ou limpe a busca.';
      radioLista.appendChild(liVazio);
      return;
    }
    lista.forEach(function (e) {
      var li = doc.createElement('li');
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'aa-estacao';
      b.setAttribute('data-id', e.id);
      b.setAttribute('aria-pressed', e.id === estacaoAtualId ? 'true' : 'false');
      var icone = criar('span', 'aa-estacao__icone');
      icone.innerHTML = ic('radio');
      var txt = criar('span', 'aa-estacao__txt');
      txt.appendChild(criar('span', 'aa-estacao__nome', e.nome));
      txt.appendChild(criar('span', 'aa-estacao__meta', (TIPOS[e.tipo] || e.tipo) + ' · ' + localEstacao(e) + (e.frequencia ? ' · ' + e.frequencia : '') + ' · ' + e.formato.toUpperCase()));
      b.appendChild(icone);
      b.appendChild(txt);
      b.addEventListener('click', function () { tocarEstacao(e.id); });
      li.appendChild(b);
      radioLista.appendChild(li);
    });
  }
  function atualizarSelecaoRadio() {
    Array.prototype.slice.call(radioLista.querySelectorAll('.aa-estacao')).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-id') === estacaoAtualId ? 'true' : 'false');
    });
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
      radioNome.textContent = 'Escolha uma estação';
      radioMetaEl.textContent = ESTACOES.length + ' estações verificadas' + (RADIO_VERIFICADO ? ' em ' + dataBR(RADIO_VERIFICADO) : '') + '.';
      return;
    }
    radioNome.textContent = e.nome;
    var meta = (TIPOS[e.tipo] || e.tipo) + ' · ' + localEstacao(e) + (e.frequencia ? ' · ' + e.frequencia : '');
    if (estado === 'carregando') meta = 'Sintonizando… · ' + meta;
    else if (estado === 'parado' && radioMetaEl.getAttribute('data-erro') === '1') meta = 'Não foi possível tocar esta estação. Tente outra.';
    else if (e.programacao) meta += ' · ' + e.programacao;
    radioMetaEl.textContent = meta;
    radioPlay.innerHTML = ic(tocandoRadio ? 'pause' : 'play');
    radioPlay.setAttribute('aria-label', tocandoRadio ? 'Pausar ' + e.nome : 'Tocar ' + e.nome);
    radioFab.setAttribute('aria-label', tocandoRadio ? 'Rádio AppLivre: tocando ' + e.nome + ' — abrir player' : 'Abrir Rádio AppLivre');
  }
  function selecionarEstacao(id, salvar) {
    var e = acharEstacao(id);
    if (!e) return;
    estacaoAtualId = e.id;
    radioMetaEl.setAttribute('data-erro', '0');
    if (salvar !== false) salvarLS('applivre-radio:estacao', e.id);
    atualizarSelecaoRadio();
    atualizarBotoesRadio(tocandoRadio ? 'tocando' : 'parado');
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
  function tocarEstacao(id) {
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
    atualizarSelecaoRadio();
    radioMetaEl.setAttribute('data-erro', '0');
    atualizarBotoesRadio('carregando');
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
    radioPanel.hidden = true;
    sincronizarPainelAberto();
    radioFab.setAttribute('aria-expanded', 'false');
    if (devolverFoco) { try { radioFab.focus({ preventScroll: true }); } catch (e) {} }
  }
  radioFab.addEventListener('click', function () { if (radioPanel.hidden) abrirRadio(); else fecharRadio(true); });
  radioClose.addEventListener('click', function () { fecharRadio(true); });
  radioPlay.addEventListener('click', function () {
    if (!estacaoAtualId) {
      var lista = filtradas();
      if (lista.length) tocarEstacao(lista[0].id);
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
    var lista = filtradas();
    if (!lista.length) lista = ESTACOES;
    var idx = -1;
    for (var i = 0; i < lista.length; i++) if (lista[i].id === estacaoAtualId) { idx = i; break; }
    if (idx === -1) idx = delta > 0 ? -1 : 0;
    var prox = (idx + delta + lista.length) % lista.length;
    return lista[prox];
  }
  radioPrev.addEventListener('click', function () { var e = vizinha(-1); if (e) tocarEstacao(e.id); });
  radioNext.addEventListener('click', function () { var e = vizinha(1); if (e) tocarEstacao(e.id); });
  radioMute.addEventListener('click', function () {
    mudoRadio = !mudoRadio;
    audio.muted = mudoRadio;
    radioMute.setAttribute('aria-pressed', mudoRadio ? 'true' : 'false');
    radioMute.setAttribute('aria-label', mudoRadio ? 'Reativar som da rádio' : 'Silenciar rádio');
    radioMute.innerHTML = ic(mudoRadio ? 'mute' : 'volume');
    salvarLS('applivre-radio:mudo', mudoRadio ? '1' : '0');
    anunciar(mudoRadio ? 'Rádio sem som.' : 'Som da rádio ativado.');
  });
  radioVolume.value = String(volumeRadio);
  radioVolume.addEventListener('input', function () {
    volumeRadio = Math.max(0, Math.min(1, parseFloat(radioVolume.value) || 0));
    audio.volume = volumeRadio;
    if (volumeRadio > 0 && mudoRadio) {
      mudoRadio = false;
      audio.muted = false;
      radioMute.setAttribute('aria-pressed', 'false');
      radioMute.innerHTML = ic('volume');
      salvarLS('applivre-radio:mudo', '0');
    }
    salvarLS('applivre-radio:volume', volumeRadio.toFixed(2));
  });
  radioBusca.addEventListener('input', renderListaRadio);

  audio.volume = volumeRadio;
  audio.muted = mudoRadio;
  radioMute.setAttribute('aria-pressed', mudoRadio ? 'true' : 'false');
  radioMute.innerHTML = ic(mudoRadio ? 'mute' : 'volume');
  radioMute.setAttribute('aria-label', mudoRadio ? 'Reativar som da rádio' : 'Silenciar rádio');

  montarChipsRadio();
  montarSugestoes();
  boasVindas();
  if (ESTACOES.length) {
    var inicial = acharEstacao(estacaoSalva) || acharEstacao(ESTACAO_PADRAO) || ESTACOES.filter(function (e) { return e.formato !== 'hls'; })[0] || ESTACOES[0];
    selecionarEstacao(inicial.id, false);
  } else {
    atualizarBotoesRadio('parado');
    radioNome.textContent = 'Nenhuma estação disponível';
  }
  renderListaRadio();

  /* Comandos de acessibilidade pelo chat (mesmos recursos da barra do topo). */
  function escalaAtual() {
    var htmlEl = doc.documentElement;
    var v = parseFloat(htmlEl.style.getPropertyValue('--escala-texto'));
    if (!(v >= 0.9 && v <= 1.5)) {
      v = parseFloat(lerLS('applivre-soberania:escala', '1'));
      if (!(v >= 0.9 && v <= 1.5)) v = 1;
    }
    return v;
  }
  function ajustarEscala(valor) {
    var htmlEl = doc.documentElement;
    var alvo = Math.max(0.9, Math.min(1.5, Math.round(valor * 10) / 10));
    var btnMais = doc.getElementById('btn-fonte-mais');
    var btnMenos = doc.getElementById('btn-fonte-menos');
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
    var saida = doc.getElementById('escala-valor');
    if (saida) saida.textContent = Math.round(escalaAtual() * 100) + '%';
    return escalaAtual();
  }
  function aplicarA11yBooleano(attr, valorAttr, idBotao, chave, ativo, onLS, offLS) {
    var htmlEl = doc.documentElement;
    var atual = htmlEl.getAttribute(attr) === valorAttr;
    var btn = doc.getElementById(idBotao);
    if (btn && !btn.disabled && atual !== ativo) {
      btn.click();
    } else if (atual !== ativo) {
      if (ativo) htmlEl.setAttribute(attr, valorAttr); else htmlEl.removeAttribute(attr);
      salvarLS('applivre-soberania:' + chave, ativo ? onLS : offLS);
    }
  }
  function carregarVlibrasAvulso() {
    if (window.VLibras && window.VLibras.Widget) {
      try { new window.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) {}
      return;
    }
    if (doc.querySelector('[vw]')) return;
    var container = doc.createElement('div');
    container.setAttribute('vw', '');
    container.className = 'enabled';
    container.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    doc.body.appendChild(container);
    var script = doc.createElement('script');
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.async = true;
    script.onload = function () {
      try { if (window.VLibras && window.VLibras.Widget) new window.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) {}
    };
    doc.body.appendChild(script);
  }
  function ouvirPaginaAvulso() {
    if (!('speechSynthesis' in window)) return false;
    var main = doc.querySelector('#conteudo') || doc.querySelector('main') || doc.body;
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
    var htmlEl = doc.documentElement;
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
      var btnParar = doc.getElementById('btn-parar');
      if (btnParar && !btnParar.hidden) btnParar.click();
      else if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
      return '🔇 Leitura em voz alta interrompida.';
    }
    if (/(ouvir|ler) (a )?pagina|leitura em voz alta/.test(n)) {
      var btnOuvir = doc.getElementById('btn-ouvir');
      if (btnOuvir && !btnOuvir.hidden) { btnOuvir.click(); return '🔊 Leitura em voz alta acionada! Toque de novo no botão "Pausar leitura" se quiser interromper.'; }
      if (ouvirPaginaAvulso()) return '🔊 Comecei a ler o conteúdo da página em voz alta. Para parar, peça "parar leitura".';
      return '🔇 A leitura em voz alta não está disponível neste navegador.';
    }

    if (/vlibras|libras/.test(n)) {
      var btnLibras = doc.getElementById('btn-libras');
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

    if (/tema escuro|modo escuro|tema claro|modo claro|trocar tema|alternar tema|mudar tema|outro tema/.test(n)) {
      var querEscuro;
      if (/(desativ|deslig|tirar|remov)/.test(n)) querEscuro = false;
      else if (/tema escuro|modo escuro|noturno/.test(n)) querEscuro = true;
      else if (/tema claro|modo claro/.test(n)) querEscuro = false;
      else querEscuro = htmlEl.getAttribute('data-tema') !== 'escuro';
      var atualEscuro = htmlEl.getAttribute('data-tema') === 'escuro';
      var btnTema = doc.getElementById('btn-tema');
      if (btnTema && !btnTema.disabled && atualEscuro !== querEscuro) btnTema.click();
      else if (atualEscuro !== querEscuro) {
        htmlEl.setAttribute('data-tema', querEscuro ? 'escuro' : 'claro');
        salvarLS('applivre-soberania:tema', querEscuro ? 'escuro' : 'claro');
      }
      return querEscuro ? '🌙 Tema escuro ativado! Para voltar, peça "tema claro".' : '☀️ Tema claro ativado! Para mudar, peça "tema escuro".';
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
