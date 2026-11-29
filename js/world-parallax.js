/*
 * SKYLER Scroll-Driven Full-Bleed Immersive World Engine ("A Journey of Curiosity")
 * -----------------------------------------------------------------------------
 *  THE ENVIRONMENT IS THE BACKGROUND. THE CARD IS AN OBJECT INSIDE THE ENVIRONMENT.
 *  THE CAT IS A CHARACTER LIVING INSIDE THE ENVIRONMENT.
 *
 *  Uses the 18 text-free scene illustrations from SKYLER_Background_Upgrade_Pack:
 *    assets/worlds/{scene}/{dark,light}/background/scene.webp
 *  Mounted as an independent full-bleed background layer (.scene-environment)
 *  behind every section on home.html and every work/* project detail page.
 *  Contains ZERO environment preview cards, postcards, or thumbnails.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMQ = window.matchMedia('(max-width: 820px)');

  const isDetailPage = () => !!document.body.dataset.projectSlug || /\/work\/[^/]+\//i.test(window.location.pathname);
  const basePrefix = () => (isDetailPage() ? '../../' : '');
  const getTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

  // Authoritative scene-to-asset mapping (from BACKGROUND-MANIFEST.json)
  // Native aspect ratios: 'wide' = 553x310 (16:9), 'pano' = 553x149 (~3.7:1)
  const WORLD_ASSETS = {
    'home-sky': {
      dark:  { path: 'assets/worlds/home-sky/dark/background/scene.webp', width: 553, height: 310, aspect: 'wide', focus: 'center 38%', mobileFocus: '62% 35%' },
      light: { path: 'assets/worlds/home-sky/light/background/scene.webp', width: 553, height: 151, aspect: 'pano', focus: 'center 45%', mobileFocus: 'center 42%' }
    },
    'cat-cafe': {
      dark:  { path: 'assets/worlds/cat-cafe/dark/background/scene.webp', width: 553, height: 310, aspect: 'wide', focus: 'center 52%', mobileFocus: '38% 50%' },
      light: { path: 'assets/worlds/cat-cafe/light/background/scene.webp', width: 553, height: 151, aspect: 'pano', focus: 'center 50%', mobileFocus: '42% 50%' }
    },
    'study-room': {
      dark:  { path: 'assets/worlds/study-room/dark/background/scene.webp', width: 554, height: 310, aspect: 'wide', focus: 'center 55%', mobileFocus: '65% 55%' },
      light: { path: 'assets/worlds/study-room/light/background/scene.webp', width: 554, height: 151, aspect: 'pano', focus: 'center 55%', mobileFocus: '62% 52%' }
    },
    'cloud-explorer': {
      dark:  { path: 'assets/worlds/cloud-explorer/dark/background/scene.webp', width: 553, height: 149, aspect: 'pano', focus: 'center 50%', mobileFocus: 'center 50%' },
      light: { path: 'assets/worlds/cloud-explorer/light/background/scene.webp', width: 553, height: 309, aspect: 'wide', focus: 'center 48%', mobileFocus: 'center 48%' }
    },
    'engineering-lab': {
      dark:  { path: 'assets/worlds/engineering-lab/dark/background/scene.webp', width: 553, height: 309, aspect: 'wide', focus: 'center 50%', mobileFocus: '54% 50%' },
      light: { path: 'assets/worlds/engineering-lab/light/background/scene.webp', width: 553, height: 149, aspect: 'pano', focus: 'center 50%', mobileFocus: '52% 50%' }
    },
    'leadership-memory-gallery': {
      dark:  { path: 'assets/worlds/leadership-memory-gallery/dark/background/scene.webp', width: 554, height: 309, aspect: 'wide', focus: 'center 45%', mobileFocus: 'center 45%' },
      light: { path: 'assets/worlds/leadership-memory-gallery/light/background/scene.webp', width: 554, height: 149, aspect: 'pano', focus: 'center 45%', mobileFocus: 'center 45%' }
    },
    'achievement-milestone-trail': {
      dark:  { path: 'assets/worlds/achievement-milestone-trail/dark/background/scene.webp', width: 553, height: 148, aspect: 'pano', focus: 'center 50%', mobileFocus: 'center 50%' },
      light: { path: 'assets/worlds/achievement-milestone-trail/light/background/scene.webp', width: 553, height: 310, aspect: 'wide', focus: 'center 52%', mobileFocus: 'center 52%' }
    },
    'academy': {
      dark:  { path: 'assets/worlds/academy/dark/background/scene.webp', width: 553, height: 148, aspect: 'pano', focus: 'center 50%', mobileFocus: 'center 50%' },
      light: { path: 'assets/worlds/academy/light/background/scene.webp', width: 553, height: 310, aspect: 'wide', focus: 'center 50%', mobileFocus: '55% 50%' }
    },
    'contact-horizon': {
      dark:  { path: 'assets/worlds/contact-horizon/dark/background/scene.webp', width: 554, height: 148, aspect: 'pano', focus: 'center 55%', mobileFocus: '35% 55%' },
      light: { path: 'assets/worlds/contact-horizon/light/background/scene.webp', width: 554, height: 310, aspect: 'wide', focus: 'center 55%', mobileFocus: '38% 55%' }
    }
  };

  function getSceneSpec(worldKey, theme = getTheme()) {
    const entry = WORLD_ASSETS[worldKey] || WORLD_ASSETS['home-sky'];
    const spec = entry[theme] || entry.dark;
    const resolvedUrl = new URL(`${basePrefix()}${spec.path}`, document.baseURI).href;
    return { ...spec, url: resolvedUrl };
  }

  function getPropUrl(file) {
    return new URL(`${basePrefix()}assets/worlds/shared/decorations/${file}`, document.baseURI).href;
  }

  function applyEnvLayerSpec(envEl, worldKey, theme = getTheme()) {
    const spec = getSceneSpec(worldKey, theme);
    envEl.dataset.world = worldKey;
    envEl.dataset.aspect = spec.aspect;
    envEl.style.setProperty('--scene-image', `url("${spec.url}")`);
    envEl.style.setProperty('--scene-focus', mobileMQ.matches ? spec.mobileFocus : spec.focus);
  }

  // Project Detail Pages: full-bleed project environment background
  const match = window.location.pathname.match(/\/work\/([^/]+)\//i);
  if (match && match[1]) {
    document.body.dataset.projectWorld = match[1].toLowerCase();
  }

  if (isDetailPage()) {
    const slug = (document.body.dataset.projectWorld || '').toLowerCase();
    let worldFolder = 'cloud-explorer';
    if (slug.includes('workflow') || slug.includes('token') || slug.includes('aquashift') || slug.includes('amd')) {
      worldFolder = 'engineering-lab';
    } else if (slug.includes('edubridge') || slug.includes('leave') || slug.includes('promotion')) {
      worldFolder = 'study-room';
    } else if (slug.includes('nypd') || slug.includes('salary') || slug.includes('llm')) {
      worldFolder = 'academy';
    }

    // Remove any legacy preview cards
    document.querySelectorAll('.world-scene-postcard, .world-detail-backdrop').forEach((el) => el.remove());

    const detailHost = document.querySelector('.project-detail') || document.body;
    if (!document.querySelector('.scene-environment.is-detail-env')) {
      const env = document.createElement('div');
      env.className = `scene-environment is-detail-env is-scene-${worldFolder}`;
      env.setAttribute('aria-hidden', 'true');
      env.innerHTML = `
        <div class="scene-environment__sticky">
          <div class="scene-environment__backdrop"></div>
          <div class="scene-environment__art"></div>
          <div class="scene-environment__scrim"></div>
        </div>
      `;
      applyEnvLayerSpec(env, worldFolder);
      detailHost.prepend(env);
    }

    const refreshDetailEnv = () => {
      document.querySelectorAll('.scene-environment[data-world]').forEach((el) => {
        applyEnvLayerSpec(el, el.dataset.world);
      });
    };
    window.addEventListener('theme:change', refreshDetailEnv);
    window.addEventListener('resize', refreshDetailEnv, { passive: true });
    return;
  }

  // Homepage 9 Full-Bleed Environments
  // Note: Scene 07 (academy / Little Academy) is mounted as the full-bleed background of the
  // Credentials & Academic Recognition block (.achievement-panel-viewport) so all 9 scenes
  // appear as distinct full-width illustrated environments along the vertical journey.
  const SCENES = [
    {
      selector: '#top',
      id: 'top',
      world: 'home-sky',
      sticky: false,
      bridgeType: 'clouds-to-cafe',
      props: [
        { file: 'moon-cloud.webp', cls: 'prop-gutter-right-mid', depth: 0.22 },
        { file: 'cloud.webp', cls: 'prop-gutter-left-low', depth: 0.32 }
      ]
    },
    {
      selector: '#about',
      id: 'about',
      world: 'cat-cafe',
      sticky: true,
      bridgeType: 'steam-to-study',
      props: [
        { file: 'coffee-cup.webp', cls: 'prop-gutter-left-low', depth: 0.25 },
        { file: 'paw.webp', cls: 'prop-gutter-right-low', depth: 0.15 }
      ]
    },
    {
      selector: '#work',
      id: 'work',
      world: 'cloud-explorer',
      sticky: true,
      bridgeType: 'clouds-to-lab',
      props: [
        { file: 'cloud.webp', cls: 'prop-gutter-left-mid', depth: 0.28 },
        { file: 'paper-airplane.webp', cls: 'prop-gutter-right-low', depth: 0.35 }
      ]
    },
    {
      selector: '#experience',
      id: 'experience',
      world: 'engineering-lab',
      sticky: false,
      bridgeType: 'lab-to-study',
      props: [
        { file: 'open-book.webp', cls: 'prop-gutter-left-low', depth: 0.22 },
        { file: 'lantern.webp', cls: 'prop-gutter-right-mid', depth: 0.26 }
      ]
    },
    {
      selector: '#stack',
      id: 'stack',
      world: 'study-room',
      sticky: true,
      bridgeType: 'study-to-gallery',
      props: [
        { file: 'cat-bed.webp', cls: 'prop-gutter-left-low', depth: 0.22 },
        { file: 'books.webp', cls: 'prop-gutter-right-low', depth: 0.28 }
      ]
    },
    {
      selector: '#leadership',
      id: 'leadership',
      world: 'leadership-memory-gallery',
      sticky: false,
      bridgeType: 'lights-to-trail',
      props: [
        { file: 'plant.webp', cls: 'prop-gutter-left-low', depth: 0.2 },
        { file: 'paw.webp', cls: 'prop-gutter-right-low', depth: 0.16 }
      ]
    },
    {
      selector: '#achievements',
      id: 'achievements',
      world: 'achievement-milestone-trail',
      sticky: true,
      bridgeType: 'trail-to-academy',
      props: [
        { file: 'star-trophy.webp', cls: 'prop-gutter-right-low', depth: 0.25 },
        { file: 'stars.webp', cls: 'prop-gutter-left-mid', depth: 0.18 }
      ]
    },
    {
      selector: '#achievements .achievement-panel-viewport',
      id: 'education-academy',
      world: 'academy',
      sticky: false,
      bridgeType: '',
      props: [
        { file: 'books.webp', cls: 'prop-gutter-right-low', depth: 0.22 }
      ]
    },
    {
      selector: '#contact',
      id: 'contact',
      world: 'contact-horizon',
      sticky: false,
      bridgeType: '',
      props: [
        { file: 'mailbox.webp', cls: 'prop-gutter-left-low', depth: 0.24 },
        { file: 'paper-airplane.webp', cls: 'prop-gutter-right-mid', depth: 0.32 }
      ]
    }
  ];

  // Clean up any older preview cards or layers
  document.querySelectorAll('.world-mg, .world-scene-layer, .world-scene-postcard, .world-academy-vignette').forEach((el) => el.remove());

  const trackedScenes = [];

  SCENES.forEach((scene) => {
    const host = document.querySelector(scene.selector);
    if (!host) return;
    host.classList.add('scene-host');

    const env = document.createElement('div');
    env.className = `scene-environment is-scene-${scene.world}${scene.sticky ? ' is-sticky-env' : ' is-fitted-env'}`;
    env.setAttribute('aria-hidden', 'true');

    const propsHTML = scene.props
      .map(
        (p) =>
          `<img class="world-prop ${p.cls}" data-depth="${p.depth}" src="${getPropUrl(p.file)}" alt="" loading="lazy" decoding="async">`
      )
      .join('');

    const bridgeHTML = scene.bridgeType
      ? `<div class="world-scene-bridge is-bridge-${scene.bridgeType}">
           <svg class="world-bridge-svg" viewBox="0 0 1440 84" preserveAspectRatio="none">
             <path class="wb-wave-back" d="M0,42 C320,82 640,6 960,42 C1180,68 1320,24 1440,38 L1440,84 L0,84 Z"/>
             <path class="wb-wave-front" d="M0,56 C360,18 720,78 1080,46 C1260,30 1360,56 1440,50 L1440,84 L0,84 Z"/>
           </svg>
         </div>`
      : '';

    env.innerHTML = `
      <div class="scene-environment__sticky">
        <div class="scene-environment__backdrop"></div>
        <div class="scene-environment__art"></div>
        <div class="scene-environment__scrim"></div>
      </div>
      <div class="world-props-stage">${propsHTML}</div>
      ${bridgeHTML}
    `;

    applyEnvLayerSpec(env, scene.world);
    host.prepend(env);
    trackedScenes.push({ scene, host, env, props: Array.from(env.querySelectorAll('.world-prop')) });
  });

  // Leadership interactive companion: make Oreny/Bluey shift toward hovered/selected hanging card
  const leadSection = document.getElementById('leadership');
  if (leadSection) {
    const cards = Array.from(leadSection.querySelectorAll('.leadership-card'));
    cards.forEach((card, idx) => {
      const shiftMascot = () => {
        const stage = leadSection.querySelector('.scene-mascot-stage');
        if (!stage || mobileMQ.matches) return;
        const offset = (idx - 1.5) * 24;
        stage.style.setProperty('--mascot-shift-x', `${offset.toFixed(0)}px`);
      };
      card.addEventListener('mouseenter', shiftMascot);
      card.addEventListener('focusin', shiftMascot);
      card.addEventListener('click', shiftMascot);
    });
  }

  function refreshWorldTheme() {
    const theme = getTheme();
    trackedScenes.forEach(({ scene, env }) => {
      applyEnvLayerSpec(env, scene.world, theme);
    });
  }

  // Preload target theme environment backgrounds when cloud transition prepares
  window.addEventListener('ink:prepare', () => {
    const nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
    Object.keys(WORLD_ASSETS).forEach((worldKey) => {
      const spec = getSceneSpec(worldKey, nextTheme);
      const im = new Image();
      im.src = spec.url;
    });
  });

  SKY.on?.('theme:change', refreshWorldTheme);
  window.addEventListener('theme:change', refreshWorldTheme);

  let rafId = 0;
  function updateScrollWorld() {
    rafId = 0;
    const vh = window.innerHeight || 900;
    const isReduced = reduceMotion.matches;
    const isMob = mobileMQ.matches;
    const parallaxScale = isReduced ? 0 : (isMob ? 0.28 : 0.85);

    trackedScenes.forEach(({ scene, host, env, props }) => {
      const rect = host.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;

      const totalTravel = vh + rect.height;
      const rawP = (vh - rect.top) / Math.max(1, totalTravel);
      const p = Math.max(0, Math.min(1, rawP));
      const centered = (p - 0.5) * 2;

      host.style.setProperty('--scene-p', p.toFixed(3));
      env.style.setProperty('--scene-p', p.toFixed(3));
      env.style.setProperty('--scene-py', `${(-centered * 22 * parallaxScale).toFixed(1)}px`);

      props.forEach((prop, i) => {
        const depth = parseFloat(prop.dataset.depth || '0.25');
        const dy = -centered * 42 * depth * parallaxScale;
        const dx = Math.sin(p * Math.PI * 2 + i) * 8 * depth * parallaxScale;
        prop.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });

      // Scene 02 (#stack Study Room): Oreny/Bluey wakes up from bed -> stretches -> works on laptop!
      if (scene.id === 'stack' && SKY.mascot?.setScenePose) {
        const targetPose = p < 0.36 ? 'sleeping' : (p < 0.62 ? 'stretching' : 'working');
        SKY.mascot.setScenePose('stack', targetPose);
      }

      // Scene 03 (#work Cloud Explorer): Oreny/Bluey airplane glides across the flight route with scroll
      if (scene.id === 'work') {
        const stage = host.querySelector('.scene-mascot-stage');
        if (stage) {
          const flyX = centered * 38 * parallaxScale;
          const flyY = Math.sin(p * Math.PI * 2) * -10 * parallaxScale;
          stage.style.setProperty('--mascot-shift-x', `${flyX.toFixed(1)}px`);
          stage.style.setProperty('--mascot-shift-y', `${flyY.toFixed(1)}px`);
        }
      }
    });
  }

  function onScroll() {
    if (!rafId) rafId = window.requestAnimationFrame(updateScrollWorld);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    refreshWorldTheme();
    onScroll();
  }, { passive: true });
  updateScrollWorld();

  SKY.worldScenes = {
    assets: WORLD_ASSETS,
    getSceneSpec,
    refresh: refreshWorldTheme
  };
})();
