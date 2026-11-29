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
  const resumeHref = prefix + (resumeDoc?.path || 'assets/Hii Zi Wei CV.pdf');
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
