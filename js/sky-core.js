/*
 * SKYLER core — shared lifecycle coordinator + authoritative theme controller.
 *
 *  Lifecycle states:  initialising → intro-playing → hero-revealing → ready ⇄ theme-transitioning
 *  Events (window CustomEvents): intro:prepare intro:start intro:reveal intro:complete intro:skip intro:cancel
 *                                ink:prepare ink:start ink:complete ink:cancel  sky:state  theme:change
 *
 *  Theme state lives in exactly one place: <html data-theme="dark|light">, persisted in
 *  localStorage('skyler-theme') and restored by the inline boot script before first paint.
 *
 *  Public API:  window.SKY.theme.toggle(point?) · refresh() · setTimeScale(n) · destroy()
 */
(() => {
  const root = document.documentElement;
  const P = window.SKYLER_PARAMS || {};
  const STORAGE_KEY = 'skyler-theme';
  const listeners = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const qs = new URLSearchParams(location.search);

  const SKY = window.SKY = window.SKY || {};
  SKY.params = P;
  SKY.flags = { gl: qs.get('gl') !== '0', reduced: reduced.matches };
  SKY.state = root.classList.contains('intro-pending') ? 'initialising' : 'ready';

  SKY.emit = (name, detail = {}) => window.dispatchEvent(new CustomEvent(name, { detail }));
  SKY.on = (name, fn, opts) => { window.addEventListener(name, fn, opts); listeners.push([name, fn]); return () => window.removeEventListener(name, fn); };
  SKY.setState = state => {
    if (SKY.state === state) return;
    SKY.state = state;
    root.dataset.skyState = state;
    SKY.emit('sky:state', { state });
  };
  root.dataset.skyState = SKY.state;
  /** Resolves once the page reaches "ready" (intro done or skipped). */
  SKY.whenReady = () => new Promise(res => {
    if (SKY.state === 'ready' || SKY.state === 'theme-transitioning') return res();
    const off = SKY.on('sky:state', e => { if (e.detail.state === 'ready') { off(); res(); } });
  });
  reduced.addEventListener?.('change', e => { SKY.flags.reduced = e.matches; });

  /* ---------------------------------------------------------------- theme */
  const getTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
  const store = theme => { try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* private mode */ } };

  function syncSwitches(theme = getTheme()) {
    document.querySelectorAll('[data-theme-switch]').forEach(btn => {
      btn.setAttribute('aria-checked', String(theme === 'dark'));
      btn.setAttribute('aria-label', theme === 'dark' ? 'Dark theme on. Switch to light theme' : 'Light theme on. Switch to dark theme');
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = (P.themes?.[theme]?.bg) || (theme === 'dark' ? '#0a1017' : '#f2efe6');
  }

  /** Applies a theme to the live document (no animation). */
  function applyTheme(theme) {
    root.dataset.theme = theme;
    store(theme);
    syncSwitches(theme);
    SKY.emit('theme:change', { theme });
  }

  /** CSS-only cross-fade used when WebGL / snapshots are unavailable or reduced motion is on. */
  function fallbackSwap(theme) {
    if (SKY.flags.reduced) { applyTheme(theme); return Promise.resolve(); }
    root.classList.add('theme-fading');
    applyTheme(theme);
    return new Promise(res => setTimeout(() => { root.classList.remove('theme-fading'); res(); }, P.ink?.fallbackFadeMs || 450));
  }

  let busy = null;
  let timeScale = 1;
  const theme = SKY.theme = {
    get current() { return getTheme(); },
    set: applyTheme,
    /**
     * Toggle with the Ink Bleed transition.
     * @param {{x:number,y:number}} [point] viewport coordinates of the ink origin (click / tap / switch centre)
     */
    async toggle(point) {
      const target = getTheme() === 'dark' ? 'light' : 'dark';
      // Never run ink while the opening overlay is up – just swap.
      if (SKY.state === 'intro-playing' || SKY.state === 'initialising' || SKY.state === 'hero-revealing') { applyTheme(target); return; }
      const ink = SKY.ink;
      if (ink && ink.isRunning()) { ink.retarget(point, target); return; }
      if (busy) return;
      if (!ink || !ink.available() || SKY.flags.reduced) { busy = fallbackSwap(target); await busy; busy = null; return; }
      busy = ink.run(target, point, timeScale).catch(err => { console.warn('[SKYLER] ink transition fell back:', err); return fallbackSwap(target); });
      await busy; busy = null;
    },
    refresh() { syncSwitches(); SKY.ink?.invalidate(); },
    setTimeScale(n) { timeScale = Math.max(0.05, Number(n) || 1); },
    get timeScale() { return timeScale; },
    destroy() { listeners.splice(0).forEach(([n, f]) => window.removeEventListener(n, f)); SKY.ink?.destroy(); }
  };

  /* --------------------------------------------------- pill switch wiring */
  function bindSwitch(btn) {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    let lastPointer = null;
    btn.addEventListener('pointerdown', e => { lastPointer = { x: e.clientX, y: e.clientY, t: performance.now() }; btn.classList.add('is-pressed'); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => btn.addEventListener(t, () => btn.classList.remove('is-pressed')));
    btn.addEventListener('click', e => {
      // pointer activation → actual tap point; keyboard (detail===0) → switch centre
      let point;
      if (e.detail > 0 && lastPointer && performance.now() - lastPointer.t < 1200) point = { x: lastPointer.x, y: lastPointer.y };
      else { const r = btn.getBoundingClientRect(); point = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
      lastPointer = null;
      theme.toggle(point);
    });
  }
  SKY.bindThemeSwitches = () => { document.querySelectorAll('[data-theme-switch]').forEach(bindSwitch); syncSwitches(); };
  SKY.bindThemeSwitches();

  /* ----------------------------- approved document downloads (transcript & résumé) */
  const isDetail = !!document.body.dataset.projectSlug;
  const prefix = isDetail ? '../../' : '';
  const resumeDoc = window.ASSETS_INDEX?.documents?.resume;
  const resumeHref = prefix + (resumeDoc?.path || 'assets/latest cv/Hii Zi Wei CV.pdf');
  const transcript = window.ASSETS_INDEX?.documents?.['academic-transcript'];
  const hasTranscript = !!(transcript?.approvedForPublic && transcript?.downloadable && transcript?.path);
  const transcriptHref = hasTranscript ? (prefix + transcript.path) : null;
  const dlIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>';

  // 1. Convert header Résumé CTA into a compact Documents menu when transcript is available
  const headerCta = document.querySelector('.header-cta');
  if (headerCta && hasTranscript) {
    const wrap = document.createElement('div');
    wrap.className = 'docs-menu';
    wrap.innerHTML = `
      <button type="button" class="docs-trigger" aria-expanded="false" aria-haspopup="true">Docs <span aria-hidden="true">▾</span></button>
      <div class="docs-dropdown" role="menu">
        <a href="${resumeHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-Resume.pdf" role="menuitem"><span>Download Résumé</span><span>PDF</span></a>
        <a href="${transcriptHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-Academic-Transcript.pdf" role="menuitem"><span>Academic Transcript</span><span>PDF</span></a>
      </div>`;
    headerCta.replaceWith(wrap);
    const trig = wrap.querySelector('.docs-trigger');
    const dd = wrap.querySelector('.docs-dropdown');
    trig.addEventListener('click', e => {
      e.stopPropagation();
      const open = !dd.classList.contains('is-open');
      dd.classList.toggle('is-open', open);
      trig.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', () => { dd.classList.remove('is-open'); trig.setAttribute('aria-expanded', 'false'); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') { dd.classList.remove('is-open'); trig.setAttribute('aria-expanded', 'false'); } });
  }

  // 2. Direct Academic Transcript card inside #about (below .facts CGPA)
  const aboutStory = document.querySelector('#about .about-story');
  const factsEl = aboutStory?.querySelector('.facts');
  if (factsEl && hasTranscript && !aboutStory.querySelector('.cgpa-transcript-bar')) {
    const bar = document.createElement('div');
    bar.className = 'cgpa-transcript-bar';
    bar.innerHTML = `
      <div class="cgpa-transcript-meta">
        <strong>CGPA 3.96 / 4.00 · First-Class Honours</strong>
        <span>B.CS (Hons) · Universiti Tunku Abdul Rahman</span>
      </div>
      <a class="transcript-dl-btn" href="${transcriptHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-Academic-Transcript.pdf">${dlIcon}<span>Download Academic Transcript</span></a>`;
    factsEl.after(bar);
  }

  // 2b. Interactive Mechanical Sports Scoreboard for #about .facts (3.96 CGPA, 15 Selected Projects, 2026 B.CS (Hons))
  function initMechanicalScoreboard() {
    if (!factsEl || factsEl.dataset.msbReady === '1') return;
    factsEl.dataset.msbReady = '1';
    factsEl.classList.add('mech-scoreboard-grid');

    const projCount = String((window.PROJECTS && window.PROJECTS.length) || 15);
    const items = [
      { id: 'cgpa', score: '3.96', masked: '?.??', label: 'CGPA', hasTranscript: hasTranscript },
      { id: 'projects', score: projCount, masked: '??', label: 'selected projects', hasTranscript: false },
      { id: 'grad', score: '2026', masked: '????', label: 'B.CS (Hons)', hasTranscript: false }
    ];

    const isRed = !!SKY.flags?.reduced;
    const FLIP_POOL = ['0', '2', '4', '6', '7', '8', '9'];

    function buildUnitHTML(initCh, targetCh) {
      const isDot = targetCh === '.';
      return `
        <span class="msb-unit${isDot ? ' is-punct' : ''}" data-char="${initCh}" data-target="${targetCh}">
          <span class="msb-half msb-upper" aria-hidden="true"><span class="msb-char">${initCh}</span></span>
          <span class="msb-half msb-lower" aria-hidden="true"><span class="msb-char">${initCh}</span></span>
          <span class="msb-flap-leaf" aria-hidden="true"><span class="msb-char">${initCh}</span></span>
          <span class="msb-hinge" aria-hidden="true"><i class="msb-pin msb-pin-l"></i><i class="msb-pin msb-pin-r"></i></span>
        </span>`;
    }

    factsEl.innerHTML = items.map(item => {
      const initStr = isRed ? item.score : item.masked;
      const unitsHTML = [...item.score].map((ch, idx) => buildUnitHTML(initStr[idx] || '?', ch)).join('');
      const transcriptActionHTML = (item.id === 'cgpa' && item.hasTranscript)
        ? `<a class="msb-transcript-action${isRed ? ' is-visible' : ''}" href="${transcriptHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-Academic-Transcript.pdf" aria-label="Download Academic Transcript PDF">${dlIcon}<span>Download Academic Transcript</span></a>`
        : '';
      return `
        <div class="mech-scoreboard-card${isRed ? ' is-revealed' : ''}" data-score-id="${item.id}" data-revealed="${isRed ? 'true' : 'false'}">
          <button type="button" class="mech-scoreboard-btn" aria-expanded="${isRed ? 'true' : 'false'}" aria-label="${item.label} scoreboard${isRed ? ': ' + item.score : ', concealed. Click to view score.'}">
            <span class="msb-bezel-top" aria-hidden="true">
              <i class="msb-rivet"></i>
              <span class="msb-prompt">${isRed ? 'VERIFIED' : 'Click to View'}</span>
              <i class="msb-rivet"></i>
            </span>
            <strong class="msb-digits" data-score="${item.score}">${unitsHTML}</strong>
            <span class="msb-label">${item.label}</span>
          </button>
          ${transcriptActionHTML}
        </div>`;
    }).join('');

    function flipUnitTo(unit, nextCh, stepDur = 135) {
      return new Promise(resolve => {
        const upperChar = unit.querySelector('.msb-upper .msb-char');
        const lowerChar = unit.querySelector('.msb-lower .msb-char');
        const leaf = unit.querySelector('.msb-flap-leaf');
        const leafChar = leaf?.querySelector('.msb-char');
        const prevCh = unit.dataset.char || '?';

        if (!upperChar || !lowerChar || !leaf || !leafChar) {
          unit.dataset.char = nextCh;
          return resolve();
        }

        // Upper half immediately reveals the incoming character behind the folding leaf
        leafChar.textContent = prevCh;
        upperChar.textContent = nextCh;
        unit.classList.remove('is-flipping');
        void unit.offsetWidth;
        unit.style.setProperty('--msb-step-dur', `${stepDur}ms`);
        unit.classList.add('is-flipping');

        setTimeout(() => {
          lowerChar.textContent = nextCh;
          leafChar.textContent = nextCh;
          unit.dataset.char = nextCh;
          unit.classList.remove('is-flipping');
          resolve();
        }, stepDur);
      });
    }

    function revealCard(card) {
      if (card.dataset.animating === '1') return;
      const id = card.dataset.scoreId;
      const item = items.find(it => it.id === id);
      if (!item) return;

      const btn = card.querySelector('.mech-scoreboard-btn');
      const prompt = card.querySelector('.msb-prompt');
      const units = [...card.querySelectorAll('.msb-unit')];

      btn?.classList.add('is-pressing');
      setTimeout(() => btn?.classList.remove('is-pressing'), 120);

      if (SKY.flags?.reduced) {
        units.forEach(u => {
          const t = u.dataset.target;
          u.dataset.char = t;
          u.querySelectorAll('.msb-char').forEach(c => { c.textContent = t; });
        });
        card.classList.add('is-revealed');
        card.dataset.revealed = 'true';
        if (prompt) prompt.textContent = 'VERIFIED';
        btn?.setAttribute('aria-expanded', 'true');
        btn?.setAttribute('aria-label', `${item.label}: ${item.score}`);
        const trAct = card.querySelector('.msb-transcript-action');
        if (trAct) trAct.classList.add('is-visible');
        return;
      }

      card.dataset.animating = '1';
      if (prompt) prompt.textContent = 'FLIPPING…';

      // Stagger each digit over ~680ms total duration (within 500-900ms requirement)
      const promises = units.map((unit, idx) => new Promise(res => {
        const targetCh = unit.dataset.target;
        if (targetCh === '.') {
          unit.dataset.char = '.';
          unit.querySelectorAll('.msb-char').forEach(c => { c.textContent = '.'; });
          return res();
        }
        setTimeout(async () => {
          const mid1 = FLIP_POOL[(idx * 2 + 1) % FLIP_POOL.length];
          const mid2 = FLIP_POOL[(idx * 3 + 4) % FLIP_POOL.length];
          await flipUnitTo(unit, mid1, 130);
          await flipUnitTo(unit, mid2, 130);
          await flipUnitTo(unit, targetCh, 150);
          res();
        }, idx * 55);
      }));

      Promise.all(promises).then(() => {
        card.dataset.animating = '0';
        card.classList.add('is-revealed');
        card.dataset.revealed = 'true';
        if (prompt) prompt.textContent = 'VERIFIED';
        btn?.setAttribute('aria-expanded', 'true');
        btn?.setAttribute('aria-label', `${item.label}: ${item.score}`);

        if (id === 'cgpa') {
          const trAct = card.querySelector('.msb-transcript-action');
          if (trAct) trAct.classList.add('is-visible');
          const cgpaBar = aboutStory?.querySelector('.cgpa-transcript-bar');
          if (cgpaBar) {
            cgpaBar.classList.add('is-highlighted');
            setTimeout(() => cgpaBar.classList.remove('is-highlighted'), 1800);
          }
        }
      });
    }

    factsEl.querySelectorAll('.mech-scoreboard-card').forEach(card => {
      const btn = card.querySelector('.mech-scoreboard-btn');
      btn?.addEventListener('click', () => revealCard(card));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMechanicalScoreboard);
  } else {
    initMechanicalScoreboard();
  }

  // 3. Independent Résumé + Transcript controls in Achievements Academic Recognition card
  const acadCard = document.querySelector('.academic-recognition');
  if (acadCard && hasTranscript && !acadCard.querySelector('.academic-doc-actions')) {
    const act = document.createElement('div');
    act.className = 'academic-doc-actions';
    act.innerHTML = `
      <a class="button primary" href="${transcriptHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-Academic-Transcript.pdf">Download Academic Transcript</a>
      <a class="button ghost" href="${resumeHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-Resume.pdf">Download Résumé</a>`;
    acadCard.append(act);
  }

  // 4. Contact actions
  if (hasTranscript) {
    const contactActions = document.querySelector('#contact .actions');
    if (contactActions && !contactActions.querySelector('[data-doc="transcript"]')) {
      const a = document.createElement('a');
      a.className = 'button ghost';
      a.dataset.doc = 'transcript';
      a.href = transcriptHref;
      a.target = '_blank';
      a.rel = 'noopener';
      a.download = 'Hii-Zi-Wei-Academic-Transcript.pdf';
      a.textContent = transcript.label || 'Download Academic Transcript';
      contactActions.appendChild(a);
    }
  }

  // 5. Paw-shaped Back to Top button in footer
  const footer = document.querySelector('footer');
  if (footer && !footer.querySelector('.paw-top-btn')) {
    const topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'paw-top-btn';
    topBtn.setAttribute('aria-label', 'Back to top of portfolio');
    topBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="8" r="2.1"/><circle cx="12" cy="6.2" r="2.2"/><circle cx="17" cy="8" r="2.1"/><path d="M12 11.2c-3.2 0-5.4 2.4-5.4 5.1 0 1.8 1.3 2.9 3 2.9 1 0 1.7-.4 2.4-.4s1.4.4 2.4.4c1.7 0 3-1.1 3-2.9 0-2.7-2.2-5.1-5.4-5.1z"/></svg><span>Back to Top</span>`;
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: SKY.flags?.reduced ? 'auto' : 'smooth' });
    });
    footer.append(topBtn);
  }

  // 6. Subtle magnetic hover on desktop primary CTAs (disabled on touch / reduced motion)
  if (!matchMedia('(pointer: coarse)').matches && !SKY.flags?.reduced && P.mascot?.magneticButtons !== false) {
    document.querySelectorAll('.hero-copy-cinema .button.primary, #contact .button.primary').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  // keep tabs in sync
  window.addEventListener('storage', e => { if (e.key === STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark') && e.newValue !== getTheme()) { root.dataset.theme = e.newValue; syncSwitches(); } });

  /* ------------------------------------------ lazy-load the ink transition */
  const scriptBase = (document.currentScript?.src || '').replace(/[^/]*$/, '');
  SKY.loadScript = src => new Promise((res, rej) => {
    if (document.querySelector(`script[data-src="${src}"]`)) return res();
    const s = document.createElement('script');
    s.src = scriptBase + src; s.async = true; s.dataset.src = src;
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
  const idle = cb => (window.requestIdleCallback ? requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 800));
  SKY.whenReady().then(() => idle(() => SKY.loadScript('ink-transition.js').catch(() => {})));
})();
