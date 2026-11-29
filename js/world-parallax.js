/* Midground Environmental Illustrations & Scroll-Linked World Parallax
 * Adds restrained, non-obstructing storytelling props to each world scene
 * and subtle slug-specific background patterns on project detail pages. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMQ = window.matchMedia('(max-width: 820px)');

  // Project detail pages: tag body with slug for tailored subtle patterns
  const match = window.location.pathname.match(/\/work\/([^/]+)\//i);
  if (match && match[1]) {
    document.body.dataset.projectWorld = match[1].toLowerCase();
  }

  const SCENES = [
    {
      selector: '#top',
      cls: 'world-mg-sky',
      svg: `<svg viewBox="0 0 320 180" fill="none" stroke="currentColor" stroke-width="1.3">
        <path class="mg-moon" d="M254 34a26 26 0 1 0 28 34 21 21 0 0 1-28-34Z"/>
        <circle cx="88" cy="48" r="2.2" fill="currentColor"/>
        <circle cx="142" cy="28" r="1.6" fill="currentColor"/>
        <circle cx="204" cy="64" r="2" fill="currentColor"/>
        <path d="M88 48 L142 28 L204 64" stroke-dasharray="3 5" opacity="0.5"/>
        <path class="mg-cloud" d="M36 124h68a14 14 0 0 0 0-28 20 20 0 0 0-38-5 15 15 0 0 0-30 33Z"/>
      </svg>`
    },
    {
      selector: '#about',
      cls: 'world-mg-cafe',
      svg: `<svg viewBox="0 0 220 180" fill="none" stroke="currentColor" stroke-width="1.4">
        <path d="M126 96h46a14 14 0 0 1 0 28h-6"/>
        <path d="M126 96v24a20 20 0 0 0 40 0V96Z"/>
        <path d="M118 140h58"/>
        <path d="M138 82c0-7 6-9 6-16M152 80c0-7 6-9 6-16" stroke-linecap="round"/>
      </svg>`
    },
    {
      selector: '#stack',
      cls: 'world-mg-study',
      svg: `<svg viewBox="0 0 220 180" fill="none" stroke="currentColor" stroke-width="1.4">
        <path d="M142 36h32l12 32h-56l12-32Z"/>
        <path d="M158 68v64M132 132h52"/>
        <circle cx="72" cy="54" r="16" stroke-dasharray="4 4"/>
      </svg>`
    },
    {
      selector: '#work',
      cls: 'world-mg-explorer',
      svg: `<svg viewBox="0 0 260 160" fill="none" stroke="currentColor" stroke-width="1.4">
        <path d="M24 114c48-44 114-56 172-40" stroke-dasharray="5 6"/>
        <path d="m196 74 44-16-14 34-10-12-20-6Z"/>
      </svg>`
    },
    {
      selector: '#contact',
      cls: 'world-mg-adventure',
      svg: `<svg viewBox="0 0 260 160" fill="none" stroke="currentColor" stroke-width="1.3">
        <rect x="46" y="44" width="22" height="30" rx="6"/>
        <path d="M57 74v14"/>
        <rect x="184" y="28" width="26" height="36" rx="7"/>
        <path d="M197 64v16"/>
        <path d="M104 112l44-16-14 26-8-10-22 0Z"/>
      </svg>`
    }
  ];

  const layers = [];
  SCENES.forEach((scene) => {
    const host = document.querySelector(scene.selector);
    if (!host || host.querySelector(`.${scene.cls}`)) return;
    const layer = document.createElement('div');
    layer.className = `world-mg ${scene.cls}`;
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = scene.svg;
    host.prepend(layer);
    layers.push({ host, layer });
  });

  if (!layers.length) return;

  let rafId = 0;
  function updateParallax() {
    rafId = 0;
    if (reduceMotion.matches || mobileMQ.matches) {
      layers.forEach(({ layer }) => layer.style.setProperty('--world-py', '0px'));
      return;
    }
    const vh = window.innerHeight || 900;
    layers.forEach(({ host, layer }) => {
      const rect = host.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;
      const centerRatio = ((rect.top + rect.height * 0.5) / vh) - 0.5;
      const offset = Math.max(-26, Math.min(26, -centerRatio * 34));
      layer.style.setProperty('--world-py', `${offset.toFixed(1)}px`);
    });
  }

  function onScroll() {
    if (!rafId) rafId = window.requestAnimationFrame(updateParallax);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateParallax();
})();
