/* Leadership section: 3D Hanging Flip Cards + Authoritative Memory-Gallery Overlay Controller.
 * Preserves the original 4 Hanging Flip Cards and verified window.LEADERSHIP_DATA.
 * State lifecycle: closed -> category -> event -> lightbox (each layer independently reversible). */
(() => {
  const section = document.getElementById('leadership');
  const grid = section && section.querySelector('.leadership-grid');
  const data = window.LEADERSHIP_DATA;
  if (!grid || !Array.isArray(data)) return;

  const cards = Array.from(grid.querySelectorAll('.leadership-card'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const CHEV = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d === 'prev' ? 'M15 5 8 12l7 7' : 'm9 5 7 7-7 7'}"/></svg>`;

  /* ---------- 1. Upgrade original 4 cards into 3D Hanging Flip Cards ---------- */
  cards.forEach((card, i) => {
    const info = data[i];
    if (!info) return;
    const front = document.createElement('div');
    front.className = 'lead-face lead-front';
    while (card.firstChild) front.appendChild(card.firstChild);

    const back = document.createElement('div');
    back.className = 'lead-face lead-back' + (info.back.src ? '' : ' is-fallback');
    back.setAttribute('aria-hidden', 'true');
    back.innerHTML = `
      ${info.back.src
        ? `<img src="${esc(info.back.src)}" alt="" loading="lazy" decoding="async">`
        : `<span class="lead-back-type">${esc(info.role.split(' ')[0])}</span>`}
      <div class="lead-back-copy">
        <p class="lead-back-meta">${pad(i + 1)} / ${esc(info.period)}</p>
        <h4>${esc(info.back.label)}</h4>
        <p class="lead-back-org">${esc(info.org)}</p>
        <span class="lead-explore">Explore Highlights · ${info.events.length} Events ${ARROW}</span>
      </div>`;

    const preview = document.createElement('span');
    preview.className = 'lead-preview';
    preview.innerHTML = `${info.back.src ? `<img src="${esc(info.back.src)}" alt="" loading="lazy" decoding="async">` : '<i></i>'}<span>Explore Highlights · ${info.events.length} events</span>${ARROW}`;
    front.appendChild(preview);

    const inner = document.createElement('div');
    inner.className = 'lead-inner';
    inner.append(front, back);
    card.appendChild(inner);
    card.classList.add('is-flip');
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-expanded', 'false');
    card.setAttribute('aria-controls', 'leadership-gallery');
    card.setAttribute('aria-label', `${info.role}, ${info.org}. Open leadership highlights`);
    card.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openCategory(i, card);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCategory(i, card);
      }
    });
  });

  /* ---------- 2. Authoritative Single-Portal Overlay State Controller ---------- */
  // States: view = 'closed' | 'category' | 'event' | 'lightbox'
  const ctrl = {
    view: 'closed',
    catIdx: -1,
    eventIdx: 0,
    triggerCard: null,
    savedScrollY: 0,
    projectorTimer: 0,
    root: null,
    backdrop: null,
    shell: null,
    lightbox: null
  };

  function ensurePortal() {
    if (ctrl.root && document.body.contains(ctrl.root)) return;
    // Remove any stale duplicate portal if present
    document.querySelectorAll('.lg-overlay-root').forEach(n => n.remove());

    const root = document.createElement('div');
    root.className = 'lg-overlay-root';
    root.id = 'leadership-gallery';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Leadership highlights');
    root.hidden = true;

    root.innerHTML = `
      <div class="lg-backdrop" data-lg-backdrop></div>
      <div class="lg-modal-shell" data-lg-shell tabindex="-1">
        <div class="lg-projector-beam" aria-hidden="true"></div>
        <div class="lg-topbar">
          <div class="lg-nav-group">
            <button type="button" class="lg-nav-btn lg-back-events" data-lg-action="back-events" hidden>← Back to Events</button>
            <button type="button" class="lg-nav-btn lg-back-cards" data-lg-action="close-all">← Back to Leadership</button>
          </div>
          <button type="button" class="lg-close-btn" data-lg-action="close-all" aria-label="Close Leadership view">
            <span>Close</span><b aria-hidden="true">×</b>
          </button>
        </div>
        <div class="lg-body" data-lg-body></div>
      </div>
      <div class="lg-lightbox" data-lg-lightbox hidden role="dialog" aria-modal="true" aria-label="Enlarged event photograph">
        <div class="lg-lb-backdrop" data-lg-action="close-lightbox"></div>
        <figure class="lg-lb-frame">
          <button type="button" class="lg-lb-close" data-lg-action="close-lightbox" aria-label="Close enlarged photograph">Close ×</button>
          <img class="lg-lb-img" src="" alt="">
          <figcaption class="lg-lb-cap"></figcaption>
        </figure>
      </div>
    `;

    document.body.appendChild(root);
    ctrl.root = root;
    ctrl.backdrop = root.querySelector('[data-lg-backdrop]');
    ctrl.shell = root.querySelector('[data-lg-shell]');
    ctrl.lightbox = root.querySelector('[data-lg-lightbox]');

    // Click outside active modal shell -> dismiss active layer
    ctrl.backdrop.addEventListener('click', (e) => {
      if (e.target === ctrl.backdrop) {
        if (ctrl.view === 'event') backToCategory();
        else closeAll();
      }
    });

    // Delegated button actions inside portal (never blocked by animations)
    root.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-lg-action]');
      if (!actionEl) return;
      e.stopPropagation();
      const act = actionEl.dataset.lgAction;
      if (act === 'close-all') closeAll();
      else if (act === 'back-events') backToCategory();
      else if (act === 'close-lightbox') closeLightbox();
      else if (act === 'open-event') openEvent(Number(actionEl.dataset.evIdx));
      else if (act === 'step-event') stepEvent(Number(actionEl.dataset.dir));
      else if (act === 'open-lightbox') openLightbox();
      else if (act === 'switch-cat') openCategory(Number(actionEl.dataset.catIdx), cards[Number(actionEl.dataset.catIdx)]);
    });

    // Touch swipe on Film Reel / Event stage without accidentally dismissing modal
    let sx = 0, sy = 0;
    ctrl.shell.addEventListener('touchstart', (e) => {
      if (ctrl.view !== 'event') return;
      sx = e.touches[0]?.clientX || 0;
      sy = e.touches[0]?.clientY || 0;
    }, { passive: true });
    ctrl.shell.addEventListener('touchend', (e) => {
      if (ctrl.view !== 'event' || !sx) return;
      if (e.target.closest('.lg-filmreel-strip')) return; // let native filmstrip horizontal scroll work
      const dx = (e.changedTouches[0]?.clientX || 0) - sx;
      const dy = (e.changedTouches[0]?.clientY || 0) - sy;
      sx = 0;
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        stepEvent(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  function lockBodyScroll(lock) {
    if (lock) {
      document.documentElement.classList.add('lg-scroll-locked');
      document.body.classList.add('lg-scroll-locked');
      window.SKY?.mascot?.setHammockOverlayHidden?.(true);
    } else {
      document.documentElement.classList.remove('lg-scroll-locked');
      document.body.classList.remove('lg-scroll-locked');
      window.SKY?.mascot?.setHammockOverlayHidden?.(false);
    }
  }

  function triggerProjectorReveal() {
    clearTimeout(ctrl.projectorTimer);
    if (!ctrl.shell) return;
    ctrl.shell.classList.remove('is-projector-active');
    if (reduceMotion.matches) return;
    void ctrl.shell.offsetWidth;
    ctrl.shell.classList.add('is-projector-active');
    ctrl.projectorTimer = setTimeout(() => {
      ctrl.shell?.classList.remove('is-projector-active');
    }, 480);
  }

  function syncTopbar() {
    if (!ctrl.root) return;
    const backEv = ctrl.root.querySelector('.lg-back-events');
    const backCards = ctrl.root.querySelector('.lg-back-cards');
    if (backEv) backEv.hidden = ctrl.view !== 'event';
    if (backCards) backCards.textContent = ctrl.view === 'event' ? 'All Leadership Cards' : '← Back to Leadership';
  }

  /* ---------- 3. Render Category Event Collection ---------- */
  function renderCategory() {
    const info = data[ctrl.catIdx];
    const body = ctrl.root.querySelector('[data-lg-body]');
    if (!info || !body) return;

    const catTabs = data.map((d, idx) => `
      <button type="button" class="lg-cat-pill${idx === ctrl.catIdx ? ' is-active' : ''}" data-lg-action="switch-cat" data-cat-idx="${idx}">
        <span>${pad(idx + 1)}</span> ${esc(d.role)}
      </button>
    `).join('');

    const cardsHTML = info.events.map((ev, idx) => `
      <button type="button" class="lg-ev-card" data-lg-action="open-event" data-ev-idx="${idx}">
        <div class="lg-ev-thumb${ev.photo ? '' : ' is-fallback'}">
          ${ev.photo
            ? `<img src="${esc(ev.photo)}" alt="${esc(ev.alt || ev.title)}" loading="lazy" decoding="async" onerror="this.closest('.lg-ev-thumb').classList.add('is-fallback');this.remove();">`
            : `<span class="lg-ev-num">${pad(idx + 1)}</span>`}
          <span class="lg-ev-badge">${pad(idx + 1)} / ${pad(info.events.length)}</span>
        </div>
        <div class="lg-ev-copy">
          <span class="lg-ev-date">${esc(ev.date)}</span>
          <h4>${esc(ev.title)}</h4>
          <p>${esc(ev.contribution)}</p>
          <span class="lg-ev-cta">Open Event &amp; Film Reel ${ARROW}</span>
        </div>
      </button>
    `).join('');

    body.innerHTML = `
      <div class="lg-category-view">
        <header class="lg-cat-header">
          <p class="lg-kicker">MEMORY GALLERY · LEADERSHIP CATEGORY ${pad(ctrl.catIdx + 1)}</p>
          <h3>${esc(info.role)}</h3>
          <p class="lg-meta">${esc(info.org)} <b>·</b> ${esc(info.period)}</p>
          <div class="lg-cat-switcher" role="navigation" aria-label="Switch leadership category">${catTabs}</div>
        </header>
        <div class="lg-ev-grid">${cardsHTML}</div>
      </div>
    `;
    syncTopbar();
    ctrl.shell.scrollTop = 0;
  }

  /* ---------- 4. Render Individual Event + Film Reel Gallery ---------- */
  function renderEvent() {
    const info = data[ctrl.catIdx];
    const ev = info?.events?.[ctrl.eventIdx];
    const body = ctrl.root.querySelector('[data-lg-body]');
    if (!info || !ev || !body) return;

    const total = info.events.length;
    const mediaHTML = ev.photo
      ? `<button type="button" class="lg-photo-stage${ev.contain ? ' is-contain' : ''}" data-lg-action="open-lightbox" aria-label="Enlarge photograph of ${esc(ev.title)}">
           <img src="${esc(ev.photo)}" alt="${esc(ev.alt || ev.title)}" decoding="async" onerror="this.closest('.lg-photo-stage').classList.add('is-img-failed');this.remove();">
           <span class="lg-photo-zoom-pill">🔍 Tap to Enlarge</span>
           ${ev.photoNote ? `<span class="lg-photo-cap">${esc(ev.photoNote)}</span>` : ''}
         </button>`
      : `<div class="lg-photo-stage is-fallback" role="img" aria-label="${esc(ev.title)}">
           <span class="lg-fb-num">${pad(ctrl.eventIdx + 1)}</span>
           <strong class="lg-fb-title">${esc(ev.title)}</strong>
           <span class="lg-fb-date">${esc(ev.date)}</span>
           <span class="lg-photo-cap">Verified leadership record · No public event photograph</span>
         </div>`;

    const reelFrames = info.events.map((item, idx) => `
      <button type="button" class="lg-reel-frame${idx === ctrl.eventIdx ? ' is-active' : ''}" data-lg-action="open-event" data-ev-idx="${idx}" aria-current="${idx === ctrl.eventIdx ? 'true' : 'false'}">
        <span class="lg-reel-thumb${item.photo ? '' : ' is-fallback'}">
          ${item.photo
            ? `<img src="${esc(item.photo)}" alt="" loading="lazy" decoding="async" onerror="this.remove();">`
            : `<b>${pad(idx + 1)}</b>`}
        </span>
        <span class="lg-reel-title">${esc(item.title)}</span>
      </button>
    `).join('');

    body.innerHTML = `
      <div class="lg-event-layout">
        <div class="lg-visual-col">
          ${mediaHTML}
          <div class="lg-filmreel-box" aria-label="Event Film Reel Gallery">
            <div class="lg-reel-head">
              <span class="lg-reel-kicker">🎞 FILM REEL GALLERY · ${pad(ctrl.eventIdx + 1)} / ${pad(total)}</span>
              <div class="lg-reel-arrows">
                <button type="button" class="lg-arrow-btn" data-lg-action="step-event" data-dir="-1" aria-label="Previous event">${CHEV('prev')}</button>
                <button type="button" class="lg-arrow-btn" data-lg-action="step-event" data-dir="1" aria-label="Next event">${CHEV('next')}</button>
              </div>
            </div>
            <div class="lg-filmreel-strip" role="list">${reelFrames}</div>
          </div>
        </div>

        <article class="lg-info-col">
          <p class="lg-kicker">${esc(info.role)} · ${esc(ev.date)}</p>
          <h3 class="lg-ev-title">${esc(ev.title)}</h3>
          <p class="lg-ev-org">${esc(ev.org || info.org)}</p>

          <dl class="lg-dl">
            <div><dt>Position</dt><dd>${esc(ev.position || info.role)}</dd></div>
            <div><dt>Contribution</dt><dd>${esc(ev.contribution)}</dd></div>
          </dl>

          <div class="lg-highlights-block">
            <span class="lg-sub-label">Key Contributions &amp; Highlights</span>
            <ul class="lg-highlights-list">${(ev.highlights || []).map(h => `<li>${esc(h)}</li>`).join('')}</ul>
          </div>

          <p class="lg-outcome-box"><span>Outcome</span>${esc(ev.outcome)}</p>

          <div class="lg-event-footer-nav">
            <button type="button" class="lg-step-pill" data-lg-action="step-event" data-dir="-1">‹ Previous Event</button>
            <button type="button" class="lg-step-pill" data-lg-action="step-event" data-dir="1">Next Event ›</button>
          </div>
        </article>
      </div>
    `;

    syncTopbar();
    triggerProjectorReveal();

    // Scroll active filmstrip thumbnail into view gently
    body.querySelector('.lg-reel-frame.is-active')?.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    window.SKY?.mascot?.reactTo?.('leadership', 'curious', `Viewing ${ev.title}!`);
  }

  /* ---------- 5. Public Lifecycle Transitions ---------- */
  function openCategory(catIdx, cardEl) {
    if (!data[catIdx]) return;
    ensurePortal();
    if (ctrl.view === 'closed') {
      ctrl.savedScrollY = window.scrollY;
      ctrl.triggerCard = cardEl || cards[catIdx] || null;
      grid.classList.add('lh-paused');
      lockBodyScroll(true);
      document.addEventListener('keydown', onKey);
    }
    cards.forEach((c, idx) => c.setAttribute('aria-expanded', String(idx === catIdx)));
    ctrl.catIdx = catIdx;
    ctrl.eventIdx = 0;
    ctrl.view = 'category';
    ctrl.lightbox.hidden = true;
    ctrl.root.hidden = false;
    ctrl.root.classList.add('is-open');
    renderCategory();
    ctrl.root.querySelector('.lg-close-btn')?.focus({ preventScroll: true });
  }

  function openEvent(evIdx) {
    const info = data[ctrl.catIdx];
    if (!info) return;
    const total = info.events.length;
    ctrl.eventIdx = ((evIdx % total) + total) % total;
    ctrl.view = 'event';
    ctrl.lightbox.hidden = true;
    renderEvent();
  }

  function stepEvent(dir) {
    if (ctrl.view !== 'event') return;
    openEvent(ctrl.eventIdx + dir);
  }

  function backToCategory() {
    if (ctrl.view === 'closed') return;
    clearTimeout(ctrl.projectorTimer);
    ctrl.shell?.classList.remove('is-projector-active');
    ctrl.lightbox.hidden = true;
    ctrl.view = 'category';
    renderCategory();
  }

  function openLightbox() {
    const ev = data[ctrl.catIdx]?.events?.[ctrl.eventIdx];
    if (!ev || !ev.photo || !ctrl.lightbox) return;
    const img = ctrl.lightbox.querySelector('.lg-lb-img');
    const cap = ctrl.lightbox.querySelector('.lg-lb-cap');
    img.src = ev.photo;
    img.alt = ev.alt || ev.title;
    cap.textContent = ev.photoNote ? `${ev.title} — ${ev.photoNote}` : ev.title;
    ctrl.view = 'lightbox';
    ctrl.lightbox.hidden = false;
    ctrl.lightbox.querySelector('.lg-lb-close')?.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!ctrl.lightbox) return;
    ctrl.lightbox.hidden = true;
    if (ctrl.view === 'lightbox') {
      ctrl.view = 'event';
      ctrl.root?.querySelector('.lg-photo-stage')?.focus({ preventScroll: true });
    }
  }

  function closeAll() {
    clearTimeout(ctrl.projectorTimer);
    if (ctrl.shell) ctrl.shell.classList.remove('is-projector-active');
    if (ctrl.lightbox) ctrl.lightbox.hidden = true;
    if (ctrl.root) {
      ctrl.root.classList.remove('is-open');
      ctrl.root.hidden = true;
    }
    cards.forEach(c => c.setAttribute('aria-expanded', 'false'));
    grid.classList.remove('lh-paused', 'lead-open', 'lead-settled');
    grid.style.height = '';
    lockBodyScroll(false);
    document.removeEventListener('keydown', onKey);

    const prevCard = ctrl.triggerCard;
    const prevY = ctrl.savedScrollY;
    ctrl.view = 'closed';
    ctrl.catIdx = -1;
    ctrl.triggerCard = null;

    if (typeof prevY === 'number' && Math.abs(window.scrollY - prevY) > 40) {
      window.scrollTo({ top: prevY, behavior: 'instant' });
    }
    prevCard?.focus({ preventScroll: true });
  }

  function onKey(e) {
    if (ctrl.view === 'closed') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (ctrl.view === 'lightbox') closeLightbox();
      else if (ctrl.view === 'event') backToCategory();
      else closeAll();
    } else if (ctrl.view === 'event' && e.key === 'ArrowRight') {
      e.preventDefault();
      stepEvent(1);
    } else if (ctrl.view === 'event' && e.key === 'ArrowLeft') {
      e.preventDefault();
      stepEvent(-1);
    }
  }

  // Expose clean inspection API for tests & debugging
  window.SKY = window.SKY || {};
  window.SKY.leadership = {
    openCategory,
    openEvent,
    backToCategory,
    openLightbox,
    closeLightbox,
    closeAll,
    getState: () => ({ view: ctrl.view, catIdx: ctrl.catIdx, eventIdx: ctrl.eventIdx })
  };
})();
