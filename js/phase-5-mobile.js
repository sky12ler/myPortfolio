/*
 * SKYLER — Phase 5: Premium Mobile Interaction, Navigation & Responsive Experience
 * --------------------------------------------------------------------------------
 * Feature-flagged independently via window.SKY.flags:
 *   - mobileHireMe         : Compact floating Hire Me action -> Quick-Contact bottom sheet
 *   - sharedMobileSheets   : Scroll-safe swipe-down dismissal & coordinated overlay stacking
 *   - mobileSnapCarousels  : Touch-friendly snap carousel with dots & arrows for Hero capabilities
 *   - stickyProjectFilters : Sticky horizontally scrollable filter chip bar inside #work on mobile
 *   - adaptiveMiniHeader   : Subtle compact mobile header on downward scroll (zero layout jump)
 *   - lightweightVisuals   : Optional Lightweight Mode reducing blur/ambient load
 *   - mobileHaptics        : Optional conservative 10ms vibration on deliberate UI taps
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const isEnabled = (f) => (typeof SKY.flags?.isEnabled === 'function' ? SKY.flags.isEnabled(f) : true);
  const isDetail = !!document.body?.dataset?.projectSlug;
  const rootBase = isDetail ? '../../' : '';

  /* =========================================================================
     1. SHARED SCROLL-SAFE BOTTOM-SHEET SWIPE-DOWN HELPER
     ========================================================================= */
  function attachSwipeDismiss(sheetEl, handleEl, onClose) {
    if (!sheetEl || !isEnabled('sharedMobileSheets')) return;
    let startY = 0;
    let tracking = false;

    sheetEl.addEventListener('touchstart', (e) => {
      const target = e.target;
      const fromHandle = handleEl && handleEl.contains(target);
      const scrollBody = sheetEl.querySelector('.p5-sheet-body, .cmdp-results, .ask-log');
      const atTop = !scrollBody || scrollBody.scrollTop <= 2;
      if (fromHandle || atTop) {
        startY = e.touches[0]?.clientY || 0;
        tracking = true;
      }
    }, { passive: true });

    sheetEl.addEventListener('touchend', (e) => {
      if (!tracking) return;
      tracking = false;
      const dy = (e.changedTouches[0]?.clientY || 0) - startY;
      if (dy > 72) onClose?.();
    }, { passive: true });
  }

  SKY.mobileSheet = { attachSwipeDismiss };

  /* =========================================================================
     2. OPTIONAL CONSERVATIVE HAPTICS (Deliberate taps only — never on scroll)
     ========================================================================= */
  const HAPTIC_KEY = 'skyler-haptics';
  let hapticsOn = true;
  try {
    if (localStorage.getItem(HAPTIC_KEY) === '0') hapticsOn = false;
  } catch (e) {}

  function triggerHaptic(ms = 10) {
    if (!isEnabled('mobileHaptics') || !hapticsOn) return;
    try {
      if (typeof navigator.vibrate === 'function') navigator.vibrate(ms);
    } catch (e) {}
  }

  function initHaptics() {
    if (!isEnabled('mobileHaptics')) return;
    document.addEventListener('click', (e) => {
      if (e.target.closest('#stack .tech-controls button, #work .filters button, .p2-paw-token, .cp-stamp, .score-flap-btn')) {
        triggerHaptic(10);
      }
    }, { passive: true });
  }

  /* =========================================================================
     3. ADAPTIVE LIGHTWEIGHT VISUALS MODE
     ========================================================================= */
  const LW_KEY = 'skyler-lightweight';
  let lightweightOn = false;
  try {
    const saved = localStorage.getItem(LW_KEY);
    if (saved === '1') lightweightOn = true;
    else if (saved === null && typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) {
      lightweightOn = true;
    }
  } catch (e) {}

  function setLightweight(on) {
    lightweightOn = Boolean(on);
    document.documentElement.classList.toggle('is-lightweight-mode', lightweightOn);
    try { localStorage.setItem(LW_KEY, lightweightOn ? '1' : '0'); } catch (e) {}
    document.querySelectorAll('[data-lw-toggle]').forEach(b => {
      b.setAttribute('aria-pressed', String(lightweightOn));
      b.textContent = lightweightOn ? '⚡ Lightweight Mode: On' : '⚡ Lightweight Mode: Off';
    });
  }

  function initLightweightMode() {
    if (!isEnabled('lightweightVisuals')) return;
    setLightweight(lightweightOn);

    const morePanel = document.getElementById('mobile-more-panel');
    if (morePanel && !morePanel.querySelector('[data-lw-toggle]')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mobile-more-tour-btn';
      btn.setAttribute('data-lw-toggle', '1');
      btn.setAttribute('aria-pressed', String(lightweightOn));
      btn.textContent = lightweightOn ? '⚡ Lightweight Mode: On' : '⚡ Lightweight Mode: Off';
      btn.addEventListener('click', () => setLightweight(!lightweightOn));
      morePanel.appendChild(btn);
    }

    // Also add Ask Skyler shortcut inside More drawer
    if (morePanel && !morePanel.querySelector('[data-more-ask]') && (!SKY.flags || SKY.flags.isEnabled('askSkyler'))) {
      const aBtn = document.createElement('button');
      aBtn.type = 'button';
      aBtn.className = 'mobile-more-tour-btn';
      aBtn.setAttribute('data-more-ask', '1');
      aBtn.innerHTML = `<span>💬 Ask Oreny / Bluey</span><span aria-hidden="true">↗</span>`;
      aBtn.addEventListener('click', () => {
        document.querySelector('.mobile-more-backdrop')?.click();
        SKY.askSkyler?.open?.(aBtn);
      });
      morePanel.appendChild(aBtn);
    }

    SKY.lightweight = { set: setLightweight, isEnabled: () => lightweightOn };
  }

  /* =========================================================================
     4. FLOATING MOBILE HIRE ME ACTION -> QUICK-CONTACT BOTTOM SHEET
     ========================================================================= */
  function initMobileHireMe() {
    if (!isEnabled('mobileHireMe') || document.querySelector('.p5-hire-fab')) return;

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'p5-hire-fab';
    fab.setAttribute('aria-label', 'Open quick contact and Hire Me options');
    fab.innerHTML = `<span aria-hidden="true">✉</span><b>Hire Me</b>`;
    document.body.appendChild(fab);

    const root = document.createElement('div');
    root.className = 'p5-sheet-root';
    root.id = 'p5-hire-sheet';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Quick Contact and Hire Me');
    root.hidden = true;

    const data = SKY.getPortfolioDataSync?.() || {};
    const email = data.links?.email || 'cziwei0112@gmail.com';
    const linkedin = data.links?.linkedin || 'https://www.linkedin.com/in/zi-wei-hii-b651532b0/';
    const github = data.links?.github || 'https://github.com/sky12ler';
    const resumeHref = `${rootBase}${data.documents?.resume?.path || 'assets/latest cv/Hii Zi Wei CV.pdf'}`;
    const transcriptHref = `${rootBase}${data.documents?.transcript?.path || 'assets/documents/academic-transcript/academicTranscript end.pdf'}`;
    const avail = data.profile?.availability?.label || 'Open to work · From Jan 2027 · Singapore / Malaysia';

    root.innerHTML = `
      <div class="p5-sheet-backdrop" data-p5-close></div>
      <div class="p5-sheet-card" role="document">
        <div class="p5-sheet-handle" aria-hidden="true"><span></span></div>
        <header class="p5-sheet-head">
          <div>
            <span class="p5-sheet-kicker">QUICK CONTACT · HIRE ME</span>
            <h3>Connect with Skyler Hii Zi Wei</h3>
          </div>
          <button type="button" class="p5-sheet-close" data-p5-close aria-label="Close Hire Me sheet">×</button>
        </header>
        <div class="p5-sheet-body">
          <p class="p5-sheet-avail"><i aria-hidden="true"></i> ${avail}</p>
          <div class="p5-sheet-links">
            <a class="p5-link-btn is-primary" href="mailto:${email}">✉ Email Me (${email})</a>
            <a class="p5-link-btn" href="${resumeHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-CV.pdf">📄 Download Résumé (PDF) ↗</a>
            <a class="p5-link-btn" href="${transcriptHref}" target="_blank" rel="noopener">🎓 Official Academic Transcript ↗</a>
            <a class="p5-link-btn" href="${linkedin}" target="_blank" rel="noopener">💼 LinkedIn Profile ↗</a>
            <a class="p5-link-btn" href="${github}" target="_blank" rel="noopener">💻 GitHub Repositories ↗</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    let lastTrigger = null;
    function openSheet(tr) {
      lastTrigger = tr || fab;
      root.hidden = false;
      document.body.classList.add('p5-sheet-open');
      SKY.mascot?.setHammockOverlayHidden?.(true);
      root.querySelector('.p5-sheet-close')?.focus({ preventScroll: true });
    }
    function closeSheet() {
      if (root.hidden) return;
      root.hidden = true;
      document.body.classList.remove('p5-sheet-open');
      SKY.mascot?.setHammockOverlayHidden?.(false);
      lastTrigger?.focus?.({ preventScroll: true });
    }

    fab.addEventListener('click', () => openSheet(fab));
    root.querySelectorAll('[data-p5-close]').forEach(el => el.addEventListener('click', closeSheet));
    attachSwipeDismiss(root.querySelector('.p5-sheet-card'), root.querySelector('.p5-sheet-handle'), closeSheet);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !root.hidden) { e.preventDefault(); closeSheet(); }
    });

    SKY.hireSheet = { open: openSheet, close: closeSheet };
  }

  /* =========================================================================
     5. MOBILE SNAP CAROUSEL FOR HERO CAPABILITY TILES
     ========================================================================= */
  function initHeroCapabilityCarousel() {
    if (isDetail || !isEnabled('mobileSnapCarousels')) return;
    const strip = document.querySelector('#top .hero-disciplines');
    if (!strip || strip.dataset.p5Snap === '1') return;
    const cards = [...strip.querySelectorAll(':scope > article')];
    if (cards.length < 2) return;
    strip.dataset.p5Snap = '1';
    strip.classList.add('p5-snap-track');

    const nav = document.createElement('div');
    nav.className = 'p5-snap-nav';
    nav.setAttribute('aria-label', 'Capability tiles carousel controls');
    nav.innerHTML = `
      <button type="button" class="p5-snap-btn" data-snap-dir="-1" aria-label="Previous capability">‹</button>
      <div class="p5-snap-dots" role="tablist">
        ${cards.map((_, i) => `<button type="button" class="p5-snap-dot${i === 0 ? ' is-active' : ''}" data-snap-go="${i}" role="tab" aria-selected="${i === 0}" aria-label="Capability ${i + 1} of ${cards.length}"></button>`).join('')}
      </div>
      <button type="button" class="p5-snap-btn" data-snap-dir="1" aria-label="Next capability">›</button>
    `;
    strip.after(nav);

    let active = 0;
    const dots = [...nav.querySelectorAll('.p5-snap-dot')];

    function syncDots(idx) {
      active = Math.max(0, Math.min(cards.length - 1, idx));
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === active);
        d.setAttribute('aria-selected', String(i === active));
      });
    }

    function scrollToCard(idx) {
      const next = ((idx % cards.length) + cards.length) % cards.length;
      syncDots(next);
      cards[next]?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
    }

    nav.querySelectorAll('[data-snap-dir]').forEach(b => b.addEventListener('click', () => scrollToCard(active + Number(b.dataset.snapDir))));
    dots.forEach(d => d.addEventListener('click', () => scrollToCard(Number(d.dataset.snapGo))));

    let scrollT = 0;
    strip.addEventListener('scroll', () => {
      clearTimeout(scrollT);
      scrollT = setTimeout(() => {
        const w = Math.max(1, cards[0].offsetWidth);
        syncDots(Math.round(strip.scrollLeft / w));
      }, 80);
    }, { passive: true });
  }

  /* =========================================================================
     6. STICKY PROJECT FILTER CHIPS & ADAPTIVE MINI HEADER
     ========================================================================= */
  function initStickyFiltersAndMiniHeader() {
    if (!isDetail && isEnabled('stickyProjectFilters')) {
      const filters = document.querySelector('#work .filters');
      if (filters) filters.classList.add('p5-sticky-filters');
    }

    if (isEnabled('adaptiveMiniHeader')) {
      const header = document.querySelector('.site-header, .detail-nav');
      if (!header) return;
      let lastY = window.scrollY;
      window.addEventListener('scroll', () => {
        if (window.innerWidth > 950) {
          header.classList.remove('is-mini-header');
          return;
        }
        const y = window.scrollY;
        const goingDown = y > lastY + 8 && y > 120;
        const goingUp = y < lastY - 8 || y <= 80;
        if (goingDown) header.classList.add('is-mini-header');
        else if (goingUp) header.classList.remove('is-mini-header');
        lastY = y;
      }, { passive: true });
    }
  }

  function boot() {
    initHaptics();
    initLightweightMode();
    initMobileHireMe();
    initHeroCapabilityCarousel();
    initStickyFiltersAndMiniHeader();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
