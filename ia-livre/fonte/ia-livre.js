/* /ia-livre/ — busca, filtros por setor e privacidade, e cópia de kits em Markdown.
   Os cartões já vêm renderizados no HTML (funcionam sem JavaScript); aqui só
   mostramos/ocultamos e salvamos os filtros no navegador. */
(function () {
  var kits = window.__ILV_KITS || [];
  var privNomes = window.__ILV_PRIV || {};
  var busca = document.getElementById('ilv-busca');
  var contagem = document.getElementById('ilv-contagem');
  var vazio = document.getElementById('ilv-vazio');
  var cartoes = Array.prototype.slice.call(document.querySelectorAll('[data-ilv-kit]'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-ilv-filtro]'));
  var CHAVE = 'applivre-ia-livre:filtros';
  var estado = { q: '', setor: 'todos', priv: 'todos' };

  try {
    var salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (salvo && typeof salvo === 'object') {
      estado.q = String(salvo.q || '');
      estado.setor = String(salvo.setor || 'todos');
      estado.priv = String(salvo.priv || 'todos');
    }
  } catch (e) { /* sem armazenamento local */ }

  function normalizar(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  var indice = {};
  kits.forEach(function (k) {
    indice[k.id] = normalizar([k.nome, k.setor, k.ramo, k.dor, k.ferramentas, k.passos.join(' ')].join(' '));
  });

  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* modo privado */ }
  }

  function aplicar() {
    var q = normalizar(estado.q).trim();
    var n = 0;
    cartoes.forEach(function (c) {
      var ok = (estado.setor === 'todos' || c.getAttribute('data-setor') === estado.setor) &&
        (estado.priv === 'todos' || c.getAttribute('data-priv') === estado.priv) &&
        (!q || (indice[c.getAttribute('data-ilv-kit')] || '').indexOf(q) >= 0);
      c.hidden = !ok;
      if (ok) n++;
    });
    chips.forEach(function (b) {
      var grupo = b.getAttribute('data-ilv-filtro');
      b.setAttribute('aria-pressed', estado[grupo] === b.getAttribute('data-valor') ? 'true' : 'false');
    });
    if (contagem) contagem.textContent = n + ' de ' + cartoes.length + ' kits';
    if (vazio) vazio.hidden = n !== 0;
  }

  if (busca) {
    busca.value = estado.q;
    busca.addEventListener('input', function () { estado.q = busca.value; aplicar(); salvar(); });
    var form = busca.form;
    if (form) form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  }
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      estado[b.getAttribute('data-ilv-filtro')] = b.getAttribute('data-valor');
      aplicar(); salvar();
    });
  });

  function markdown(k) {
    var p = privNomes[k.priv] || { nome: k.priv, texto: '' };
    return '### ' + k.nome + '\n' +
      '**Para quem:** ' + (k.setor === 'ONG' ? 'ONG' : 'Pequena empresa') + ' · ' + k.ramo + '\n' +
      '**Dor:** ' + k.dor + '\n' +
      '**Ferramentas:** ' + k.ferramentas + '\n' +
      '**Receita:**\n' + k.passos.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') + '\n' +
      '**Máquina mínima:** ' + k.maquina + '\n' +
      '**Privacidade:** ' + p.nome + ' (' + p.texto + ')\n' +
      'Fonte: https://applivre-br.pages.dev/ia-livre/#' + k.id;
  }
  function avisar(msg) {
    var s = document.getElementById('aviso-a11y');
    if (!s) return;
    s.textContent = '';
    setTimeout(function () { s.textContent = msg; }, 40);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-ilv-copiar]');
    if (!b) return;
    var k = kits.filter(function (x) { return x.id === b.getAttribute('data-ilv-copiar'); })[0];
    if (!k) return;
    var original = b.textContent;
    function feito(ok) {
      b.textContent = ok ? 'Copiado' : 'Não foi possível copiar';
      avisar(ok ? 'Kit ' + k.nome + ' copiado em Markdown.' : 'Não foi possível copiar o kit.');
      setTimeout(function () { b.textContent = original; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(markdown(k)).then(function () { feito(true); }, function () { feito(false); });
    } else {
      feito(false);
    }
  });

  aplicar();
})();
