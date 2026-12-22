/* Landing AppLivre — melhorias progressivas.
   Sem JS: a página mostra o conteúdo estático completo.
   Com JS: canvas no hero, contadores e vitrine presa ao scroll (desktop).
   Respeita prefers-reduced-motion em tudo. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 1.Canvas do hero: grade de pixels que reage de leve ao mouse/scroll */
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    const hero = document.getElementById('top');
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, running = false, raf = 0, last = 0, visible = true;
    let mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const dots = [];
    const GAP = 36;

    function build() {
      dots.length = 0;
      for (let y = 18; y < h + GAP; y += GAP) {
        for (let x = 18; x < w + GAP; x += GAP) {
          const seed = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
          dots.push({
            x, y,
            r: seed > 0.86 ? 4.6 : (seed > 0.55 ? 3 : 2),
            yellow: seed > 0.86,
            phase: Math.abs(seed) * 6.28,
            drift: 4 + Math.abs(seed) * 7
          });
        }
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
      draw(performance.now());
    }

    function draw(now) {
      ctx.clearRect(0, 0, w, h);
      const t = now / 1000;
      const sy = window.scrollY * 0.06;
      for (const d of dots) {
        const dx = Math.sin(t * 0.5 + d.phase) * d.drift;
        const dy = Math.cos(t * 0.42 + d.phase) * d.drift * 0.7;
        const near = Math.max(0, 1 - Math.hypot(d.x + dx - (mouse.x + w / 2), d.y + dy - (mouse.y + h / 2)) / 280);
        const px = d.x + dx + mouse.x * 0.018 * near;
        const py = d.y + dy + mouse.y * 0.014 * near - sy;
        const r = d.r + near * 1.7;
        if (py < -12 || py > h + 12) continue;
        if (d.yellow) {
          ctx.fillStyle = `rgba(255, 212, 0, ${0.65 + near * 0.3})`;
          ctx.fillRect(px - r * 1.7, py - 1.2, r * 3.4, 2.4);
          ctx.fillRect(px - 1.2, py - r * 1.7, 2.4, r * 3.4);
        } else {
          ctx.fillStyle = `rgba(17, 17, 17, ${0.13 + near * 0.18})`;
          ctx.fillRect(px - r / 2, py - r / 2, r, r);
        }
      }
    }

    function loop(now) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (now - last < 33) return;
      last = now;
      mouse.x += (mouse.tx - mouse.x) * 0.07;
      mouse.y += (mouse.ty - mouse.y) * 0.07;
      draw(now);
    }

    function start() {
      if (running || reduce.matches || window.innerWidth < 760) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }
    function redraw() { if (!reduce.matches && window.innerWidth >= 760) draw(performance.now()); else ctx.clearRect(0, 0, w, h); }

    window.addEventListener('resize', () => { resize(); if (!running) redraw(); }, { passive: true });
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 60;
      mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 60;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { mouse.tx = 0; mouse.ty = 0; }, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: 0.02 });
      io.observe(hero);
    }

    const apply = () => {
      if (reduce.matches) { stop(); ctx.clearRect(0, 0, w, h); }
      else { redraw(); start(); }
    };
    resize();
    apply();
    if (typeof reduce.addEventListener === 'function') reduce.addEventListener('change', apply);
  }

  /* 2. Contadores acessíveis (estado final já está no HTML) */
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

  /* 3. Vitrine presa ao scroll (desktop, sem reduced motion) */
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

  function init() {
    initHeroCanvas();
    initCounters();
    initShowcase();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
