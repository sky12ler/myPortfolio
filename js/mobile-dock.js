/*
 * SKYLER Persistent Mobile Navigation Dock (UI Moments #05 inspired)
 * -----------------------------------------------------------------------------
 * Replaces the disappearing hamburger menu on mobile/tablet (<= 950px) with
 * a persistent floating bottom dock: Home, About, Work, More.
 * Works on both home.html and project detail pages (work/<slug>/index.html).
 */
(() => {
  const isDetail = !!document.body.dataset.projectSlug;
  const base = isDetail ? '../../home.html' : '';
  const rootPrefix = isDetail ? '../../' : '';

  const DOCK_ITEMS = [
    {
      id: 'top',
      label: 'Home',
      href: `${base}#top`,
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/></svg>'
    },
    {
      id: 'about',
      label: 'About',
      href: `${base}#about`,
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>'
    },
    {
      id: 'work',
      label: 'Work',
      href: `${base}#work`,
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="4" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>'
    },
    {
      id: 'more',
      label: 'More',
      button: true,
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>'
    }
  ];

  const MORE_LINKS = [
    { id: 'experience', label: 'Experience', href: `${base}#experience` },
    { id: 'stack', label: 'Tech Stack', href: `${base}#stack` },
    { id: 'leadership', label: 'Leadership', href: `${base}#leadership` },
    { id: 'achievements', label: 'Achievements', href: `${base}#achievements` },
    { id: 'contact', label: 'Contact', href: `${base}#contact` },
    { id: 'cv', label: 'Résumé (PDF)', href: `${rootPrefix}assets/latest cv/Hii Zi Wei CV.pdf`, external: true }
  ];

  // Build DOM
  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-more-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  const panel = document.createElement('nav');
  panel.className = 'mobile-more-panel';
  panel.id = 'mobile-more-panel';
  panel.setAttribute('aria-label', 'More sections');
  panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML = MORE_LINKS.map(item =>
    `<a href="${item.href}" data-more-id="${item.id}"${item.external ? ' target="_blank" rel="noopener"' : ''}><span>${item.label}</span><span aria-hidden="true">↗</span></a>`
  ).join('');

  const dock = document.createElement('nav');
  dock.className = 'mobile-dock';
  dock.setAttribute('aria-label', 'Mobile navigation');
  dock.innerHTML = `<span class="dock-indicator" aria-hidden="true"></span>` + DOCK_ITEMS.map((item, idx) =>
    item.button
      ? `<button type="button" class="dock-item" data-dock-id="${item.id}" data-dock-index="${idx}" aria-expanded="false" aria-controls="mobile-more-panel">${item.icon}<span>${item.label}</span></button>`
      : `<a class="dock-item" href="${item.href}" data-dock-id="${item.id}" data-dock-index="${idx}">${item.icon}<span>${item.label}</span></a>`
  ).join('');

  document.body.append(backdrop, panel, dock);

  const indicator = dock.querySelector('.dock-indicator');
  const items = [...dock.querySelectorAll('.dock-item')];
  const moreBtn = dock.querySelector('[data-dock-id="more"]');
  let activeId = isDetail ? 'work' : 'top';
  let moreOpen = false;

  function setActive(id) {
    activeId = id;
    const isMoreSection = MORE_LINKS.some(l => l.id === id);
    const dockTarget = isMoreSection ? 'more' : id;
    let idx = items.findIndex(el => el.dataset.dockId === dockTarget);
    if (idx < 0) idx = 0;

    items.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    if (indicator) indicator.style.transform = `translateX(${idx * 100}%)`;

    panel.querySelectorAll('a').forEach(a => a.classList.toggle('is-active', a.dataset.moreId === id));
  }

  function toggleMore(force) {
    moreOpen = typeof force === 'boolean' ? force : !moreOpen;
    panel.classList.toggle('is-open', moreOpen);
    backdrop.classList.toggle('is-open', moreOpen);
    panel.setAttribute('aria-hidden', String(!moreOpen));
    moreBtn?.setAttribute('aria-expanded', String(moreOpen));
    if (moreOpen) {
      panel.querySelector('a')?.focus({ preventScroll: true });
    }
  }

  moreBtn?.addEventListener('click', () => toggleMore());
  backdrop.addEventListener('click', () => toggleMore(false));
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMore(false)));
  dock.querySelectorAll('a.dock-item').forEach(a => {
    a.addEventListener('click', () => {
      toggleMore(false);
      setActive(a.dataset.dockId);
    });
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && moreOpen) {
      toggleMore(false);
      moreBtn?.focus();
    }
  });

  // Track active section on home.html
  if (!isDetail) {
    const sections = [...document.querySelectorAll('main section[id]')];
    if (sections.length) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      }, { rootMargin: '-38% 0px -52% 0px' });
      sections.forEach(s => io.observe(s));
    }
  }

  setActive(activeId);
})();
