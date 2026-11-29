(() => {
  const grid = document.querySelector('#tech-stack-grid');
  const technologies = window.TECH_STACK;
  if (!grid || !Array.isArray(technologies)) return;

  const categories = [
    { id: 'ai', label: 'AI & Machine Learning', short: 'AI & ML', code: 'MODEL / 01' },
    { id: 'cloud', label: 'Cloud & Infrastructure', short: 'Cloud', code: 'DEPLOY / 02' },
    { id: 'data', label: 'Data & Analytics', short: 'Data', code: 'SIGNAL / 03' },
    { id: 'software', label: 'Software Engineering', short: 'Software', code: 'BUILD / 04' }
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

  // Create Top-Level Collision-Aware Portal Tooltip attached to document.body
  let portal = document.getElementById('tech-portal-tooltip');
  if (!portal) {
    portal = document.createElement('div');
    portal.id = 'tech-portal-tooltip';
    portal.className = 'tech-portal-tooltip';
    portal.setAttribute('role', 'tooltip');
    portal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(portal);
  }

  let activeItem = null;
  let pinnedByClick = false;
  let hideTimer = 0;
  const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 820;

  function renderPortalContent(tech, catMeta) {
    const projLinks = (tech.projects || []).map(pName => {
      const slug = findProjectSlug(pName);
      if (slug) {
        return `<a class="tpt-proj-link" href="work/${slug}/"><span>${pName}</span><i aria-hidden="true">↗</i></a>`;
      }
      return `<span class="tpt-proj-pill">${pName}</span>`;
    }).join('');

    portal.dataset.category = tech.category;
    portal.innerHTML = `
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

  function positionPortal() {
    if (!activeItem || portal.getAttribute('aria-hidden') === 'true') return;
    const itemRect = activeItem.getBoundingClientRect();
    // Hide if scrolled completely out of viewport
    if (itemRect.bottom < 64 || itemRect.top > window.innerHeight - 20) {
      hidePortal(true);
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const headerEl = document.querySelector('.site-header');
    const dockEl = document.querySelector('.mobile-dock');
    const headerBottom = headerEl ? Math.max(60, headerEl.getBoundingClientRect().bottom) : 74;
    const dockTop = (dockEl && getComputedStyle(dockEl).display !== 'none')
      ? dockEl.getBoundingClientRect().top
      : vh;

    // Reserve right gutter for Sleeping Cat Hammock Scrollbar
    const rightGutter = vw >= 1024 ? 76 : 52;
    const safeLeft = 12;
    const safeRight = vw - rightGutter;
    const safeTop = headerBottom + 10;
    const safeBottom = dockTop - 12;

    const tipW = Math.min(310, safeRight - safeLeft);
    portal.style.width = `${tipW}px`;
    const tipRect = portal.getBoundingClientRect();
    const tipH = tipRect.height || 170;

    const spaceAbove = itemRect.top - safeTop;
    const spaceBelow = safeBottom - itemRect.bottom;

    let placement = 'top';
    let top = itemRect.top - tipH - 12;
    if (spaceAbove < tipH + 14 && spaceBelow > spaceAbove) {
      placement = 'bottom';
      top = itemRect.bottom + 12;
    }

    // Clamp vertical position inside safe viewport band
    top = Math.max(safeTop, Math.min(safeBottom - tipH, top));

    const itemCenterX = itemRect.left + itemRect.width * 0.5;
    let left = itemCenterX - tipW * 0.5;
    left = Math.max(safeLeft, Math.min(safeRight - tipW, left));

    const arrowX = Math.max(20, Math.min(tipW - 20, itemCenterX - left));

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
    };
    if (immediate) doHide();
    else hideTimer = setTimeout(doHide, 140);
  }

  portal.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  portal.addEventListener('pointerleave', () => {
    if (!pinnedByClick && !isCoarsePointer()) hidePortal(false);
  });

  window.addEventListener('scroll', () => {
    if (activeItem) positionPortal();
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
    item.className = 'tech-item';
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-describedby', tooltipId);
    item.style.setProperty('--tech-delay', `${Math.min(index * 45, 270)}ms`);

    // Keep sr-only inline description for accessibility while portal handles visual floating display
    item.innerHTML = `
      <span class="tech-logo"><img src="${technology.logo}" alt="" loading="lazy" decoding="async"></span>
      <strong>${technology.name}</strong>
      <span class="tech-tooltip-sr" id="${tooltipId}">${technology.name}: ${technology.application} Applied in ${technology.projects.join(', ')}.</span>
    `;

    item.addEventListener('pointerenter', () => {
      if (!isCoarsePointer() && !pinnedByClick) {
        showPortal(item, technology, catMeta, false);
      }
    });
    item.addEventListener('pointerleave', () => {
      if (!isCoarsePointer() && !pinnedByClick) {
        hidePortal(false);
      }
    });
    item.addEventListener('focus', () => {
      showPortal(item, technology, catMeta, false);
    });
    item.addEventListener('blur', (e) => {
      if (!portal.contains(e.relatedTarget) && !pinnedByClick) {
        hidePortal(false);
      }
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

  categories.forEach((category, categoryIndex) => {
    const module = document.createElement('section');
    const categoryTechnologies = technologies.filter(technology => technology.category === category.id);
    module.className = `tech-module tech-module-${category.id} reveal`;
    module.dataset.techCategory = category.id;
    module.style.setProperty('--module-delay', `${categoryIndex * 70}ms`);
    module.innerHTML = `<header class="tech-module-head"><div><span>${category.code}</span><h3>${category.label}</h3></div><b>${String(categoryTechnologies.length).padStart(2, '0')} tools</b></header><div class="tech-list"></div>`;
    const list = module.querySelector('.tech-list');
    categoryTechnologies.forEach((technology, index) => list.appendChild(createTechnology(technology, index, category)));
    grid.appendChild(module);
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
      // Separate label and count if present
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
