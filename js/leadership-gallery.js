/* Leadership section: 3D flip cards + in-place expandable highlights gallery.
 * Progressive enhancement over the existing .leadership-card markup in home.html,
 * so the verified card copy stays the single source of truth. */
(() => {
  const section = document.getElementById('leadership');
  const grid = section && section.querySelector('.leadership-grid');
  const data = window.LEADERSHIP_DATA;
  if (!grid || !Array.isArray(data)) return;

  const cards = Array.from(grid.querySelectorAll('.leadership-card'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.22,.8,.2,1)';
  const T = { open: 640, slide: 380, fade: 200 };
  const dur = (ms) => (reduceMotion.matches ? 0 : ms);
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const CHEV = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d === 'prev' ? 'M15 5 8 12l7 7' : 'm9 5 7 7-7 7'}"/></svg>`;

  /* ---------- 1. Upgrade cards into flip cards ---------- */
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
        <span class="lead-explore">Explore Highlights ${ARROW}</span>
      </div>`;

    // Touch devices: visible photo preview on the front, no hover required.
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
    card.setAttribute('aria-label', `${info.role}, ${info.org}. Open leadership highlights gallery`);
    card.addEventListener('click', () => open(i));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  /* ---------- 2. Gallery ---------- */
  let state = null; // { i, idx, el, card, busy }

  function mediaHTML(ev, n) {
    if (ev.photo) {
      return `<figure class="lg-media${ev.contain ? ' is-contain' : ''}">
        <img src="${esc(ev.photo)}" alt="${esc(ev.alt || ev.title)}" decoding="async">
        <figcaption>${esc(ev.photoNote || '')}</figcaption></figure>`;
    }
    return `<figure class="lg-media is-fallback" role="img" aria-label="${esc(ev.title)}">
      <span class="lg-fb-num">${pad(n)}</span>
      <span class="lg-fb-title">${esc(ev.title)}</span>
      <span class="lg-fb-date">${esc(ev.date)}</span>
      <figcaption>No public event photograph</figcaption></figure>`;
  }

  function detailHTML(info, ev) {
    return `<article class="lg-detail">
      <p class="lg-date">${esc(ev.date)}</p>
      <h4>${esc(ev.title)}</h4>
      <p class="lg-org">${esc(ev.org || info.org)}</p>
      <dl>
        <div><dt>Position</dt><dd>${esc(ev.position || info.role)}</dd></div>
        <div><dt>Contribution</dt><dd>${esc(ev.contribution)}</dd></div>
      </dl>
      <ul>${ev.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
      <p class="lg-outcome"><span>Outcome</span>${esc(ev.outcome)}</p>
    </article>`;
  }

  function buildGallery(i) {
    const info = data[i];
    const total = info.events.length;
    const el = document.createElement('section');
    el.className = 'lead-gallery';
    el.id = 'leadership-gallery';
    el.setAttribute('aria-roledescription', 'carousel');
    el.setAttribute('aria-label', `${info.role} highlights`);
    el.innerHTML = `
      <div class="lg-stage" aria-live="off"></div>
      <div class="lg-side">
        <header class="lg-head">
          <p class="lg-kicker">Leadership Highlights</p>
          <h3>${esc(info.role)}</h3>
          <p class="lg-meta">${esc(info.org)} <b>·</b> ${esc(info.period)}</p>
        </header>
        <div class="lg-details" aria-live="polite"></div>
      </div>
      <div class="lg-controls">
        <button type="button" class="lg-arrow" data-dir="-1" aria-label="Previous event">${CHEV('prev')}</button>
        <p class="lg-count"><b>01</b> / ${pad(total)}</p>
        <div class="lg-dots" role="tablist" aria-label="Choose event">
          ${info.events.map((ev, n) => `<button type="button" role="tab" aria-label="${esc(ev.title)}" data-go="${n}"></button>`).join('')}
        </div>
        <button type="button" class="lg-arrow" data-dir="1" aria-label="Next event">${CHEV('next')}</button>
      </div>
      <button type="button" class="lg-close" aria-label="Close gallery">Close Gallery <span aria-hidden="true">×</span></button>`;

    el.querySelector('.lg-close').addEventListener('click', close);
    el.querySelectorAll('.lg-arrow').forEach((b) => b.addEventListener('click', () => step(+b.dataset.dir)));
    el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));

    // Swipe
    let sx = 0, sy = 0;
    el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
    }, { passive: true });
    return el;
  }

  function renderSlide(idx, dir) {
    const { el, i } = state;
    const info = data[i];
    const ev = info.events[idx];
    const stage = el.querySelector('.lg-stage');
    const details = el.querySelector('.lg-details');
    const oldM = stage.lastElementChild, oldD = details.lastElementChild;

    stage.insertAdjacentHTML('beforeend', mediaHTML(ev, idx + 1));
    details.insertAdjacentHTML('beforeend', detailHTML(info, ev));
    const newM = stage.lastElementChild, newD = details.lastElementChild;

    el.querySelector('.lg-count b').textContent = pad(idx + 1);
    el.querySelectorAll('[data-go]').forEach((b, n) => {
      b.setAttribute('aria-selected', String(n === idx));
      b.classList.toggle('is-active', n === idx);
    });

    const d = dur(T.slide);
    if (dir && d) {
      const x = 7 * dir;
      [[oldM, newM, x], [oldD, newD, x * 0.5]].forEach(([o, n, dx]) => {
        if (o) o.animate([{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${-dx}%)`, opacity: 0 }], { duration: d, easing: EASE, fill: 'forwards' }).onfinish = () => o.remove();
        n.animate([{ transform: `translateX(${dx}%)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: d, easing: EASE });
      });
    } else { oldM && oldM.remove(); oldD && oldD.remove(); }

    // Preload neighbours only (secondary photos stay lazy).
    [-1, 1].forEach((o) => {
      const p = info.events[(idx + o + info.events.length) % info.events.length].photo;
      if (p) { const im = new Image(); im.decoding = 'async'; im.src = p; }
    });
  }

  function go(idx) {
    if (!state || state.busy || idx === state.idx) return;
    const dir = idx > state.idx ? 1 : -1;
    state.idx = idx;
    renderSlide(idx, dir);
  }
  function step(dir) {
    if (!state || state.busy) return;
    const n = data[state.i].events.length;
    state.idx = (state.idx + dir + n) % n;
    renderSlide(state.idx, dir);
  }

  const clip = (c, h, w) => `inset(${c.t}px ${w - c.l - c.w}px ${h - c.t - c.h}px ${c.l}px round 2px)`;

  function open(i) {
    if (state) return;
    const card = cards[i];
    const g = grid.getBoundingClientRect();
    const cr = card.getBoundingClientRect();
    const c = { t: cr.top - g.top, l: cr.left - g.left, w: cr.width, h: cr.height };
    const h0 = g.height;

    state = { i, idx: 0, card, busy: true, el: buildGallery(i) };
    const el = state.el;
    grid.style.height = `${h0}px`;
    card.classList.add('is-source');
    card.setAttribute('aria-expanded', 'true');
    grid.classList.add('lead-open');
    grid.appendChild(el);
    renderSlide(0, 0);

    const h1 = el.offsetHeight;
    const d = dur(T.open);
    grid.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: d, easing: EASE });
    grid.style.height = `${h1}px`;
    const a = el.animate([{ clipPath: clip(c, h1, g.width) }, { clipPath: 'inset(0px 0px 0px 0px round 2px)' }], { duration: d, easing: EASE });
    setTimeout(() => el.classList.add('is-ready'), d * 0.45);

    a.onfinish = () => {
      grid.classList.add('lead-settled');
      grid.style.height = '';
      state.busy = false;
      el.querySelector('.lg-close').focus({ preventScroll: true });
      const r = el.getBoundingClientRect();
      if (r.top < 90 || r.top > window.innerHeight * 0.6) el.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    };
    document.addEventListener('keydown', onKey);
  }

  function close() {
    if (!state || state.busy) return;
    state.busy = true;
    const { el, card } = state;
    el.classList.remove('is-ready');
    const hNow = grid.offsetHeight;
    grid.style.height = `${hNow}px`;
    grid.classList.remove('lead-settled'); // cards return to layout (still invisible)

    const g = grid.getBoundingClientRect();
    const cr = card.getBoundingClientRect();
    const c = { t: cr.top - g.top, l: cr.left - g.left, w: cr.width, h: cr.height };
    const h0 = Math.max(...cards.map((k) => k.getBoundingClientRect().bottom)) - g.top;
    const d = dur(T.open);

    setTimeout(() => {
      grid.animate([{ height: `${hNow}px` }, { height: `${h0}px` }], { duration: d, easing: EASE });
      grid.style.height = `${h0}px`;
      const a = el.animate([{ clipPath: 'inset(0px 0px 0px 0px round 2px)' }, { clipPath: clip(c, hNow, g.width) }], { duration: d, easing: EASE, fill: 'forwards' });
      a.onfinish = () => {
        el.remove();
        grid.classList.remove('lead-open');
        card.classList.remove('is-source');
        card.setAttribute('aria-expanded', 'false');
        grid.style.height = '';
        card.focus({ preventScroll: true });
        state = null;
      };
    }, dur(T.fade));
    document.removeEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (!state) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  }
})();
