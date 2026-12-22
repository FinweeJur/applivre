/* motion.js — kit de animações vanilla, zero dependências.
 * Uso: <script type="module" src="/motion.js"></script> ou
 *      import { initMotion } from './motion.js'; const cleanup = initMotion();
 *
 * Marque no HTML:
 *   data-reveal="up|fade|left|right|scale|blur|clip"  (classe .is-visible ao entrar)
 *   data-stagger nos containers (o JS atribui --i aos filhos)
 *   data-parallax="0.15"  (camadas decorativas)
 *   data-motion-progress  (barra/indicador de progresso da página)
 *   data-scroll-video     (seção .motion-scroll-video com <video> e pôster)
 *   data-tilt="8"         (máx. graus; só pointer fino)
 *   data-magnetic="0.25"  (força; só pointer fino)
 *   data-cursor-glow      (ativo dentro desses elementos)
 *
 * Tudo desliga com prefers-reduced-motion. Retorna função de limpeza.
 */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export function initMotion(opts = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const doc = document.documentElement;
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cleanups = [];
  let started = false;
  let reducedHandler = null;

  const add = (target, type, fn, options) => {
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  };

  function showAllReveals() {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'));
  }

  function start() {
    if (started || mqReduce.matches) return;
    started = true;
    doc.classList.add('motion-js');

    /* 1. Stagger: distribui --i entre irmãos */
    document.querySelectorAll('[data-stagger]').forEach(parent => {
      [...parent.children].forEach((child, i) => {
        if (child.hasAttribute('data-reveal')) child.style.setProperty('--i', String(i));
      });
    });

    /* 2. Reveals com IntersectionObserver */
    const revealEls = [...document.querySelectorAll('[data-reveal]')];
    if (revealEls.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      }, { threshold: opts.revealThreshold ?? 0.15, rootMargin: opts.revealMargin ?? '0px 0px -8% 0px' });
      revealEls.forEach(el => io.observe(el));
      cleanups.push(() => io.disconnect());
      // Segurança: se algo não intersectar (altura 0, print), mostra após 4s.
      const fallback = setTimeout(() => revealEls.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible');
      }), 4000);
      cleanups.push(() => clearTimeout(fallback));
    } else {
      showAllReveals();
    }

    /* 3. Loop único de rAF para parallax, progresso, vídeo e cursor */
    const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
    const progressEls = [...document.querySelectorAll('[data-motion-progress]')];
    const videoEls = [...document.querySelectorAll('[data-scroll-video]')];
    const sequenceEls = [...document.querySelectorAll('[data-scroll-sequence]')];
    const glowTargets = [...document.querySelectorAll('[data-cursor-glow]')];
    const pointerFine = finePointer();

    const videoStates = videoEls.map(section => {
      const video = section.querySelector('video');
      if (!video) return null;
      video.muted = true;
      video.playsInline = true;
      video.loop = false;
      video.pause();
      if (!video.hasAttribute('poster')) {
        const poster = section.querySelector('.motion-scroll-video__poster');
        if (poster && poster.currentSrc) video.setAttribute('poster', poster.currentSrc);
      }
      // Só baixa o vídeo quando a seção se aproxima do viewport.
      const state = { section, video, target: 0, current: 0, ready: false, loaded: false };
      if ('IntersectionObserver' in window) {
        const vio = new IntersectionObserver(entries => {
          for (const e of entries) {
            if (e.isIntersecting && !state.loaded) {
              state.loaded = true;
              video.preload = 'auto';
              try { video.load(); } catch (_) {}
            }
          }
        }, { rootMargin: '300px 0px' });
        vio.observe(section);
        cleanups.push(() => vio.disconnect());
      } else {
        state.loaded = true;
        video.preload = 'auto';
      }
      add(video, 'loadedmetadata', () => { state.ready = true; }, { once: true });
      return state;
    }).filter(Boolean);

    // Sequência de frames em canvas (alternativa ao vídeo no scroll).
    // HTML: <section data-scroll-sequence data-sequence-base="./frames/frame_"
    //        data-sequence-count="117" data-sequence-digits="4" data-sequence-ext=".webp">
    const sequenceStates = sequenceEls.map(section => {
      const canvas = section.querySelector('canvas');
      const count = parseInt(section.dataset.sequenceCount || '0', 10);
      if (!canvas || !count) return null;
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return null;
      const digits = parseInt(section.dataset.sequenceDigits || '4', 10);
      const base = section.dataset.sequenceBase || './frames/frame_';
      const ext = section.dataset.sequenceExt || '.webp';
      const st = { section, canvas, ctx, count, images: new Array(count), ready: new Array(count).fill(false), target: 0, current: 0, drawn: -1, loaded: false };
      const loadFrame = i => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          st.ready[i] = true;
          if (i === 0) { canvas.width = img.naturalWidth; canvas.height = img.naturalHeight; }
          if (Math.round(st.current) === i) st.drawn = -1;
        };
        img.src = `${base}${String(i + 1).padStart(digits, '0')}${ext}`;
        st.images[i] = img;
      };
      const preload = () => {
        if (st.loaded) return;
        st.loaded = true;
        for (let i = 0; i < count; i++) loadFrame(i);
      };
      if ('IntersectionObserver' in window) {
        const sio = new IntersectionObserver(entries => {
          for (const e of entries) if (e.isIntersecting) preload();
        }, { rootMargin: '400px 0px' });
        sio.observe(section);
        cleanups.push(() => sio.disconnect());
      } else preload();
      return st;
    }).filter(Boolean);

    // Cursor glow
    let glow = null, glowTarget = { x: innerWidth / 2, y: innerHeight / 2 }, glowPos = { x: glowTarget.x, y: glowTarget.y };
    if (glowTargets.length && pointerFine) {
      glow = document.createElement('div');
      glow.className = 'motion-cursor-glow';
      glow.setAttribute('aria-hidden', 'true');
      document.body.appendChild(glow);
      cleanups.push(() => glow && glow.remove());
      glowTargets.forEach(t => {
        add(t, 'pointerenter', () => { glow.classList.add('is-active'); });
        add(t, 'pointerleave', () => { glow.classList.remove('is-active'); });
      });
      add(window, 'pointermove', e => { glowTarget.x = e.clientX; glowTarget.y = e.clientY; }, { passive: true });
    }

    let raf = 0, lastScrollY = window.scrollY;
    function frame() {
      raf = 0;
      const vh = window.innerHeight || 1;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const pageProgress = clamp(window.scrollY / maxScroll);

      for (const el of progressEls) el.style.setProperty('--progress', pageProgress.toFixed(4));

      for (const el of parallaxEls) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const center = r.top + r.height / 2 - vh / 2;
        const speed = parseFloat(el.dataset.parallax) || 0.12;
        // ±200px * velocidade: 0.12 => ~24px no topo/base. Ajuste no HTML/CSS.
        const y = -(center / vh) * speed * 200;
        el.style.setProperty('--parallax-y', y.toFixed(2) + 'px');
      }

      for (const st of videoStates) {
        const r = st.section.getBoundingClientRect();
        const travel = Math.max(1, st.section.offsetHeight - vh);
        st.target = clamp(-r.top / travel);
        if (r.bottom < -vh || r.top > vh * 2) continue;
        if (st.ready && isFinite(st.video.duration) && st.video.duration > 0 && !st.video.seeking) {
          const goal = st.target * Math.max(0, st.video.duration - 0.05);
          // Interpolar para deixar o scrub suave em vez de "pular" entre quadros.
          st.current += (goal - st.current) * 0.14;
          if (Math.abs(goal - st.current) < 0.008) st.current = goal;
          if (Math.abs(st.video.currentTime - st.current) > 0.012) {
            try { st.video.currentTime = st.current; } catch (_) {}
          }
        }
      }

      for (const st of sequenceStates) {
        const r = st.section.getBoundingClientRect();
        const travel = Math.max(1, st.section.offsetHeight - vh);
        st.target = clamp(-r.top / travel) * (st.count - 1);
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const lerp = parseFloat(st.section.dataset.sequenceLerp) || 0.3;
        st.current += (st.target - st.current) * lerp;
        if (Math.abs(st.target - st.current) < 0.01) st.current = st.target;
        const idx = clamp(Math.round(st.current), 0, st.count - 1);
        if (idx !== st.drawn && st.ready[idx]) {
          const img = st.images[idx];
          if (st.canvas.width !== img.naturalWidth || st.canvas.height !== img.naturalHeight) {
            st.canvas.width = img.naturalWidth;
            st.canvas.height = img.naturalHeight;
          }
          st.ctx.clearRect(0, 0, st.canvas.width, st.canvas.height);
          st.ctx.drawImage(img, 0, 0);
          st.drawn = idx;
        }
      }

      if (glow) {
        glowPos.x += (glowTarget.x - glowPos.x) * 0.16;
        glowPos.y += (glowTarget.y - glowPos.y) * 0.16;
        glow.style.transform = `translate3d(${glowPos.x.toFixed(1)}px, ${glowPos.y.toFixed(1)}px, 0)`;
      }
      lastScrollY = window.scrollY;

      // Loop contínuo só quando existe algo dependente de rAF; reveals puros param aqui.
      if (glow || parallaxEls.length || progressEls.length || videoStates.length || sequenceStates.length) {
        raf = requestAnimationFrame(frame);
      }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    add(window, 'scroll', kick, { passive: true });
    add(window, 'resize', kick);
    cleanups.push(() => { if (raf) cancelAnimationFrame(raf); });
    kick();

    /* 4. Tilt + magnético no pointer fino */
    if (pointerFine) {
      document.querySelectorAll('[data-tilt]').forEach(el => {
        const max = parseFloat(el.dataset.tilt) || 8;
        const move = e => {
          const r = el.getBoundingClientRect();
          const px = clamp((e.clientX - r.left) / r.width, 0, 1) * 2 - 1;
          const py = clamp((e.clientY - r.top) / r.height, 0, 1) * 2 - 1;
          el.classList.add('is-tilting');
          el.style.setProperty('--ry', (px * max).toFixed(2) + 'deg');
          el.style.setProperty('--rx', (-py * max).toFixed(2) + 'deg');
        };
        const leave = () => {
          el.classList.remove('is-tilting');
          el.style.setProperty('--rx', '0deg');
          el.style.setProperty('--ry', '0deg');
        };
        add(el, 'pointermove', move);
        add(el, 'pointerleave', leave);
        add(el, 'blur', leave);
      });

      document.querySelectorAll('[data-magnetic]').forEach(el => {
        const strength = parseFloat(el.dataset.magnetic) || 0.25;
        const move = e => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const mx = clamp(dx * strength, -14, 14);
          const my = clamp(dy * strength, -14, 14);
          el.style.setProperty('--mx', mx.toFixed(1) + 'px');
          el.style.setProperty('--my', my.toFixed(1) + 'px');
        };
        const leave = () => {
          el.style.setProperty('--mx', '0px');
          el.style.setProperty('--my', '0px');
        };
        add(el, 'pointermove', move);
        add(el, 'pointerleave', leave);
        add(el, 'blur', leave);
      });
    }
  }

  function stop() {
    if (!started) return;
    started = false;
    cleanups.splice(0).forEach(fn => { try { fn(); } catch (_) {} });
    doc.classList.remove('motion-js');
    showAllReveals();
  }

  function applyPreference() {
    if (mqReduce.matches) {
      // Garante estado final legível e desliga tudo.
      doc.classList.remove('motion-js');
      showAllReveals();
    } else {
      start();
    }
  }

  if (typeof mqReduce.addEventListener === 'function') {
    reducedHandler = () => applyPreference();
    mqReduce.addEventListener('change', reducedHandler);
  }
  applyPreference();

  return () => {
    if (reducedHandler) mqReduce.removeEventListener('change', reducedHandler);
    stop();
  };
}

// Auto-init quando carregado como módulo no navegador (pode desligar com ?motion=off)
if (typeof document !== 'undefined') {
  const boot = () => {
    if (new URLSearchParams(location.search).get('motion') === 'off') return;
    window.__motionCleanup = initMotion();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
}
