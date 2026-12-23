/* Home AppLivre — melhorias progressivas.
   Sem JS: a página mostra o conteúdo estático completo e um link para o catálogo.
   Com JS: partículas reativas ao mouse no hero, catálogo filtrável na home,
   contadores, vitrine presa ao scroll, botões de rádio/chat e widgets.
   Respeita prefers-reduced-motion em tudo. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 1. Partículas do hero: reagem ao mouse e ao toque de leve */
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    const hero = document.getElementById('top');
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, running = false, raf = 0, last = 0, visible = true;
    let particles = [];
    const pointer = { x: -999, y: -999, tx: -999, ty: -999, active: false };

    function build() {
      particles = [];
      const count = Math.max(26, Math.min(84, Math.round((w * h) / 18000)));
      for (let i = 0; i < count; i++) {
        const yellow = i % 5 === 0;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          r: yellow ? 3.2 + Math.random() * 2.4 : 1.4 + Math.random() * 2.4,
          yellow,
          phase: Math.random() * 6.283,
          alpha: 0.22 + Math.random() * 0.32
        });
      }
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      draw(performance.now(), 0);
    }

    function draw(now, dt) {
      ctx.clearRect(0, 0, w, h);
      const t = now / 1000;
      const step = Math.min(dt || 16, 50) / 16;

      // Suaviza o ponteiro e move as partículas
      if (pointer.tx > -900) {
        pointer.x = pointer.x < -900 ? pointer.tx : pointer.x + (pointer.tx - pointer.x) * 0.18;
        pointer.y = pointer.y < -900 ? pointer.ty : pointer.y + (pointer.ty - pointer.y) * 0.18;
      }
      if (pointer.active) {
        // linha fraca do ponteiro até partículas próximas
        for (const p of particles) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 170) {
            ctx.strokeStyle = `rgba(17, 17, 17, ${0.10 * (1 - d / 170)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(t * 0.45 + p.phase) * 0.05) * step;
        p.y += (p.vy + Math.cos(t * 0.4 + p.phase) * 0.05) * step;

        if (pointer.active) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          const radius = 150;
          if (d < radius) {
            const force = (1 - d / radius);
            // repele de leve e dá um giro suave em volta do cursor
            p.x += (dx / d) * force * 1.5;
            p.y += (dy / d) * force * 1.5;
            p.x += (-dy / d) * force * 0.7;
            p.y += (dx / d) * force * 0.7;
          }
        }

        if (p.x < -24) p.x = w + 24; else if (p.x > w + 24) p.x = -24;
        if (p.y < -24) p.y = h + 24; else if (p.y > h + 24) p.y = -24;

        // conexões curtas entre partículas próximas
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d = Math.hypot(dx, dy);
          if (d < 88) {
            ctx.strokeStyle = `rgba(17, 17, 17, ${0.085 * (1 - d / 88)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        if (p.yellow) {
          const r = p.r + 0.4 * Math.sin(t * 1.4 + p.phase);
          ctx.fillStyle = `rgba(255, 212, 0, ${Math.min(0.95, p.alpha + 0.3)})`;
          ctx.fillRect(p.x - r * 1.7, p.y - 1.1, r * 3.4, 2.2);
          ctx.fillRect(p.x - 1.1, p.y - r * 1.7, 2.2, r * 3.4);
        } else {
          ctx.fillStyle = `rgba(17, 17, 17, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fill();
        }
      }
    }

    function loop(now) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (now - last < 33) return;
      const dt = now - last;
      last = now;
      draw(now, dt);
    }

    function start() {
      if (running || reduce.matches || window.innerWidth < 760) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }
    function redraw() {
      if (!reduce.matches && window.innerWidth >= 760) draw(performance.now(), 16);
      else ctx.clearRect(0, 0, w, h);
    }

    window.addEventListener('resize', () => { resize(); if (!running) redraw(); }, { passive: true });
    hero.addEventListener('pointerenter', () => { pointer.active = true; }, { passive: true });
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      pointer.active = true;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      pointer.active = false;
      pointer.tx = -999; pointer.ty = -999;
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: 0.02 });
      io.observe(hero);
    }

    const apply = () => {
      pointer.active = false; pointer.x = -999; pointer.y = -999; pointer.tx = -999; pointer.ty = -999;
      if (reduce.matches) { stop(); ctx.clearRect(0, 0, w, h); }
      else { redraw(); start(); }
    };
    resize();
    apply();
    if (typeof reduce.addEventListener === 'function') reduce.addEventListener('change', apply);
  }

  /* 2. Catálogo na home: busca, filtro por categoria e "mostrar mais" */
  async function initCatalogoHome() {
    const tools = document.querySelector('[data-catalogo]');
    if (!tools) return;
    const search = document.getElementById('catalogo-busca');
    const chipsEl = document.getElementById('catalogo-chips');
    const grid = document.getElementById('catalogo-grade');
    const countEl = document.getElementById('catalogo-contagem');
    const moreBtn = document.getElementById('catalogo-mais');
    const cssLink = document.querySelector('link[rel="stylesheet"][href*="landing.css"]');
    const dataUrl = cssLink ? new URL('catalogo-home.json', cssLink.href).href : 'assets/catalogo-home.json';

    let data = null;
    const embedded = document.getElementById('catalogo-dados');
    if (embedded) {
      try { data = JSON.parse(embedded.textContent); } catch (_) { data = null; }
    }
    if (!data) {
      try {
        const res = await fetch(dataUrl);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        data = await res.json();
      } catch (e) {
        if (countEl) countEl.textContent = 'Não foi possível carregar o catálogo aqui. Recarregue a página para tentar de novo.';
        if (moreBtn) moreBtn.hidden = true;
        return;
      }
    }

    const items = Array.isArray(data.itens) ? data.itens : [];
    // Os dados vêm agrupados por categoria; alterna uma de cada para a home mostrar variedade.
    const buckets = new Map();
    for (const it of items) {
      if (!buckets.has(it.categoria)) buckets.set(it.categoria, []);
      buckets.get(it.categoria).push(it);
    }
    const queue = [...buckets.values()];
    const ordered = [];
    for (let i = 0; ordered.length < items.length; i++) {
      for (const b of queue) if (i < b.length) ordered.push(b[i]);
    }
    let activeCat = 'todas';
    let term = '';
    let limit = 12;

    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // chips de categoria na ordem do catálogo
    const cats = [];
    const seen = new Set();
    for (const it of items) {
      if (!seen.has(it.categoria)) {
        seen.add(it.categoria);
        cats.push([it.categoria, it.categoriaNome || it.categoria]);
      }
    }
    if (chipsEl) {
      chipsEl.innerHTML = '';
      const all = document.createElement('button');
      all.type = 'button'; all.className = 'chip is-active'; all.dataset.cat = 'todas';
      all.setAttribute('aria-pressed', 'true'); all.textContent = 'Todas';
      chipsEl.appendChild(all);
      for (const [key, label] of cats) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.dataset.cat = key;
        b.setAttribute('aria-pressed', 'false'); b.textContent = label;
        chipsEl.appendChild(b);
      }
      chipsEl.addEventListener('click', e => {
        const btn = e.target.closest('.chip');
        if (!btn) return;
        activeCat = btn.dataset.cat || 'todas';
        limit = 12;
        chipsEl.querySelectorAll('.chip').forEach(c => {
          const on = c === btn;
          c.classList.toggle('is-active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        apply();
      });
    }

    function cardHtml(it) {
      const flags = [];
      if (it.gratis) flags.push('<span>Grátis</span>');
      if (it.codigoAberto) flags.push('<span>Código aberto</span>');
      if (it.semCadastro) flags.push('<span>Sem cadastro</span>');
      const license = it.licenca ? 'Licença ' + esc(it.licenca) : 'Uso livre';
      return `<article class="app-card">
        <div class="app-card__top"><span class="app-card__cat">${esc(it.categoriaNome)}</span><span>${license}</span></div>
        <h3>${esc(it.nome)}</h3>
        <p class="app-card__desc">${esc(it.descricao)}</p>
        ${flags.length ? `<div class="app-card__flags">${flags.join('')}</div>` : ''}
        <a class="text-link app-card__link" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Abrir site <span aria-hidden="true">↗</span></a>
      </article>`;
    }

    function apply() {
      const t = term.trim().toLowerCase();
      const filtered = ordered.filter(it => {
        const catOk = activeCat === 'todas' || it.categoria === activeCat;
        if (!catOk) return false;
        if (!t) return true;
        const hay = [it.nome, it.descricao, it.categoriaNome, it.licenca, it.id].join(' ').toLowerCase();
        return hay.includes(t);
      });
      const shown = filtered.slice(0, limit);
      if (grid) grid.innerHTML = shown.map(cardHtml).join('');
      if (countEl) {
        countEl.textContent = filtered.length
          ? `Mostrando ${shown.length} de ${filtered.length} aplicativos${activeCat !== 'todas' ? ' em ' + (cats.find(c => c[0] === activeCat)?.[1] || '') : ''}`
          : 'Nenhum aplicativo encontrado. Tente outro termo ou categoria.';
      }
      if (moreBtn) moreBtn.hidden = filtered.length <= limit;
    }

    if (search) {
      search.addEventListener('input', () => {
        term = search.value || '';
        limit = 12;
        apply();
      });
    }
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        limit += 12;
        apply();
      });
    }
    apply();
  }

  /* 3. Contadores acessíveis (estado final já está no HTML) */
  function initCounters() {
    const els = [...document.querySelectorAll('[data-count]')];
    if (!els.length) return;
    if (reduce.matches || !('IntersectionObserver' in window)) {
      els.forEach(el => { el.textContent = el.dataset.count; });
      return;
    }
    function animate(el) {
      const target = parseInt(el.dataset.count, 10) || 0;
      if (reduce.matches) { el.textContent = String(target); return; }
      const start = performance.now();
      const dur = 850;
      const step = now => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = String(target);
      };
      requestAnimationFrame(step);
    }
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        animate(entry.target);
      }
    }, { threshold: 0.45 });
    els.forEach(el => { el.textContent = '0'; io.observe(el); });
  }

  /* 4. Vitrine presa ao scroll (desktop, sem reduced motion) */
  function initShowcase() {
    const section = document.querySelector('.showcase');
    if (!section) return;
    const track = section.querySelector('[data-showcase-track]');
    const sticky = section.querySelector('.showcase__sticky');
    const copies = [...section.querySelectorAll('[data-copy]')];
    const screens = [...section.querySelectorAll('[data-screen]')];
    const progressEl = section.querySelector('[data-showcase-progress]');
    if (!track || !sticky || !copies.length || !screens.length) return;

    let live = false;
    let ticking = false;
    let current = -1;

    function setActive(idx) {
      if (idx === current) return;
      current = idx;
      copies.forEach((c, i) => c.classList.toggle('is-active', i === idx));
      screens.forEach((s, i) => s.classList.toggle('is-active', i === idx));
    }
    function update() {
      if (!live) return;
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      const rect = track.getBoundingClientRect();
      const denom = Math.max(1, track.offsetHeight - sticky.offsetHeight);
      const p = Math.max(0, Math.min(1, (top - rect.top) / denom));
      if (progressEl) progressEl.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      const idx = Math.min(copies.length - 1, Math.min(screens.length - 1, Math.floor(p * copies.length)));
      setActive(idx);
    }
    function onScroll() {
      if (!live || ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; update(); });
    }
    function applyMode() {
      const shouldLive = !reduce.matches && window.innerWidth >= 920;
      if (shouldLive === live) { if (!live) setActive(0); return; }
      live = shouldLive;
      section.classList.toggle('is-live', live);
      if (!live) {
        copies.forEach((c, i) => c.classList.toggle('is-active', i === 0));
        screens.forEach((s, i) => s.classList.toggle('is-active', i === 0));
        if (progressEl) progressEl.style.transform = 'scaleX(0)';
        current = 0;
      } else {
        current = -1;
        update();
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { applyMode(); update(); });
    if (typeof reduce.addEventListener === 'function') reduce.addEventListener('change', applyMode);
    applyMode();
  }

  /* 5. Botões grandes de Rádio e Assistente acionam os widgets flutuantes */
  function initWidgetActions() {
    document.querySelectorAll('[data-open-radio]').forEach(btn => {
      btn.addEventListener('click', () => {
        const fab = document.getElementById('aa-radio-fab');
        if (fab) fab.click();
      });
    });
    document.querySelectorAll('[data-open-chat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const fab = document.getElementById('aa-chat-fab');
        if (fab) fab.click();
      });
    });
  }

  /* 6. Alterna grades entre blocos e lista compacta (seções e catálogo) */
  function initViewToggle() {
    document.querySelectorAll('[data-view-group]').forEach(group => {
      const target = document.querySelector(group.dataset.viewGroup);
      const buttons = [...group.querySelectorAll('[data-view]')];
      if (!target || !buttons.length) return;
      const key = 'applivre-vista-' + (group.dataset.viewKey || 'grade');
      function apply(view) {
        const list = view === 'list';
        target.classList.toggle('is-list', list);
        buttons.forEach(btn => {
          const on = btn.dataset.view === view;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
      let saved = 'grid';
      try { saved = localStorage.getItem(key) || 'grid'; } catch (e) {}
      apply(saved === 'list' ? 'list' : 'grid');
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const view = btn.dataset.view === 'list' ? 'list' : 'grid';
          apply(view);
          try { localStorage.setItem(key, view); } catch (e) {}
        });
      });
    });
  }

  function init() {
    initHeroCanvas();
    initCatalogoHome();
    initCounters();
    initShowcase();
    initWidgetActions();
    initViewToggle();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
