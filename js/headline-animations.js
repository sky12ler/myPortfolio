/*
 * SKYLER — Section-Specific Headline Animation Engine & Navigation Replay Controller
 * -----------------------------------------------------------------------------
 * Supports:
 *  - hero-replay (Home), line-mask (About, Leadership), text-scramble (Stack),
 *    image-filled (Work & Flagship detail), word-reveal (Project detail fallback),
 *    horizontal-mask (Experience), split-flap (Achievements),
 *    character-reveal (Certificates), outline-sweep (Contact).
 *  - Replay on EVERY explicit navigation click (desktop nav, mobile dock, More menu,
 *    repeated clicks on active item) without triggering intermediate sections.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const P = () => (window.SKYLER_PARAMS?.headlines) || {};
  const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-';
  const registry = new Map();
  let navGen = 0;
  let activeNavTarget = null;
  let paused = false;

  const isMobile = () => window.innerWidth < 768;
  const durMs = (cfg, fallback) => {
    const scale = isMobile() ? (P().mobileDurationScale ?? 0.78) : 1;
    return Math.round((cfg.duration ?? fallback) * 1000 * scale);
  };

  function cleanupEntry(entry, resetDOM = true) {
    if (!entry) return;
    entry.gen += 1;
    entry.timers.forEach(t => clearTimeout(t));
    entry.timers.length = 0;
    if (entry.raf) { cancelAnimationFrame(entry.raf); entry.raf = 0; }
    const el = entry.el;
    el.classList.remove('hl-image-fill', 'hl-horiz-mask', 'hl-outline-sweep', 'hl-hero-replay');
    el.style.removeProperty('--hl-dur');
    el.style.removeProperty('--hl-bg-img');
    el.style.removeProperty('min-height');
    if (resetDOM && entry.origHTML !== undefined && el.innerHTML !== entry.origHTML) {
      el.innerHTML = entry.origHTML;
    }
    if (entry.cfg.type === 'image-filled') el.classList.add('hl-image-persist');
    if (entry.cfg.type === 'outline-sweep' || entry.cfg.type === 'outline-fill') el.classList.add('hl-outline-persist');
    entry.label?.classList.remove('hl-label-anim');
  }

  function finishEntry(entry) {
    // Retain persistent split-flap board styling after completion; only clear timers/flipping state
    const keepFlaps = entry.cfg.type === 'split-flap' && entry.el.querySelector('.hl-flap-cell');
    if (keepFlaps) {
      entry.el.querySelectorAll('.hl-flap-cell.is-flipping').forEach(c => c.classList.remove('is-flipping'));
      entry.el.classList.add('hl-flap-persist');
    }
    cleanupEntry(entry, !keepFlaps);
    entry.state = 'completed';
  }

  function playLabel(entry) {
    if (!entry.label) return;
    entry.label.classList.remove('hl-label-anim');
    void entry.label.offsetWidth;
    entry.label.classList.add('hl-label-anim');
  }

  /* --------------------------------------------------- 8 Animation Engines */
  function runHeroReplay(entry, gen) {
    const dur = durMs(entry.cfg, 0.75);
    entry.el.classList.add('hl-hero-replay');
    entry.timers.push(setTimeout(() => { if (entry.gen === gen) finishEntry(entry); }, dur + 40));
  }

  function runLineMask(entry, gen) {
    const el = entry.el;
    const dur = durMs(entry.cfg, 0.85);
    const stagger = Math.round((entry.cfg.stagger ?? 0.12) * 1000);

    // Measure actual rendered visual lines by wrapping words temporarily
    const tempNodes = [];
    const walkWords = node => {
      if (node.nodeType === 3) {
        const parts = node.nodeValue.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.append(document.createTextNode(part));
          else {
            const w = document.createElement('span');
            w.textContent = part;
            if (node.parentElement !== el) w.dataset.accent = '1';
            tempNodes.push(w);
            frag.append(w);
          }
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) {
        [...node.childNodes].forEach(walkWords);
      }
    };
    [...el.childNodes].forEach(walkWords);

    const lines = [];
    let curTop = null, curLine = [];
    tempNodes.forEach(w => {
      const top = Math.round(w.getBoundingClientRect().top);
      if (curTop === null || Math.abs(top - curTop) <= 6) {
        curTop = top;
        curLine.push(w);
      } else {
        lines.push(curLine);
        curTop = top;
        curLine = [w];
      }
    });
    if (curLine.length) lines.push(curLine);

    if (!lines.length) { finishEntry(entry); return; }

    const sr = document.createElement('span');
    sr.className = 'hl-sr-only';
    sr.textContent = entry.origText;

    const wrap = document.createDocumentFragment();
    wrap.append(sr);
    const inners = [];
    lines.forEach((words, li) => {
      const clip = document.createElement('span');
      clip.className = 'hl-line-clip';
      clip.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.className = 'hl-line-inner';
      inner.style.setProperty('--hl-dur', `${Math.round(dur * 0.72)}ms`);
      inner.style.setProperty('--hl-delay', `${li * stagger}ms`);
      words.forEach((w, wi) => {
        if (wi > 0) inner.append(document.createTextNode(' '));
        if (w.dataset.accent) {
          const sp = document.createElement('span');
          sp.textContent = w.textContent;
          inner.append(sp);
        } else {
          inner.append(document.createTextNode(w.textContent));
        }
      });
      clip.append(inner);
      wrap.append(clip);
      inners.push(inner);
    });

    el.innerHTML = '';
    el.append(wrap);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (entry.gen === gen) inners.forEach(n => n.classList.add('is-in'));
    }));

    const total = dur + lines.length * stagger + 60;
    entry.timers.push(setTimeout(() => { if (entry.gen === gen) finishEntry(entry); }, total));
  }

  function runWordReveal(entry, gen) {
    const el = entry.el;
    const dur = durMs(entry.cfg, 0.75);
    const stagger = Math.round((entry.cfg.stagger ?? 0.075) * 1000);
    const words = entry.origText.trim().split(/\s+/);
    const sr = `<span class="hl-sr-only">${entry.origText}</span>`;
    el.innerHTML = sr + words.map((w, i) =>
      `<span class="hl-word-clip" aria-hidden="true"><span class="hl-word-inner" style="--hl-dur:${Math.round(dur * 0.7)}ms;--hl-delay:${i * stagger}ms">${w}</span></span>`
    ).join(' ');
    const inners = el.querySelectorAll('.hl-word-inner');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (entry.gen === gen) inners.forEach(n => n.classList.add('is-in'));
    }));
    entry.timers.push(setTimeout(() => { if (entry.gen === gen) finishEntry(entry); }, dur + words.length * stagger + 50));
  }

  function runTextScramble(entry, gen) {
    const el = entry.el;
    const dur = durMs(entry.cfg, 0.9);
    const rect = el.getBoundingClientRect();
    if (rect.height) el.style.minHeight = `${Math.ceil(rect.height)}px`;

    const text = entry.origText;
    const sr = document.createElement('span');
    sr.className = 'hl-sr-only';
    sr.textContent = text;
    const vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    el.innerHTML = '';
    el.append(sr, vis);

    const start = performance.now();
    let lastTick = 0;
    const tickMs = 1000 / (entry.cfg.fps ?? 24);

    function step(now) {
      if (entry.gen !== gen || paused) return;
      const p = Math.min(1, (now - start) / dur);
      if (now - lastTick >= tickMs || p >= 1) {
        lastTick = now;
        const resolved = Math.floor(p * text.length);
        let html = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === ' ' || ch === '.' || ch === ',' || ch === '/' || ch === '-') {
            html += ch;
          } else if (i < resolved) {
            html += ch;
          } else if (i < resolved + 3) {
            const r = SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
            html += `<span class="hl-scramble-char">${r}</span>`;
          } else {
            html += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          }
        }
        vis.innerHTML = html;
      }
      if (p < 1) entry.raf = requestAnimationFrame(step);
      else finishEntry(entry);
    }
    entry.raf = requestAnimationFrame(step);
  }

  function runImageFilled(entry, gen) {
    const el = entry.el;
    const dur = durMs(entry.cfg, 1.15);
    const img = entry.cfg.image || 'assets/project-covers/02-vericargo.png';
    const resolvedImg = new URL(img, document.baseURI).href;
    el.style.setProperty('--hl-dur', `${dur}ms`);
    el.style.setProperty('--hl-bg-img', `url("${resolvedImg}")`);
    el.classList.add('hl-image-fill');
    entry.timers.push(setTimeout(() => { if (entry.gen === gen) finishEntry(entry); }, dur + 60));
  }

  function runHorizontalMask(entry, gen) {
    const el = entry.el;
    const dur = durMs(entry.cfg, 0.8);
    el.style.setProperty('--hl-dur', `${dur}ms`);
    el.classList.add('hl-horiz-mask');
    entry.timers.push(setTimeout(() => { if (entry.gen === gen) finishEntry(entry); }, dur + 50));
  }

  function runSplitFlap(entry, gen) {
    const el = entry.el;
    if (window.innerWidth < 360) { runCharacterReveal(entry, gen); return; }
    const dur = durMs(entry.cfg, 1.15);
    const stagger = Math.round((entry.cfg.stagger ?? 0.035) * 1000);

    // Extract words while preserving accent <span> membership and ensuring word separation
    const wordTokens = [];
    const tmp = document.createElement('div');
    tmp.innerHTML = entry.origHTML;
    [...tmp.childNodes].forEach(node => {
      const isAccent = node.nodeType === 1 && node.tagName === 'SPAN';
      const txt = (node.textContent || '').trim();
      if (!txt) return;
      txt.split(/\s+/).forEach(w => {
        if (w) wordTokens.push({ word: w, isAccent });
      });
    });

    const fullText = wordTokens.map(t => t.word).join(' ');
    const sr = document.createElement('span');
    sr.className = 'hl-sr-only';
    sr.textContent = fullText;

    const wrap = document.createDocumentFragment();
    wrap.append(sr);
    const cells = [];
    wordTokens.forEach(({ word, isAccent }, wi, arr) => {
      const wSpan = document.createElement('span');
      wSpan.className = isAccent ? 'hl-flap-word is-accent' : 'hl-flap-word';
      wSpan.setAttribute('aria-hidden', 'true');
      [...word].forEach(ch => {
        const cell = document.createElement('span');
        cell.className = 'hl-flap-cell';
        cell.textContent = SCRAMBLE_CHARS[Math.floor(Math.random() * 26)];
        cells.push({ cell, target: ch });
        wSpan.append(cell);
      });
      wrap.append(wSpan);
      if (wi < arr.length - 1) wrap.append(document.createTextNode(' '));
    });

    el.innerHTML = '';
    el.append(wrap);

    cells.forEach(({ cell, target }, i) => {
      const t1 = i * stagger;
      entry.timers.push(setTimeout(() => {
        if (entry.gen !== gen) return;
        cell.textContent = SCRAMBLE_CHARS[Math.floor(Math.random() * 36)];
        cell.classList.add('is-flipping');
      }, t1));
      entry.timers.push(setTimeout(() => {
        if (entry.gen !== gen) return;
        cell.classList.remove('is-flipping');
        void cell.offsetWidth;
        cell.textContent = target;
        cell.classList.add('is-flipping');
      }, t1 + 140));
    });

    const total = Math.max(dur, cells.length * stagger + 380);
    entry.timers.push(setTimeout(() => { if (entry.gen === gen) finishEntry(entry); }, total));
  }

  function runCharacterReveal(entry, gen) {
    const el = entry.el;
    const dur = durMs(entry.cfg, 0.75);
    const stagger = Math.round((entry.cfg.stagger ?? 0.025) * 1000);
    const text = entry.origText;
    const sr = `<span class="hl-sr-only">${text}</span>`;
    let idx = 0;
    const body = text.split(' ').map(word =>
      `<span class="hl-flap-word" aria-hidden="true">${[...word].map(ch =>
        `<span class="hl-char" style="--hl-delay:${(idx++) * stagger}ms">${ch}</span>`
      ).join('')}</span>`
    ).join(' ');
    el.innerHTML = sr + body;
    const chars = el.querySelectorAll('.hl-char');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (entry.gen === gen) chars.forEach(c => c.classList.add('is-in'));
    }));
    entry.timers.push(setTimeout(() => { if (entry.gen === gen) finishEntry(entry); }, dur + idx * stagger + 50));
  }

  function runOutlineSweep(entry, gen) {
    const el = entry.el;
    const dur = durMs(entry.cfg, 0.95);
    el.style.setProperty('--hl-dur', `${dur}ms`);
    el.classList.add('hl-outline-sweep');
    entry.timers.push(setTimeout(() => { if (entry.gen === gen) finishEntry(entry); }, dur + 50));
  }

  const RUNNERS = {
    'hero-replay': runHeroReplay,
    'line-mask': runLineMask,
    'word-reveal': runWordReveal,
    'text-scramble': runTextScramble,
    'image-filled': runImageFilled,
    'horizontal-mask': runHorizontalMask,
    'split-flap': runSplitFlap,
    'character-reveal': runCharacterReveal,
    'outline-sweep': runOutlineSweep,
    'outline-fill': runOutlineSweep
  };

  /* --------------------------------------------------- Public Controller */
  const api = SKY.headlines = {
    register(id, { el, label = null, config = {} }) {
      if (!el) return;
      registry.set(id, {
        id, el, label, cfg: config,
        origHTML: el.innerHTML,
        origText: el.textContent,
        state: 'idle',
        gen: 0,
        timers: [],
        raf: 0
      });
    },
    play(id, force = false) {
      const entry = registry.get(id);
      if (!entry || paused) return;
      if (!force && (entry.state === 'completed' || entry.state === 'animating')) return;
      if (SKY.flags?.reduced) { entry.state = 'completed'; return; }
      cleanupEntry(entry, true);
      entry.el.classList.remove('hl-image-persist', 'hl-outline-persist', 'hl-flap-persist');
      const gen = ++entry.gen;
      entry.state = 'animating';
      playLabel(entry);
      const fn = RUNNERS[entry.cfg.type] || runLineMask;
      fn(entry, gen);
    },
    replay(id) {
      this.play(id, true);
    },
    complete(id) {
      const entry = registry.get(id);
      if (entry) finishEntry(entry);
    },
    cancel(id) {
      const entry = registry.get(id);
      if (entry) { cleanupEntry(entry); entry.state = 'idle'; }
    },
    pauseAll() {
      paused = true;
      registry.forEach(entry => {
        if (entry.state === 'animating') finishEntry(entry);
      });
    },
    resumeAll() {
      paused = false;
    },
    getState(id) {
      return registry.get(id)?.state;
    }
  };

  /* ---------------------------------------- Register Homepage & Detail Headlines */
  function registerAll() {
    const cfgs = P().configs || {};
    const slug = document.body.dataset.projectSlug;
    if (slug) {
      const h1 = document.querySelector('.detail-copy h1');
      const proj = (window.PROJECTS || []).find(p => p.slug === slug);
      const isFlagship = ['vericargo', 'university-workflow-intelligence', 'aquashift', 'logiwise'].includes(slug);
      if (h1) {
        api.register('project-detail', {
          el: h1,
          label: document.querySelector('.detail-copy .detail-meta'),
          config: isFlagship && proj?.cover
            ? { type: 'image-filled', duration: 1.1, image: `../../${proj.cover}` }
            : { type: 'line-mask', duration: 0.8, stagger: 0.1 }
        });
        api.replay('project-detail');
      }
      return;
    }

    const map = [
      ['top', '#top .cinema-name', '#top .hero-version'],
      ['about', '#about .about-story h2', '#about .label'],
      ['work', '#work .section-head h2', '#work .label'],
      ['experience', '#experience h2', '#experience .label'],
      ['stack', '#stack .section-head h2', '#stack .label'],
      ['leadership', '#leadership .section-head h2', '#leadership .label'],
      ['achievements', '#achievements .section-head h2', '#achievements .label'],
      ['credentials', '#achievements .credentials-panel .kicker', null],
      ['contact', '#contact h2', '#contact .label']
    ];
    map.forEach(([id, hSel, lSel]) => {
      const el = document.querySelector(hSel);
      if (!el) return;
      const cfg = cfgs[id] || {};
      if (cfg.type === 'image-filled') {
        const persistUrl = new URL(cfg.image || 'assets/project-covers/02-vericargo.png', document.baseURI).href;
        el.style.setProperty('--hl-persist-img', `url("${persistUrl}")`);
        el.classList.add('hl-image-persist');
      }
      if (cfg.type === 'outline-sweep' || cfg.type === 'outline-fill') {
        el.classList.add('hl-outline-persist');
      }
      api.register(id, { el, label: lSel ? document.querySelector(lSel) : null, config: cfg });
    });
  }

  /* ---------------------------------------- Scroll Observer & Nav Replay */
  function setupObserversAndNav() {
    if (document.body.dataset.projectSlug) return;

    const io = new IntersectionObserver(entries => {
      if (activeNavTarget || paused) return;
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        if (id && id !== 'top') {
          api.play(id, false);
          if (id === 'achievements') api.play('credentials', false);
        }
      });
    }, { threshold: P().scrollThreshold ?? 0.22 });

    ['about', 'work', 'experience', 'stack', 'leadership', 'achievements', 'contact'].forEach(id => {
      const sec = document.getElementById(id);
      if (sec) io.observe(sec);
    });

    // Explicit Navigation Replay (Desktop #nav, Brand, Hero CTAs, Mobile Dock, More Panel)
    function handleNavClick(e) {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;
      const id = hash.slice(1);
      if (!registry.has(id)) return;

      e.preventDefault();
      const myGen = ++navGen;
      activeNavTarget = id;

      // Close mobile menus if open
      document.querySelector('#nav')?.classList.remove('open');
      document.querySelector('.menu-button')?.setAttribute('aria-expanded', 'false');

      const targetEl = document.getElementById(id);
      if (!targetEl) return;

      const checkArrivalAndReplay = () => {
        if (navGen !== myGen) return;
        activeNavTarget = null;
        api.replay(id);
        if (id === 'achievements') api.replay('credentials');
      };

      const rect = targetEl.getBoundingClientRect();
      const alreadyVisible = Math.abs(rect.top) < window.innerHeight * 0.35;

      if (alreadyVisible) {
        targetEl.scrollIntoView({ behavior: SKY.flags?.reduced ? 'auto' : 'smooth', block: 'start' });
        checkArrivalAndReplay();
        return;
      }

      // Smooth scroll and watch until target enters viewport (never triggering intermediate sections)
      targetEl.scrollIntoView({ behavior: SKY.flags?.reduced ? 'auto' : 'smooth', block: 'start' });
      let arrived = false;
      const onScrollEnd = () => {
        if (arrived || navGen !== myGen) return;
        const r = targetEl.getBoundingClientRect();
        if (r.top <= window.innerHeight * 0.45 && r.bottom >= 80) {
          arrived = true;
          cleanupScrollWatch();
          checkArrivalAndReplay();
        }
      };
      const cancelOnUserInput = () => {
        if (navGen === myGen) { activeNavTarget = null; cleanupScrollWatch(); }
      };
      const fallbackTimer = setTimeout(() => {
        if (!arrived && navGen === myGen) { arrived = true; cleanupScrollWatch(); checkArrivalAndReplay(); }
      }, 950);
      function cleanupScrollWatch() {
        window.removeEventListener('scroll', onScrollEnd);
        window.removeEventListener('wheel', cancelOnUserInput);
        window.removeEventListener('touchstart', cancelOnUserInput);
        clearTimeout(fallbackTimer);
      }
      window.addEventListener('scroll', onScrollEnd, { passive: true });
      window.addEventListener('wheel', cancelOnUserInput, { passive: true, once: true });
      window.addEventListener('touchstart', cancelOnUserInput, { passive: true, once: true });
    }

    document.addEventListener('click', handleNavClick);
  }

  // Coordinate with opening & full-screen smoke transitions
  SKY.on?.('ink:prepare', () => api.pauseAll());
  SKY.on?.('ink:complete', () => api.resumeAll());
  SKY.on?.('ink:cancel', () => api.resumeAll());

  function boot() {
    const fontsReady = Promise.race([
      document.fonts?.ready || Promise.resolve(),
      new Promise(res => setTimeout(res, 1200))
    ]);
    fontsReady.then(() => {
      registerAll();
      if (SKY.whenReady) SKY.whenReady().then(setupObserversAndNav);
      else setupObserversAndNav();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
