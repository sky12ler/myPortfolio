/*
 * SKYLER — Phase 6: Cinematic Transitions, Shared-Element Navigation & Motion Polish
 * ----------------------------------------------------------------------------------
 * Extends existing controllers cleanly (zero competing animation engines):
 *   - cinematicThemeRefinement : Bounded failsafe cleanup on rapid theme switches
 *   - sharedElementTransitions : Matching view-transition-name on project covers + launch feedback
 *   - catLoadingState          : Genuine-only image skeleton shimmer (zero artificial delay)
 *   - customDesktopCursor      : Subtle fine-pointer desktop cursor ring (disabled on touch/inputs/reduced-motion)
 *   - scrollAtmosphere         : Off-screen section ambient animation pausing
 *   - sceneAccents             : Category accent class syncing (AI / Cloud / Data / Software)
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const isEnabled = (f) => (typeof SKY.flags?.isEnabled === 'function' ? SKY.flags.isEnabled(f) : true);
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDetail = !!document.body?.dataset?.projectSlug;

  /* =========================================================================
     1. CINEMATIC THEME TRANSITION SAFETY GUARD (Bounded Cleanup on Rapid Toggle)
     ========================================================================= */
  function initThemeSafetyGuard() {
    if (!isEnabled('cinematicThemeRefinement')) return;
    let safetyTimer = 0;

    document.querySelectorAll('[data-theme-switch]').forEach(btn => {
      btn.addEventListener('click', () => {
        clearTimeout(safetyTimer);
        // Bounded failsafe: ensure no transition overlay or WebGL2 smoke canvas can ever remain stuck after 3.0s
        safetyTimer = setTimeout(() => {
          document.querySelectorAll('.ink-canvas, .ink-transition, .theme-cloud-veil, .cloud-portal-veil').forEach(el => {
            el.classList.remove('is-active');
            if (el.style.pointerEvents === 'auto') el.style.pointerEvents = 'none';
          });
          document.documentElement.classList.remove('is-theme-switching', 'ink-active', 'theme-instant');
        }, 3000);
      });
    });
  }

  /* =========================================================================
     2. SHARED-ELEMENT PROJECT COVER TRANSITIONS
     ========================================================================= */
  function initSharedProjectTransitions() {
    if (!isEnabled('sharedElementTransitions')) return;
    if (isDetail) {
      const slug = document.body?.dataset?.projectSlug;
      if (!slug) return;
      const applyDetailVT = () => {
        const img = document.querySelector('.detail-cover img, .detail-hero img');
        if (img) img.style.viewTransitionName = `project-${slug}`;
      };
      applyDetailVT();
      // Detail DOM is rendered by project-detail.js; observe once if not yet present
      if (!document.querySelector('.detail-cover img')) {
        setTimeout(applyDetailVT, 120);
      }
      return;
    }
    const projects = window.PROJECTS || [];
    const cards = [...document.querySelectorAll('#work .project-card')];
    cards.forEach((card, i) => {
      const p = projects[i];
      const img = card.querySelector('.project-cover img');
      if (p && img) {
        img.style.viewTransitionName = `project-${p.slug}`;
      }
      card.addEventListener('click', () => {
        if (!reducedMotion()) card.classList.add('is-portal-launching');
      });
    });
  }

  /* =========================================================================
     3. GENUINE-ONLY IMAGE LOADING SKELETONS (Zero Artificial Delay)
     ========================================================================= */
  function initCatLoadingStates() {
    if (!isEnabled('catLoadingState')) return;
    document.querySelectorAll('.project-cover img, .detail-cover img, .dgs-frame img').forEach(img => {
      if (img.complete && img.naturalWidth > 0) return;
      img.classList.add('p6-img-loading');
      const done = () => img.classList.remove('p6-img-loading');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  /* =========================================================================
     4. SUBTLE DESKTOP CUSTOM CURSOR (Fine-Pointer Desktop Only)
     ========================================================================= */
  function initCustomDesktopCursor() {
    if (!isEnabled('customDesktopCursor') || reducedMotion()) return;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (document.querySelector('.p6-cursor-ring')) return;

    const ring = document.createElement('div');
    ring.className = 'p6-cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = `<span class="p6-cursor-lbl"></span>`;
    document.body.appendChild(ring);
    const lbl = ring.querySelector('.p6-cursor-lbl');

    let rx = -100, ry = -100, tx = -100, ty = -100, raf = 0, visible = false;

    function tick() {
      raf = 0;
      rx += (tx - rx) * 0.24;
      ry += (ty - ry) * 0.24;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      if (Math.hypot(tx - rx, ty - ry) > 0.6 && visible && !document.hidden) {
        raf = requestAnimationFrame(tick);
      }
    }

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || document.documentElement.classList.contains('is-lightweight-mode')) {
        ring.classList.remove('is-visible');
        visible = false;
        return;
      }
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        rx = tx; ry = ty;
        visible = true;
        ring.classList.add('is-visible');
      }
      const t = e.target;
      const isInput = t?.matches?.('input, textarea, select, [contenteditable="true"]');
      ring.classList.toggle('is-hidden-input', Boolean(isInput));

      let mode = 'normal';
      let text = '';
      if (t?.closest?.('.real-me-badge, .lanyard-stage')) { mode = 'drag'; text = 'Drag'; }
      else if (t?.closest?.('.project-card, .ab-row, .rx-card')) { mode = 'project'; text = 'Open'; }
      else if (t?.closest?.('[data-zoom-src], .lg-photo-stage, .arch-svg-node')) { mode = 'inspect'; text = 'Inspect'; }
      else if (t?.closest?.('a, button, [role="button"]')) { mode = 'link'; }

      ring.dataset.mode = mode;
      if (lbl) lbl.textContent = text;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      visible = false;
      ring.classList.remove('is-visible');
    });
  }

  /* =========================================================================
     5. OFF-SCREEN SECTION AMBIENT PAUSING & SCENE ACCENTS
     ========================================================================= */
  function initScrollAtmosphereAndAccents() {
    if (isEnabled('sceneAccents')) {
      document.documentElement.classList.add('has-scene-accents');
    }
    if (!isEnabled('scrollAtmosphere') || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        entry.target.classList.toggle('is-scene-offscreen', !entry.isIntersecting);
      });
    }, { threshold: 0.01 });
    document.querySelectorAll('section.section, section.hero, section.contact').forEach(sec => io.observe(sec));
  }

  function boot() {
    initThemeSafetyGuard();
    initSharedProjectTransitions();
    initCatLoadingStates();
    initCustomDesktopCursor();
    initScrollAtmosphereAndAccents();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
