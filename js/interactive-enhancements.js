/*
 * SKYLER — Interactive Engineering Exploration & Creative UI Enhancements (P2–P7)
 * -------------------------------------------------------------------------------
 * Preserves the single immersive portfolio, restored Contact design, and Docs Dropdown.
 * Implements:
 *   P2  — Skill Constellation (synced with Engineer's Tool Shelf & Rainbow Bubbles)
 *   P3  — Interactive Adventure Map (Desktop header trigger + Mobile More drawer entry)
 *   P4  — Living Oreny & Bluey (shared state reactions, gentle idle rest, optional 5-tap Easter egg)
 *   P5A — Interactive Magnifying Glass focus on Technology Stack
 *   P5B — Airport Departure Board (synced with #work filters)
 *   P5C — Film Reel Gallery + P7C Projector Reveal (Leadership & Achievements)
 *   P5D — Rotating Rolodex for Other Projects (synced with #work filters + session restore)
 *   P5E — Interactive Paper Peel (Profile verified note)
 *   P6  — Cloud Portal Project Transition + scroll/filter/Rolodex restoration
 *   P7A — Liquid Text Interaction (strictly on SKYLER Hero wordmark)
 *   P7B — Bubble Pop Transition (Rainbow Soap Bubble filters)
 *   P7D — CRT Monitor Boot & Terminal Reveal (Experience Workstation)
 *   P7E — Paw Print Reveal (Achievements walking cat SVG trail)
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const projects = window.PROJECTS || [];
  const techStack = window.TECH_STACK || [];

  function findProjectByName(name) {
    const low = String(name || '').toLowerCase();
    return projects.find(p =>
      p.title.toLowerCase() === low ||
      p.title.toLowerCase().includes(low) ||
      low.includes(p.title.toLowerCase()) ||
      (low.includes('nypd') && p.slug === 'nypd-crime-pattern-analysis')
    ) || null;
  }

  /* =========================================================================
     P6 — CLOUD PORTAL PROJECT TRANSITION & STATE RESTORATION
     ========================================================================= */
  function navigateWithCloudPortal(href) {
    if (!href) return;
    try {
      const activeFilter = document.querySelector('#work .filters button.active')?.dataset.filter || 'all';
      sessionStorage.setItem('skyler-work-state', JSON.stringify({
        scrollY: Math.round(window.scrollY),
        filter: activeFilter,
        rolodexIdx: window.__skylerRolodexIdx || 0
      }));
      sessionStorage.setItem('skyler-cloud-portal', '1');
    } catch (e) {}

    if (reducedMotion()) {
      window.location.href = href;
      return;
    }

    let veil = document.querySelector('.cloud-portal-veil');
    if (!veil) {
      veil = document.createElement('div');
      veil.className = 'cloud-portal-veil';
      veil.setAttribute('aria-hidden', 'true');
      document.body.appendChild(veil);
    }
    veil.classList.add('is-active');
    setTimeout(() => { window.location.href = href; }, 260);
  }

  function initCloudPortalLinks() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = a.getAttribute('href') || '';
      if (/^work\/[^/]+\/?$/.test(href) || a.hasAttribute('data-cloud-portal-link')) {
        e.preventDefault();
        navigateWithCloudPortal(href);
      }
    });

    // Restore work state if returning via Cloud Portal
    try {
      const entering = sessionStorage.getItem('skyler-cloud-portal') === '1';
      if (entering) {
        sessionStorage.removeItem('skyler-cloud-portal');
        document.body.classList.add('is-portal-entering');
        setTimeout(() => document.body.classList.remove('is-portal-entering'), 460);
      }
      const raw = sessionStorage.getItem('skyler-work-state');
      if (raw && location.hash === '#work') {
        const st = JSON.parse(raw);
        if (st.filter && st.filter !== 'all') {
          document.querySelector(`#work .filters button[data-filter="${st.filter}"]`)?.click();
        }
        if (typeof st.rolodexIdx === 'number') {
          window.__skylerRolodexIdx = st.rolodexIdx;
        }
        if (typeof st.scrollY === 'number' && st.scrollY > 200) {
          setTimeout(() => window.scrollTo({ top: st.scrollY, behavior: 'instant' }), 120);
        }
      }
    } catch (e) {}
  }

  /* =========================================================================
     P2 — SKILL CONSTELLATION (#stack, synced with Rainbow Bubble Filters)
     ========================================================================= */
  function initSkillConstellation() {
    const stackSec = document.querySelector('#stack');
    const grid = stackSec?.querySelector('#tech-stack-grid');
    if (!stackSec || !grid || !techStack.length || stackSec.querySelector('.skill-constellation')) return;

    const CATS = [
      { id: 'ai', label: 'AI & LLM', x: 205, y: 92 },
      { id: 'cloud', label: 'Cloud & Infra', x: 555, y: 92 },
      { id: 'data', label: 'Data & ML', x: 205, y: 268 },
      { id: 'software', label: 'Software Eng', x: 555, y: 268 }
    ];

    const wrap = document.createElement('div');
    wrap.className = 'skill-constellation reveal visible';
    wrap.setAttribute('aria-label', 'Interactive Skill Constellation');

    // Compute deterministic star coordinates per category around its hub
    const stars = [];
    CATS.forEach(cat => {
      const items = techStack.filter(t => t.category === cat.id);
      const isLeft = cat.x < 380;
      const isTop = cat.y < 180;
      items.forEach((t, idx) => {
        const spread = items.length > 1 ? idx / (items.length - 1) : 0.5;
        const baseAngle = isLeft
          ? (isTop ? Math.PI * 0.88 : Math.PI * 0.56)
          : (isTop ? -Math.PI * 0.16 : Math.PI * 0.18);
        const angle = baseAngle + (spread - 0.5) * 2.45;
        const radius = 66 + (idx % 2) * 28;
        const x = Math.max(58, Math.min(702, Math.round(cat.x + Math.cos(angle) * radius)));
        const y = Math.max(36, Math.min(330, Math.round(cat.y + Math.sin(angle) * radius)));
        stars.push({ tech: t, cat, x, y, idx: stars.length });
      });
    });

    const linesSvg = [
      ...CATS.map(c => `<line class="sc-line is-hub-line" data-cat="${c.id}" x1="380" y1="180" x2="${c.x}" y2="${c.y}" />`),
      ...stars.map(s => `<line class="sc-line is-star-line" data-cat="${s.cat.id}" data-star-idx="${s.idx}" x1="${s.cat.x}" y1="${s.cat.y}" x2="${s.x}" y2="${s.y}" />`)
    ].join('');

    const hubsSvg = CATS.map(c => `
      <g class="sc-hub" data-cat="${c.id}" tabindex="0" role="button" aria-label="Filter constellation to ${c.label}">
        <circle cx="${c.x}" cy="${c.y}" r="18" />
        <text x="${c.x}" y="${c.y + 32}" text-anchor="middle">${c.label}</text>
      </g>
    `).join('');

    const starsSvg = stars.map(s => `
      <g class="sc-star${s.idx === 0 ? ' is-selected' : ''}" data-cat="${s.cat.id}" data-star-idx="${s.idx}" tabindex="0" role="button" aria-label="Inspect ${s.tech.name}">
        <circle class="sc-star-glow" cx="${s.x}" cy="${s.y}" r="13" />
        <circle class="sc-star-core" cx="${s.x}" cy="${s.y}" r="6.5" />
        <text x="${s.x}" y="${s.y - 12}" text-anchor="middle">${s.tech.name}</text>
      </g>
    `).join('');

    wrap.innerHTML = `
      <div class="sc-header">
        <div>
          <span class="sc-kicker">INTERACTIVE SKILL CONSTELLATION</span>
          <h3>How my technologies connect to real projects.</h3>
        </div>
        <div class="sc-cat-pills" role="tablist" aria-label="Constellation categories">
          <button type="button" class="sc-pill is-active" data-sc-cat="all" role="tab" aria-selected="true">All Stars</button>
          ${CATS.map(c => `<button type="button" class="sc-pill" data-sc-cat="${c.id}" role="tab" aria-selected="false">${c.label}</button>`).join('')}
        </div>
      </div>

      <div class="sc-body">
        <div class="sc-canvas-box">
          <svg class="sc-svg" viewBox="0 0 760 360" role="img" aria-label="SKYLER Skill Constellation network">
            ${linesSvg}
            <g class="sc-center-star">
              <circle cx="380" cy="180" r="28" />
              <text x="380" y="184" text-anchor="middle">SKYLER</text>
            </g>
            ${hubsSvg}
            ${starsSvg}
          </svg>
        </div>

        <aside class="sc-inspector" aria-live="polite">
          <span class="sc-insp-cat" data-sc-cat-label>AI &amp; LLM</span>
          <h4 class="sc-insp-name" data-sc-name>Python</h4>
          <p class="sc-insp-desc" data-sc-desc></p>
          <div class="sc-insp-links-wrap">
            <span class="sc-insp-sub">VERIFIED PROJECT CONNECTIONS</span>
            <div class="sc-insp-links" data-sc-links></div>
          </div>
        </aside>
      </div>

      <!-- Compact Mobile Accessible Star Picker -->
      <div class="sc-mobile-stars" aria-label="Tap a technology star">
        ${stars.map(s => `<button type="button" class="sc-m-chip${s.idx === 0 ? ' is-selected' : ''}" data-cat="${s.cat.id}" data-star-idx="${s.idx}">${s.tech.name}</button>`).join('')}
      </div>
    `;

    grid.after(wrap);

    const starEls = [...wrap.querySelectorAll('.sc-star')];
    const lineEls = [...wrap.querySelectorAll('.sc-line')];
    const mChips = [...wrap.querySelectorAll('.sc-m-chip')];
    const catLabel = wrap.querySelector('[data-sc-cat-label]');
    const nameEl = wrap.querySelector('[data-sc-name]');
    const descEl = wrap.querySelector('[data-sc-desc]');
    const linksEl = wrap.querySelector('[data-sc-links]');

    function selectStar(idx) {
      const s = stars[idx];
      if (!s) return;
      starEls.forEach(el => el.classList.toggle('is-selected', Number(el.dataset.starIdx) === idx));
      mChips.forEach(el => el.classList.toggle('is-selected', Number(el.dataset.starIdx) === idx));
      lineEls.forEach(l => {
        const lit = (l.classList.contains('is-star-line') && Number(l.dataset.starIdx) === idx) ||
                    (l.classList.contains('is-hub-line') && l.dataset.cat === s.cat.id);
        l.classList.toggle('is-lit', lit);
      });

      if (catLabel) catLabel.textContent = s.cat.label;
      if (nameEl) nameEl.textContent = s.tech.name;
      if (descEl) descEl.textContent = s.tech.application;
      if (linksEl) {
        linksEl.innerHTML = s.tech.projects.map(pName => {
          const match = findProjectByName(pName);
          return match
            ? `<a class="sc-proj-link" href="work/${match.slug}/" data-cloud-portal-link>${match.title} ↗</a>`
            : `<span class="sc-proj-tag">${pName}</span>`;
        }).join('');
      }
      SKY.mascot?.reactTo?.('stack', 'curious', `Tracing ${s.tech.name} connections!`);
    }

    function filterConstellation(catId) {
      wrap.querySelectorAll('.sc-pill').forEach(p => {
        const on = p.dataset.scCat === catId;
        p.classList.toggle('is-active', on);
        p.setAttribute('aria-selected', String(on));
      });
      starEls.forEach(el => el.classList.toggle('is-dimmed', catId !== 'all' && el.dataset.cat !== catId));
      lineEls.forEach(el => el.classList.toggle('is-dimmed', catId !== 'all' && el.dataset.cat !== catId));
      mChips.forEach(el => el.classList.toggle('is-hidden', catId !== 'all' && el.dataset.cat !== catId));
      const firstMatch = stars.find(s => catId === 'all' || s.cat.id === catId);
      if (firstMatch) selectStar(firstMatch.idx);
    }

    starEls.forEach(el => {
      el.addEventListener('click', () => selectStar(Number(el.dataset.starIdx)));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectStar(Number(el.dataset.starIdx)); }
      });
    });
    mChips.forEach(btn => btn.addEventListener('click', () => selectStar(Number(btn.dataset.starIdx))));
    wrap.querySelectorAll('.sc-hub').forEach(h => h.addEventListener('click', () => filterConstellation(h.dataset.cat)));
    wrap.querySelectorAll('.sc-pill').forEach(p => p.addEventListener('click', () => filterConstellation(p.dataset.scCat)));

    // Sync with existing Rainbow Bubble Filters in #stack
    stackSec.querySelectorAll('.tech-controls button[data-tech-filter]').forEach(btn => {
      btn.addEventListener('click', () => filterConstellation(btn.dataset.techFilter || 'all'));
    });

    selectStar(0);
  }

  /* =========================================================================
     P3 — INTERACTIVE ADVENTURE MAP (Desktop Header + Mobile More Drawer)
     ========================================================================= */
  function initAdventureMap() {
    if (document.body.dataset.projectSlug || document.getElementById('adventure-map-dialog')) return;

    const DESTINATIONS = [
      { id: 'top', label: 'The Sky', sub: 'Home', sel: '#top', x: 95, y: 78, icon: '☁️' },
      { id: 'about', label: 'Cat Café', sub: 'Profile', sel: '#about', x: 220, y: 58, icon: '☕' },
      { id: 'work', label: 'Cloud Explorer', sub: 'Projects', sel: '#work', x: 355, y: 92, icon: '✈️' },
      { id: 'experience', label: 'Engineering Lab', sub: 'Experience', sel: '#experience', x: 485, y: 60, icon: '🖥️' },
      { id: 'stack', label: 'Study Room', sub: 'Technology', sel: '#stack', x: 615, y: 98, icon: '🛠️' },
      { id: 'leadership', label: 'Memory Gallery', sub: 'Leadership', sel: '#leadership', x: 560, y: 196, icon: '🖼️' },
      { id: 'achievements', label: 'Milestone Adventure', sub: 'Achievements', sel: '#achievements', x: 420, y: 224, icon: '🏆' },
      { id: 'certifications', label: 'Credential Collection', sub: 'Certifications', sel: '.cred-passport', x: 280, y: 196, icon: '🛂' },
      { id: 'education', label: 'Little Academy', sub: 'Education', sel: '.edu-storybook', x: 155, y: 226, icon: '🎓' },
      { id: 'contact', label: 'Horizon', sub: 'Contact', sel: '#contact', x: 82, y: 162, icon: '🌅' }
    ];

    const VISITED_KEY = 'skyler-map-visited';
    let visited = new Set(['top']);
    try {
      const saved = JSON.parse(sessionStorage.getItem(VISITED_KEY) || '["top"]');
      if (Array.isArray(saved)) visited = new Set(saved);
    } catch (e) {}

    const saveVisited = () => {
      try { sessionStorage.setItem(VISITED_KEY, JSON.stringify([...visited])); } catch (e) {}
    };

    // 1. Desktop subtle compass trigger in .header-controls (keeps Docs Dropdown intact)
    const headerControls = document.querySelector('.site-header .header-controls');
    if (headerControls && !headerControls.querySelector('.map-trigger-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'map-trigger-btn';
      btn.setAttribute('aria-label', 'Open Adventure Map');
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8" fill="currentColor" stroke="none"/></svg><span>Map</span>`;
      headerControls.prepend(btn);
      btn.addEventListener('click', () => openMap());
    }

    // 2. Mobile More drawer entry
    const morePanel = document.getElementById('mobile-more-panel');
    if (morePanel && !morePanel.querySelector('[data-more-map]')) {
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'mobile-more-map-btn';
      mBtn.setAttribute('data-more-map', '1');
      mBtn.innerHTML = `<span>🧭 Adventure Map</span><span aria-hidden="true">↗</span>`;
      morePanel.prepend(mBtn);
      mBtn.addEventListener('click', () => {
        document.querySelector('.mobile-more-backdrop')?.click();
        openMap();
      });
    }

    // 3. Build Illustrated Adventure Map Modal
    const dialog = document.createElement('dialog');
    dialog.id = 'adventure-map-dialog';
    dialog.className = 'adventure-map-dialog';
    dialog.setAttribute('aria-label', 'SKYLER World Adventure Map');

    const routeD = DESTINATIONS.map((d, i) => `${i === 0 ? 'M' : 'L'} ${d.x} ${d.y}`).join(' ');
    dialog.innerHTML = `
      <div class="am-shell">
        <div class="am-head">
          <div>
            <span class="am-kicker">SKYLER WORLD // ADVENTURE MAP</span>
            <h3>Explore the Illustrated World</h3>
          </div>
          <span class="am-progress" data-am-progress>1 / 10 Explored</span>
          <button type="button" class="am-close" aria-label="Close Adventure Map">×</button>
        </div>

        <div class="am-canvas">
          <svg class="am-svg" viewBox="0 0 700 275" role="img" aria-label="Illustrated route across SKYLER portfolio sections">
            <path class="am-route-base" d="${routeD}" fill="none" />
            <path class="am-route-dash" d="${routeD}" fill="none" />
            ${DESTINATIONS.map(d => `
              <g class="am-node" data-am-id="${d.id}" tabindex="0" role="button" aria-label="Go to ${d.label} (${d.sub})">
                <circle class="am-node-ring" cx="${d.x}" cy="${d.y}" r="18" />
                <text class="am-node-ico" x="${d.x}" y="${d.y + 5}" text-anchor="middle">${d.icon}</text>
                <text class="am-node-lbl" x="${d.x}" y="${d.y + 31}" text-anchor="middle">${d.sub}</text>
              </g>
            `).join('')}
            <g class="am-cat-marker" data-am-cat transform="translate(95, 52)">
              <circle r="11" />
              <text y="4" text-anchor="middle">🐾</text>
            </g>
          </svg>
        </div>

        <div class="am-dest-grid">
          ${DESTINATIONS.map(d => `
            <button type="button" class="am-dest-btn" data-am-id="${d.id}">
              <span class="am-d-ico" aria-hidden="true">${d.icon}</span>
              <span class="am-d-text"><strong>${d.label}</strong><small>${d.sub}</small></span>
              <span class="am-d-check" aria-hidden="true">✓</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(dialog);

    let activeId = 'top';
    const progressEl = dialog.querySelector('[data-am-progress]');
    const catMarker = dialog.querySelector('[data-am-cat]');

    function syncMapUI() {
      if (progressEl) progressEl.textContent = `${visited.size} / ${DESTINATIONS.length} Explored`;
      const cur = DESTINATIONS.find(d => d.id === activeId) || DESTINATIONS[0];
      if (catMarker) catMarker.setAttribute('transform', `translate(${cur.x}, ${Math.max(18, cur.y - 26)})`);
      dialog.querySelectorAll('[data-am-id]').forEach(el => {
        const id = el.dataset.amId;
        el.classList.toggle('is-current', id === activeId);
        el.classList.toggle('is-visited', visited.has(id));
      });
    }

    function openMap() {
      syncMapUI();
      SKY.mascot?.setHammockOverlayHidden?.(true);
      if (!dialog.open) dialog.showModal();
    }

    function closeMap() {
      if (dialog.open) dialog.close();
      SKY.mascot?.setHammockOverlayHidden?.(false);
    }

    function goToDest(id) {
      const d = DESTINATIONS.find(item => item.id === id);
      if (!d) return;
      activeId = d.id;
      visited.add(d.id);
      saveVisited();
      syncMapUI();
      closeMap();
      const target = document.querySelector(d.sel);
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
        SKY.emit?.('nav:destination', { id: d.id });
      }
    }

    dialog.querySelector('.am-close')?.addEventListener('click', closeMap);
    dialog.addEventListener('close', () => SKY.mascot?.setHammockOverlayHidden?.(false));
    dialog.addEventListener('click', e => { if (e.target === dialog) closeMap(); });
    dialog.querySelectorAll('[data-am-id]').forEach(el => {
      el.addEventListener('click', () => goToDest(el.dataset.amId));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goToDest(el.dataset.amId); }
      });
    });

    // Track active section during normal scrolling
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
            const match = DESTINATIONS.find(d => document.querySelector(d.sel) === entry.target);
            if (match) {
              activeId = match.id;
              visited.add(match.id);
              saveVisited();
              if (dialog.open) syncMapUI();
            }
          }
        });
      }, { threshold: [0.25, 0.5] });

      DESTINATIONS.forEach(d => {
        const el = document.querySelector(d.sel);
        if (el) io.observe(el);
      });
    }
  }

  /* =========================================================================
     P4 — LIVING ORENY & BLUEY (State Reactions, Idle Rest & 5-Tap Easter Egg)
     ========================================================================= */
  function initLivingMascots() {
    if (!SKY.mascot) return;
    let currentState = 'idle';
    let idleTimer = 0;

    SKY.mascot.getState = () => currentState;
    SKY.mascot.reactTo = (sceneId, state = 'curious', message = '') => {
      currentState = state;
      const stage = document.querySelector(`.scene-mascot-stage[data-scene="${sceneId}"], #${sceneId} .scene-mascot-stage`);
      if (!stage) return;
      stage.dataset.state = state;
      const bubble = stage.querySelector('.scene-mascot-bubble');
      if (bubble && message) {
        bubble.textContent = message;
        bubble.classList.add('is-visible');
        clearTimeout(bubble._hideT);
        bubble._hideT = setTimeout(() => bubble.classList.remove('is-visible'), 2400);
      }
    };

    // Optional 5-tap friendly Easter Egg on any mascot button
    const tapCounts = new WeakMap();
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.scene-mascot-btn, .sky-mascot-btn');
      if (!btn) return;
      const now = performance.now();
      const rec = tapCounts.get(btn) || { count: 0, last: 0 };
      rec.count = (now - rec.last < 2200) ? rec.count + 1 : 1;
      rec.last = now;
      tapCounts.set(btn, rec);

      if (rec.count >= 5) {
        rec.count = 0;
        currentState = 'celebrating';
        const burst = document.createElement('span');
        burst.className = 'cat-heart-burst';
        burst.setAttribute('aria-hidden', 'true');
        burst.textContent = '💛 🐾 💛';
        btn.style.position = 'relative';
        btn.appendChild(burst);
        setTimeout(() => burst.remove(), 1400);
      }
    });

    // Gentle inactivity rest (pauses when tab is hidden)
    const resetIdle = () => {
      clearTimeout(idleTimer);
      if (currentState === 'sleeping') {
        currentState = 'idle';
        document.documentElement.classList.remove('mascot-is-resting');
      }
      idleTimer = setTimeout(() => {
        if (!document.hidden) {
          currentState = 'sleeping';
          document.documentElement.classList.add('mascot-is-resting');
        }
      }, 28000);
    };
    ['pointerdown', 'keydown', 'scroll'].forEach(ev => window.addEventListener(ev, resetIdle, { passive: true }));
    resetIdle();
  }

  /* =========================================================================
     P5B & P5D — AIRPORT DEPARTURE BOARD & ROTATING ROLODEX (#work)
     ========================================================================= */
  function initProjectsCreativeModes() {
    const workSec = document.querySelector('#work');
    const filtersBar = workSec?.querySelector('.filters');
    if (!workSec || !filtersBar || !projects.length || workSec.querySelector('.work-creative-bar')) return;

    const bar = document.createElement('div');
    bar.className = 'work-creative-bar reveal visible';
    bar.innerHTML = `
      <div class="wcb-toggle-row">
        <button type="button" class="wcb-btn" data-wcb-panel="board" aria-expanded="false">✈ Airport Departure Board</button>
        <button type="button" class="wcb-btn" data-wcb-panel="rolodex" aria-expanded="false">📇 Other Projects Rolodex</button>
      </div>

      <!-- P5B: Vintage Airport Departure Board -->
      <div class="airport-board" data-wcb-box="board" hidden>
        <div class="ab-head">
          <span class="ab-title">SKYLER SKYPORT // DEPARTURES</span>
          <span class="ab-meta">SELECT DESTINATION TO BOARD</span>
        </div>
        <div class="ab-rows" data-ab-rows></div>
      </div>

      <!-- P5D: Rotating Rolodex for Other Projects (non-flagship 03..15) -->
      <div class="project-rolodex" data-wcb-box="rolodex" hidden>
        <div class="rx-head">
          <span class="rx-kicker">OTHER PROJECTS ROLODEX</span>
          <div class="rx-controls">
            <button type="button" class="rx-btn" data-rx-dir="-1" aria-label="Previous Rolodex project">‹ Prev</button>
            <span class="rx-counter" data-rx-counter>1 / 13</span>
            <button type="button" class="rx-btn" data-rx-dir="1" aria-label="Next Rolodex project">Next ›</button>
          </div>
        </div>
        <div class="rx-stage" data-rx-stage></div>
      </div>
    `;
    filtersBar.after(bar);

    const abRows = bar.querySelector('[data-ab-rows]');
    const rxStage = bar.querySelector('[data-rx-stage]');
    const rxCounter = bar.querySelector('[data-rx-counter]');
    let currentFilter = 'all';
    let rolodexIdx = window.__skylerRolodexIdx || 0;

    function getFiltered(list) {
      if (currentFilter === 'all') return list;
      return list.filter(p => (p.category || '').split(/\s+/).includes(currentFilter));
    }

    function renderBoard() {
      const list = getFiltered(projects);
      abRows.innerHTML = list.map((p, i) => {
        const code = `SK-${String(projects.indexOf(p) + 1).padStart(2, '0')}`;
        return `
          <a class="ab-row" href="work/${p.slug}/" data-cloud-portal-link style="--flap-delay:${Math.min(i * 35, 320)}ms">
            <span class="ab-code">${code}</span>
            <strong class="ab-dest">${p.title}</strong>
            <span class="ab-cat">${p.meta}</span>
            <span class="ab-tags">${(p.tags || []).slice(0, 2).join(' · ')}</span>
            <span class="ab-go">BOARD ↗</span>
          </a>
        `;
      }).join('');
    }

    function renderRolodex() {
      const others = getFiltered(projects.slice(2));
      if (!others.length) {
        rxStage.innerHTML = `<p class="rx-empty">No secondary projects match this filter.</p>`;
        if (rxCounter) rxCounter.textContent = '0 / 0';
        return;
      }
      rolodexIdx = ((rolodexIdx % others.length) + others.length) % others.length;
      window.__skylerRolodexIdx = rolodexIdx;
      const p = others[rolodexIdx];
      if (rxCounter) rxCounter.textContent = `${rolodexIdx + 1} / ${others.length}`;
      rxStage.innerHTML = `
        <article class="rx-card is-flipping">
          <div class="rx-tab-notch">${p.meta}</div>
          <div class="rx-card-grid">
            <img class="rx-cover" src="${p.cover}" alt="${p.alt}" loading="lazy">
            <div class="rx-info">
              <h4>${p.title}</h4>
              <p>${p.description}</p>
              <div class="rx-tags">${(p.tags || []).map(t => `<span>${t}</span>`).join('')}</div>
              <a class="button primary" href="work/${p.slug}/" data-cloud-portal-link>View Project ↗</a>
            </div>
          </div>
        </article>
      `;
    }

    bar.querySelectorAll('[data-wcb-panel]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.wcbPanel;
        const box = bar.querySelector(`[data-wcb-box="${key}"]`);
        const willOpen = box.hidden;
        bar.querySelectorAll('[data-wcb-box]').forEach(b => { b.hidden = true; });
        bar.querySelectorAll('[data-wcb-panel]').forEach(b => {
          b.classList.remove('is-active');
          b.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          box.hidden = false;
          btn.classList.add('is-active');
          btn.setAttribute('aria-expanded', 'true');
          if (key === 'board') renderBoard();
          if (key === 'rolodex') renderRolodex();
        }
      });
    });

    bar.querySelectorAll('[data-rx-dir]').forEach(btn => {
      btn.addEventListener('click', () => {
        rolodexIdx += Number(btn.dataset.rxDir);
        renderRolodex();
      });
    });

    // Touch swipe on Rolodex
    let rxStartX = 0;
    rxStage.addEventListener('touchstart', e => { rxStartX = e.touches[0]?.clientX || 0; }, { passive: true });
    rxStage.addEventListener('touchend', e => {
      if (!rxStartX) return;
      const dx = (e.changedTouches[0]?.clientX || 0) - rxStartX;
      rxStartX = 0;
      if (Math.abs(dx) > 40) {
        rolodexIdx += dx < 0 ? 1 : -1;
        renderRolodex();
      }
    }, { passive: true });

    // Sync with existing #work filter buttons
    filtersBar.querySelectorAll('button[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter || 'all';
        rolodexIdx = 0;
        renderBoard();
        renderRolodex();
      });
    });

    renderBoard();
    renderRolodex();
  }

  /* =========================================================================
     P5E — INTERACTIVE PAPER PEEL IN PROFILE (#about)
     ========================================================================= */
  function initProfilePaperPeel() {
    const story = document.querySelector('#about .about-story');
    if (!story || story.querySelector('.profile-peel-note')) return;

    const note = document.createElement('div');
    note.className = 'paper-peel-card profile-peel-note';
    note.innerHTML = `
      <div class="pp-underlay">
        <span class="pp-kicker">CAFÉ NOTE · VERIFIED HIGHLIGHTS</span>
        <ul class="pp-facts">
          <li><strong>Scholarship:</strong> 100% UTAR Top Achiever Scholarship &amp; President's List across Degree &amp; Foundation.</li>
          <li><strong>Practice:</strong> 15 verified projects spanning multi-agent AI, cloud infrastructure, analytics, and workflow software.</li>
          <li><strong>Focus:</strong> Turning ambiguous workflows into testable, human-in-the-loop systems.</li>
        </ul>
      </div>
      <button type="button" class="pp-cover" aria-expanded="false">
        <span class="pp-corner" aria-hidden="true"></span>
        <span class="pp-kicker">CAFÉ STICKER NOTE</span>
        <strong>Peel corner for verified learning &amp; academic highlights</strong>
        <span class="pp-hint">Click or tap to peel ↘</span>
      </button>
      <button type="button" class="pp-toggle-btn" aria-expanded="false">Peel Café Note</button>
    `;
    story.appendChild(note);

    const cover = note.querySelector('.pp-cover');
    const toggleBtn = note.querySelector('.pp-toggle-btn');
    const toggle = () => {
      const peeled = note.classList.toggle('is-peeled');
      cover?.setAttribute('aria-expanded', String(peeled));
      toggleBtn?.setAttribute('aria-expanded', String(peeled));
      if (toggleBtn) toggleBtn.textContent = peeled ? 'Fold Sticker Back' : 'Peel Café Note';
    };
    cover?.addEventListener('click', toggle);
    toggleBtn?.addEventListener('click', toggle);
  }

  /* =========================================================================
     P5C & P7C — FILM REEL GALLERY & PROJECTOR REVEAL (Achievements)
     Note: Leadership's Projector Reveal & Film Reel Gallery are owned directly
     by js/leadership-gallery.js so there is one authoritative controller and
     never a class-mutation observer loop.
     ========================================================================= */
  function initFilmReelAndProjector() {
    const enhanceGallery = (container) => {
      if (!container) return;
      container.classList.remove('is-projector-reveal');
      void container.offsetWidth;
      container.classList.add('is-projector-reveal');
      const strip = container.querySelector('.at-detail-media');
      if (strip && !strip.classList.contains('film-reel-strip')) {
        strip.classList.add('film-reel-strip');
      }
    };

    const ach = document.querySelector('#achievements');
    if (!ach) return;
    const obs = new MutationObserver((muts) => {
      muts.forEach(m => {
        const el = m.target;
        if (el.matches?.('.at-detail') && !el.hidden) {
          enhanceGallery(el);
        }
      });
    });
    // Observe ONLY 'hidden' (never 'class') so toggling .is-projector-reveal cannot self-trigger
    obs.observe(ach, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }

  /* =========================================================================
     P7A — LIQUID TEXT INTERACTION (Strictly on SKYLER Hero Wordmark)
     ========================================================================= */
  function initLiquidHeroWordmark() {
    const wordmark = document.querySelector('.hero-copy-cinema .cinema-name');
    if (!wordmark || reducedMotion()) return;
    wordmark.classList.add('is-liquid-ready');

    const update = (clientX, clientY) => {
      const r = wordmark.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((clientX - r.left) / Math.max(1, r.width)) * 100));
      const y = Math.max(0, Math.min(100, ((clientY - r.top) / Math.max(1, r.height)) * 100));
      wordmark.style.setProperty('--lx', `${x.toFixed(1)}%`);
      wordmark.style.setProperty('--ly', `${y.toFixed(1)}%`);
    };

    wordmark.addEventListener('pointermove', e => {
      wordmark.classList.add('is-rippling');
      update(e.clientX, e.clientY);
    });
    wordmark.addEventListener('pointerleave', () => wordmark.classList.remove('is-rippling'));
    wordmark.addEventListener('touchstart', e => {
      const t = e.touches[0];
      if (!t) return;
      update(t.clientX, t.clientY);
      wordmark.classList.add('is-rippling');
      setTimeout(() => wordmark.classList.remove('is-rippling'), 650);
    }, { passive: true });
  }

  /* =========================================================================
     P7B — BUBBLE POP TRANSITION (Rainbow Soap Bubble Filters in #stack)
     ========================================================================= */
  function initBubblePop() {
    const btns = document.querySelectorAll('#stack .tech-controls button');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (reducedMotion()) return;
        btn.classList.remove('is-bubble-popping');
        void btn.offsetWidth;
        btn.classList.add('is-bubble-popping');
        setTimeout(() => btn.classList.remove('is-bubble-popping'), 440);
      });
    });
  }

  /* =========================================================================
     P7D — CRT MONITOR BOOT & TERMINAL REVEAL (#experience Workstation)
     ========================================================================= */
  function initCrtMonitorBoot() {
    const ws = document.querySelector('#experience .eng-workstation');
    if (!ws) return;
    if (reducedMotion()) {
      ws.classList.add('is-crt-ready');
      return;
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            ws.classList.add('is-crt-booting');
            setTimeout(() => {
              ws.classList.remove('is-crt-booting');
              ws.classList.add('is-crt-ready');
            }, 620);
            io.disconnect();
          }
        });
      }, { threshold: 0.25 });
      io.observe(ws);
    } else {
      ws.classList.add('is-crt-ready');
    }
  }

  /* =========================================================================
     P7E — PAW PRINT REVEAL (Achievements Walking Cat SVG Trail)
     ========================================================================= */
  function initPawPrintTrail() {
    const trail = document.querySelector('#achievements .at-trail');
    const walker = trail?.querySelector('.at-walker');
    if (!trail || !walker || reducedMotion()) return;

    let lastX = 0;
    let lastY = 0;
    let stepCount = 0;

    const mo = new MutationObserver(() => {
      if (!walker.classList.contains('is-walking')) return;
      const x = parseFloat(walker.style.left) || 0;
      const y = parseFloat(walker.style.top) || 0;
      const dist = Math.hypot(x - lastX, y - lastY);
      if (dist < 28) return;
      lastX = x;
      lastY = y;
      stepCount += 1;

      const paw = document.createElement('span');
      paw.className = 'at-paw-print';
      paw.setAttribute('aria-hidden', 'true');
      paw.style.left = `${x + (stepCount % 2 === 0 ? -6 : 6)}px`;
      paw.style.top = `${y + 16}px`;
      paw.textContent = '🐾';
      trail.appendChild(paw);
      setTimeout(() => paw.remove(), 1800);
    });

    mo.observe(walker, { attributes: true, attributeFilter: ['style', 'class'] });
  }

  /* =========================================================================
     PHASE 3 — DEEP LINKS (/#vericargo) & CONNECTED TECH CHIPS (?tech=...)
     ========================================================================= */
  function initDeepLinksAndTechParam() {
    if (document.body.dataset.projectSlug) return;
    const hashSlug = (location.hash || '').replace(/^#/, '').trim();
    if (hashSlug && projects.some(p => p.slug === hashSlug)) {
      window.location.replace(`work/${hashSlug}/`);
      return;
    }

    const techParam = new URLSearchParams(location.search).get('tech');
    if (techParam) {
      const target = techParam.toLowerCase();
      setTimeout(() => {
        const stackSec = document.getElementById('stack');
        stackSec?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
        const chip = [...document.querySelectorAll('.sc-m-chip')].find(b =>
          b.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') === target ||
          b.textContent.trim().toLowerCase() === target
        );
        chip?.click();
        const cap = [...document.querySelectorAll('#stack .tool-capsule')].find(el =>
          el.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') === target
        );
        if (cap) {
          cap.classList.add('is-active');
          cap.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 280);
    }
  }

  /* =========================================================================
     BOOT ALL ENHANCEMENTS SAFELY AFTER EXISTING CONTROLLERS
     ========================================================================= */
  function boot() {
    initDeepLinksAndTechParam();
    initCloudPortalLinks();
    if (!document.body.dataset.projectSlug) {
      initSkillConstellation();
      initAdventureMap();
      initLivingMascots();
      initProjectsCreativeModes();
      initProfilePaperPeel();
      initFilmReelAndProjector();
      initLiquidHeroWordmark();
      initBubblePop();
      setTimeout(initCrtMonitorBoot, 60);
      setTimeout(initPawPrintTrail, 120);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
