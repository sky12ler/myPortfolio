(() => {
  const grid = document.querySelector('#tech-stack-grid');
  const technologies = window.TECH_STACK;
  if (!grid || !Array.isArray(technologies)) return;

  const categories = [
    { id: 'ai', label: 'AI & Machine Learning', short: 'AI & ML', code: 'SHELF 01 · MODEL' },
    { id: 'cloud', label: 'Cloud & Infrastructure', short: 'Cloud', code: 'SHELF 02 · DEPLOY' },
    { id: 'data', label: 'Data & Analytics', short: 'Data', code: 'SHELF 03 · SIGNAL' },
    { id: 'software', label: 'Software Engineering', short: 'Software', code: 'SHELF 04 · BUILD' }
  ];

  // Map project titles to their verified case-study detail page slugs
  const findProjectSlug = (projName) => {
    const list = window.PROJECTS || [];
    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    const target = norm(projName);
    const match = list.find(p => {
      const pt = norm(p.title);
      return pt === target || pt.includes(target) || target.includes(pt);
    });
    return match ? match.slug : null;
  };

  // Create Top-Level Collision-Aware Portal Tooltip (Desktop Instruction Label / Mobile Pocket Toolbox Drawer)
  let portal = document.getElementById('tech-portal-tooltip');
  if (!portal) {
    portal = document.createElement('div');
    portal.id = 'tech-portal-tooltip';
    portal.className = 'tech-portal-tooltip';
    portal.setAttribute('role', 'dialog');
    portal.setAttribute('aria-modal', 'false');
    portal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(portal);
  }

  let activeItem = null;
  let pinnedByClick = false;
  let hideTimer = 0;
  let touchStartY = 0;
  const isMobileDrawer = () => window.innerWidth <= 820;
  const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches || isMobileDrawer();

  function renderPortalContent(tech, catMeta) {
    const projLinks = (tech.projects || []).map(pName => {
      const slug = findProjectSlug(pName);
      if (slug) {
        return `<a class="tpt-proj-link" href="work/${slug}/"><span>${pName}</span><i aria-hidden="true">↗</i></a>`;
      }
      return `<span class="tpt-proj-pill">${pName}</span>`;
    }).join('');

    portal.dataset.category = tech.category;
    portal.classList.toggle('is-mobile-drawer', isMobileDrawer());
    portal.innerHTML = `
      <div class="tpt-drawer-handle" aria-hidden="true"><span></span></div>
      <div class="tpt-head">
        <span class="tpt-logo"><img src="${tech.logo}" alt="" decoding="async"></span>
        <div class="tpt-title-wrap">
          <span class="tpt-cat">${catMeta ? catMeta.code : tech.category.toUpperCase()}</span>
          <strong class="tpt-name">${tech.name}</strong>
        </div>
        <button type="button" class="tpt-close" aria-label="Close ${tech.name} details">×</button>
      </div>
      <p class="tpt-desc">${tech.application}</p>
      <div class="tpt-foot">
        <span class="tpt-foot-label">VERIFIED APPLICATION IN</span>
        <div class="tpt-projects">${projLinks}</div>
      </div>
      <span class="tpt-arrow" aria-hidden="true"></span>
    `;

    portal.querySelector('.tpt-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      hidePortal(true);
    });
  }

  // Swipe-down-to-close on mobile Pocket Toolbox Drawer
  portal.addEventListener('touchstart', (e) => {
    if (!isMobileDrawer()) return;
    touchStartY = e.touches[0]?.clientY || 0;
  }, { passive: true });
  portal.addEventListener('touchend', (e) => {
    if (!isMobileDrawer() || !touchStartY) return;
    const dy = (e.changedTouches[0]?.clientY || 0) - touchStartY;
    touchStartY = 0;
    if (dy > 52) hidePortal(true);
  }, { passive: true });

  function positionPortal() {
    if (!activeItem || portal.getAttribute('aria-hidden') === 'true') return;
    if (isMobileDrawer()) {
      portal.classList.add('is-mobile-drawer');
      portal.style.width = '';
      portal.style.transform = '';
      return;
    }

    portal.classList.remove('is-mobile-drawer');
    const itemRect = activeItem.getBoundingClientRect();
    if (itemRect.bottom < 64 || itemRect.top > window.innerHeight - 20) {
      hidePortal(true);
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const headerEl = document.querySelector('.site-header');
    const headerBottom = headerEl ? Math.max(60, headerEl.getBoundingClientRect().bottom) : 74;

    const rightGutter = vw >= 1024 ? 82 : 56;
    const safeLeft = 14;
    const safeRight = vw - rightGutter;
    const safeTop = headerBottom + 10;
    const safeBottom = vh - 16;

    const tipW = Math.min(316, safeRight - safeLeft);
    portal.style.width = `${tipW}px`;
    const tipRect = portal.getBoundingClientRect();
    const tipH = tipRect.height || 176;

    const spaceAbove = itemRect.top - safeTop;
    const spaceBelow = safeBottom - itemRect.bottom;

    let placement = 'top';
    let top = itemRect.top - tipH - 12;
    if (spaceAbove < tipH + 14 && spaceBelow > spaceAbove) {
      placement = 'bottom';
      top = itemRect.bottom + 12;
    }

    top = Math.max(safeTop, Math.min(safeBottom - tipH, top));
    const itemCenterX = itemRect.left + itemRect.width * 0.5;
    let left = itemCenterX - tipW * 0.5;
    left = Math.max(safeLeft, Math.min(safeRight - tipW, left));
    const arrowX = Math.max(22, Math.min(tipW - 22, itemCenterX - left));

    portal.dataset.placement = placement;
    portal.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
    portal.style.setProperty('--tpt-arrow-x', `${Math.round(arrowX)}px`);
  }

  function showPortal(item, tech, catMeta, pinned = false) {
    clearTimeout(hideTimer);
    activeItem?.classList.remove('is-tooltip-open');
    activeItem = item;
    pinnedByClick = pinned;
    activeItem.classList.add('is-tooltip-open');
    renderPortalContent(tech, catMeta);
    portal.setAttribute('aria-hidden', 'false');
    portal.classList.add('is-open');
    if (isMobileDrawer()) window.SKY?.mascot?.setHammockOverlayHidden?.(true);
    positionPortal();
  }

  function hidePortal(immediate = false) {
    clearTimeout(hideTimer);
    const doHide = () => {
      portal.classList.remove('is-open');
      portal.setAttribute('aria-hidden', 'true');
      if (activeItem) activeItem.classList.remove('is-tooltip-open');
      activeItem = null;
      pinnedByClick = false;
      window.SKY?.mascot?.setHammockOverlayHidden?.(false);
    };
    if (immediate) doHide();
    else hideTimer = setTimeout(doHide, 140);
  }

  portal.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  portal.addEventListener('pointerleave', () => {
    if (!pinnedByClick && !isCoarsePointer()) hidePortal(false);
  });

  window.addEventListener('scroll', () => {
    if (activeItem && !isMobileDrawer()) positionPortal();
  }, { passive: true });
  window.addEventListener('resize', () => {
    if (activeItem) positionPortal();
  }, { passive: true });
  document.addEventListener('pointerdown', (e) => {
    if (!activeItem) return;
    if (!portal.contains(e.target) && !activeItem.contains(e.target)) {
      hidePortal(true);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeItem) hidePortal(true);
  });

  const createTechnology = (technology, index, catMeta) => {
    const item = document.createElement('article');
    const tooltipId = `tech-tooltip-${technology.category}-${index}`;
    item.className = 'tech-item tool-capsule';
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-describedby', tooltipId);
    item.style.setProperty('--tech-delay', `${Math.min(index * 45, 270)}ms`);

    item.innerHTML = `
      <span class="tech-logo"><img src="${technology.logo}" alt="" loading="lazy" decoding="async"></span>
      <strong>${technology.name}</strong>
      <span class="tech-tooltip-sr" id="${tooltipId}">${technology.name}: ${technology.application} Applied in ${technology.projects.join(', ')}.</span>
    `;

    item.addEventListener('pointerenter', () => {
      if (!isCoarsePointer() && !pinnedByClick) showPortal(item, technology, catMeta, false);
    });
    item.addEventListener('pointerleave', () => {
      if (!isCoarsePointer() && !pinnedByClick) hidePortal(false);
    });
    item.addEventListener('focus', () => {
      if (!isMobileDrawer()) showPortal(item, technology, catMeta, false);
    });
    item.addEventListener('blur', (e) => {
      if (!portal.contains(e.relatedTarget) && !pinnedByClick) hidePortal(false);
    });
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeItem === item && pinnedByClick) {
        hidePortal(true);
      } else {
        showPortal(item, technology, catMeta, true);
      }
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showPortal(item, technology, catMeta, true);
      }
    });

    return item;
  };

  // Build Open Illustrated Engineering Tool Shelves (replacing card-inside-card .tech-bento)
  grid.classList.add('tool-shelf-wall');
  categories.forEach((category, categoryIndex) => {
    const shelf = document.createElement('section');
    const categoryTechnologies = technologies.filter(technology => technology.category === category.id);
    shelf.className = `tech-module tool-shelf-unit tech-module-${category.id} reveal`;
    shelf.dataset.techCategory = category.id;
    shelf.style.setProperty('--module-delay', `${categoryIndex * 70}ms`);
    shelf.innerHTML = `
      <header class="shelf-nameplate">
        <i class="snp-screw snp-screw-l" aria-hidden="true"></i>
        <div class="snp-meta">
          <span class="snp-code">${category.code}</span>
          <h3>${category.label}</h3>
        </div>
        <b class="snp-count">${String(categoryTechnologies.length).padStart(2, '0')} TOOLS</b>
        <i class="snp-screw snp-screw-r" aria-hidden="true"></i>
      </header>
      <div class="shelf-stage">
        <div class="tech-list shelf-tools-row"></div>
        <div class="shelf-plank" aria-hidden="true">
          <span class="shelf-plank-top"></span>
          <span class="shelf-plank-front"></span>
          <span class="shelf-bracket shelf-bracket-l"></span>
          <span class="shelf-bracket shelf-bracket-r"></span>
        </div>
      </div>
    `;
    const list = shelf.querySelector('.tech-list');
    categoryTechnologies.forEach((technology, index) => list.appendChild(createTechnology(technology, index, category)));
    grid.appendChild(shelf);
  });

  // Upgrade Technology Filters (.tech-controls) and Project Filters (.filters) into Iridescent Rainbow Soap Bubbles
  function decorateSoapBubbleFilters(containerSelector, attrName, getCountFn) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    container.classList.add('soap-bubble-bar');
    const buttons = [...container.querySelectorAll(`button[${attrName}]`)];
    buttons.forEach((btn, idx) => {
      const key = btn.getAttribute(attrName);
      const rawText = btn.textContent.trim();
      const cleanLabel = rawText.replace(/\s+\d+$/, '').replace(/^All technologies$/i, 'All');
      const count = getCountFn ? getCountFn(key) : '';
      btn.classList.add('soap-bubble-btn');
      btn.style.setProperty('--bubble-idx', String(idx));
      btn.innerHTML = `
        <span class="sb-iridescence" aria-hidden="true"></span>
        <span class="sb-highlight" aria-hidden="true"></span>
        <span class="sb-content">
          <span class="sb-label">${cleanLabel}</span>
          ${count !== '' ? `<span class="sb-count">${count}</span>` : ''}
        </span>
      `;
      btn.addEventListener('click', () => {
        btn.classList.remove('is-wobbling');
        void btn.offsetWidth;
        btn.classList.add('is-wobbling');
        setTimeout(() => btn.classList.remove('is-wobbling'), 560);
      });
    });
  }

  decorateSoapBubbleFilters('#stack .tech-controls', 'data-tech-filter', (key) => {
    if (key === 'all') return technologies.length;
    return technologies.filter(t => t.category === key).length;
  });

  decorateSoapBubbleFilters('#work .filters', 'data-filter', (key) => {
    const cards = [...document.querySelectorAll('#work .project-card')];
    if (key === 'all') return cards.length || 15;
    return cards.filter(c => (c.dataset.category || '').split(/\s+/).includes(key)).length;
  });

  const filterButtons = document.querySelectorAll('[data-tech-filter]');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    hidePortal(true);
    const filter = button.dataset.techFilter;
    filterButtons.forEach(candidate => {
      const active = candidate === button;
      candidate.classList.toggle('active', active);
      candidate.setAttribute('aria-pressed', String(active));
    });
    grid.querySelectorAll('.tech-module').forEach(module => module.classList.toggle('tech-hidden', filter !== 'all' && module.dataset.techCategory !== filter));
  }));
})();
