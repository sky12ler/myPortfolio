/*
 * SKYLER Dual-Theme Furry Website Companions ("Oreny" & "Bluey")
 * -----------------------------------------------------------------------------
 *  - Dark Mode ("Midnight Journey"): Oreny — Golden-Orange Furry British Shorthair
 *  - Light Mode ("Daydream Journey"): Bluey — Blue-Grey Furry British Shorthair
 *  Integrates contextual scene-specific poses and lightweight Cat Activity Pills
 *  (with ZERO environment preview thumbnails inside cards!) across all sections
 *  on home.html and all 15 work/* project detail pages.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const root = document.documentElement;
  const cfg = () => (window.SKYLER_PARAMS?.mascot) || {};
  if (cfg().enabled === false) return;

  const HIDE_KEY = 'skyler-mascot-hidden';
  const isDetailPage = () => !!document.body.dataset.projectSlug || /\/work\/[^/]+\//i.test(window.location.pathname);
  const basePrefix = () => (isDetailPage() ? '../../' : '');

  const POSE_FILES = {
    'cloud-sitting': 'poses/cloud-sitting.webp',
    waving: 'poses/waving.webp',
    coffee: 'poses/cafe-drinking-coffee.webp',
    sleeping: 'poses/bed-sleeping.webp',
    stretching: 'poses/stretching.webp',
    working: 'poses/laptop-working.webp',
    thinking: 'poses/engineer.webp',
    airplane: 'poses/airplane-pilot.webp',
    engineer: 'poses/engineer.webp',
    sitting: 'poses/engineer.webp',
    curious: 'poses/gallery-looking-up.webp',
    gallery: 'poses/gallery-looking-up.webp',
    celebrating: 'poses/trophy.webp',
    trophy: 'poses/trophy.webp',
    graduation: 'poses/graduation.webp',
    walking: 'sprites/walking-01.webp'
  };

  function getTheme() {
    return root.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function getCharFolder(theme = getTheme()) {
    return theme === 'light' ? 'bluey' : 'oreny';
  }

  function getCharName(theme = getTheme()) {
    return theme === 'light' ? (cfg().lightName || 'Bluey') : (cfg().darkName || 'Oreny');
  }

  function getPoseUrl(pose = 'cloud-sitting', theme = getTheme()) {
    const file = POSE_FILES[pose] || POSE_FILES['cloud-sitting'];
    return `${basePrefix()}assets/branding/mascot/${getCharFolder(theme)}/${file}`;
  }

  function getWalkFrameUrl(frameIdx = 1, theme = getTheme()) {
    const n = Math.max(1, Math.min(8, frameIdx));
    const pad = String(n).padStart(2, '0');
    return `${basePrefix()}assets/branding/mascot/${getCharFolder(theme)}/sprites/walking-${pad}.webp`;
  }

  function getActivityCopy(pose, theme = getTheme()) {
    const name = getCharName(theme);
    const map = {
      'cloud-sitting': { title: `${name}'s Sky Watch`, sub: 'Resting on a cloud & greeting visitors' },
      coffee:          { title: `${name}'s Coffee Break`, sub: 'Enjoying a warm latte in the Cat Café' },
      sleeping:        { title: 'Nap Time', sub: `${name} is resting in the cozy cat bed` },
      stretching:      { title: 'Waking Up & Stretching', sub: `${name} is getting ready to explore the stack` },
      working:         { title: `${name} at the Laptop`, sub: 'Exploring tools, models & cloud workflows' },
      airplane:        { title: 'Ready for Take-Off', sub: `Captain ${name} flying through Cloud Explorer` },
      engineer:        { title: 'Little Engineer at Work', sub: `${name} inspecting systems in the Engineering Lab` },
      curious:         { title: 'Looking Through Memories', sub: `${name} admiring the hanging leadership cards` },
      graduation:      { title: 'Graduation Day', sub: `${name} celebrating First-Class Honours (3.96 CGPA)` },
      waving:          { title: 'See You on the Next Adventure', sub: `${name} waving from the horizon` }
    };
    return map[pose] || map.waving;
  }

  function getLines(pose, theme = getTheme()) {
    const name = getCharName(theme);
    const lines = {
      'cloud-sitting': [`Hi, I'm ${name}! Welcome to SKYLER's sky!`, `${name} here — scroll down to start our journey!`],
      waving: [`Hi, I'm ${name}! Ready for the next adventure?`, `Thanks for exploring with ${name}!`],
      coffee: [`Welcome to the Cat Café! ${name} is having a warm brew.`, 'Powered by curiosity & cozy espresso.'],
      sleeping: ['Zzz… recharging in the study room…', `Shh… ${name} is dreaming of clean architectures.`],
      stretching: ['Biiiig stretch! Time to build something cool!', `${name} is waking up for coding time!`],
      working: [`${name} is reviewing the tech stack & workflows!`, 'Shipping reliable AI & cloud systems.'],
      airplane: [`Captain ${name} cruising through Cloud Explorer!`, 'Next stop: flagship AI & cloud projects!'],
      engineer: [`Engineer ${name} inspecting the system architecture!`, 'Precision engineering & production workflows.'],
      curious: [`${name} loves these hanging leadership memories!`, 'Click any hanging card to flip & explore events!'],
      celebrating: [`${name} celebrates another competition milestone!`, 'Click any star node to walk the trail with me!'],
      trophy: [`${name} is holding the trophy for this milestone!`, 'From little curiosities to meaningful creations!'],
      graduation: ['CGPA 3.96 / 4.00 — First-Class Honours!', `${name} is proud of Skyler's academic journey!`],
      walking: [`${name} is trotting along the Milestone Trail!`]
    };
    return lines[pose] || lines.waving;
  }

  function catSVG(pose = 'cloud-sitting', theme = getTheme(), frameIdx = 1) {
    const name = getCharName(theme);
    const charId = getCharFolder(theme);
    const src = pose === 'walking' ? getWalkFrameUrl(frameIdx, theme) : getPoseUrl(pose, theme);
    return `<span class="sky-mascot-figure is-${charId} is-pose-${pose}" data-char="${charId}" data-pose="${pose}">
      <img class="sky-mascot-img" src="${src}" alt="${name} (${pose})" decoding="async" draggable="false">
    </span>`;
  }

  let currentPose = 'cloud-sitting';
  let companionBtn = null;
  let companionBubble = null;
  let bubbleTimer = 0;

  function preloadMascotPoses(theme = getTheme()) {
    ['cloud-sitting', 'coffee', 'sleeping', 'stretching', 'working', 'airplane', 'engineer', 'curious', 'trophy', 'graduation', 'waving'].forEach((p) => {
      const img = new Image();
      img.src = getPoseUrl(p, theme);
    });
    for (let i = 1; i <= 8; i++) {
      const img = new Image();
      img.src = getWalkFrameUrl(i, theme);
    }
  }

  function setPose(pose) {
    if (!companionBtn) return;
    currentPose = pose;
    companionBtn.innerHTML = catSVG(pose);
    companionBtn.dataset.pose = pose;
    companionBtn.setAttribute('aria-label', `${getCharName()} the British Shorthair companion (${pose}). Click to interact.`);
  }

  function showReaction(pose = currentPose, targetBtn = companionBtn, targetBubble = companionBubble) {
    if (!targetBtn || !targetBubble) return;
    targetBtn.classList.remove('is-reacting');
    void targetBtn.offsetWidth;
    targetBtn.classList.add('is-reacting');
    const pool = getLines(pose);
    targetBubble.textContent = pool[Math.floor(Math.random() * pool.length)];
    targetBubble.classList.add('is-visible');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => targetBubble?.classList.remove('is-visible'), 2800);
  }

  function updateStageActivityCopy(stage, pose, theme = getTheme()) {
    const actTitle = stage.querySelector('.scene-activity-title');
    const actSub = stage.querySelector('.scene-activity-sub');
    const copy = getActivityCopy(pose, theme);
    if (actTitle) actTitle.textContent = copy.title;
    if (actSub) actSub.textContent = copy.sub;
  }

  function refreshTheme() {
    const theme = getTheme();
    const name = getCharName(theme);
    preloadMascotPoses(theme);
    if (companionBtn) {
      companionBtn.innerHTML = catSVG(currentPose, theme);
      companionBtn.setAttribute('aria-label', `${name} the British Shorthair companion. Click to interact.`);
    }
    document.querySelectorAll('.scene-mascot-stage').forEach((stage) => {
      const pose = stage.dataset.pose || 'waving';
      const btn = stage.querySelector('.scene-mascot-btn');
      if (btn) {
        btn.innerHTML = catSVG(pose, theme);
        btn.setAttribute('aria-label', `${name} (${pose}). Click to interact.`);
      }
      updateStageActivityCopy(stage, pose, theme);
    });
    document.querySelectorAll('.sky-mascot-inline.is-grad').forEach((el) => {
      el.innerHTML = catSVG('graduation', theme);
    });
    document.querySelectorAll('.sky-mascot-inline.is-footer').forEach((el) => {
      el.innerHTML = catSVG('sleeping', theme);
      el.title = `${name} sleeping`;
    });
    const walker = document.querySelector('.at-walker');
    if (walker) {
      const pose = walker.dataset.pose || 'trophy';
      const frame = Number(walker.dataset.frame || 1);
      walker.innerHTML = catSVG(pose, theme, frame);
    }
  }

  function getDetailPagePose() {
    const slug = (document.body.dataset.projectSlug || window.location.pathname).toLowerCase();
    if (slug.includes('vericargo') || slug.includes('logiwise')) return 'airplane';
    if (slug.includes('workflow') || slug.includes('token') || slug.includes('aquashift') || slug.includes('amd')) return 'engineer';
    if (slug.includes('nypd') || slug.includes('salary') || slug.includes('llm')) return 'graduation';
    return 'working';
  }

  function mountGlobalCompanion() {
    if (sessionStorage.getItem(HIDE_KEY) === '1') return;
    const isDetail = isDetailPage();
    const host = isDetail ? document.querySelector('.project-detail') : document.querySelector('.cinematic-hero');
    if (!host || document.querySelector('.sky-mascot-companion')) return;

    const wrap = document.createElement('div');
    wrap.className = isDetail ? 'sky-mascot-companion is-detail' : 'sky-mascot-companion is-hero';

    const bubble = document.createElement('div');
    bubble.className = 'sky-mascot-bubble';
    bubble.setAttribute('aria-live', 'polite');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sky-mascot-btn';
    const initPose = isDetail ? getDetailPagePose() : 'cloud-sitting';
    currentPose = initPose;
    btn.innerHTML = catSVG(initPose);
    btn.dataset.pose = initPose;
    btn.setAttribute('aria-label', `${getCharName()} the British Shorthair companion. Click to interact.`);
    btn.addEventListener('click', () => {
      if (!isDetail && currentPose === 'cloud-sitting') {
        setPose('waving');
        setTimeout(() => setPose('cloud-sitting'), 1800);
      }
      showReaction(currentPose, btn, bubble);
    });

    const hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.className = 'sky-mascot-hide';
    hideBtn.setAttribute('aria-label', `Hide ${getCharName()} companion`);
    hideBtn.title = `Hide companion`;
    hideBtn.textContent = '×';
    hideBtn.addEventListener('click', () => {
      try { sessionStorage.setItem(HIDE_KEY, '1'); } catch {}
      document.querySelectorAll('.sky-mascot-companion, .scene-mascot-stage').forEach((el) => el.remove());
    });

    wrap.append(bubble, btn, hideBtn);
    if (isDetail) {
      const hero = host.querySelector('.detail-hero');
      if (hero) hero.append(wrap);
      else host.prepend(wrap);
    } else {
      host.append(wrap);
    }

    companionBtn = btn;
    companionBubble = bubble;
  }

  // Mount contextual Oreny/Bluey companions inside each scene on home.html with optional
  // playful activity pills (and ZERO environment preview cards!).
  function mountSceneCompanions() {
    if (isDetailPage() || sessionStorage.getItem(HIDE_KEY) === '1') return;

    const SCENE_COMPANIONS = [
      { selector: '#about', id: 'about', scene: 'cat-cafe', pose: 'coffee', prop: 'assets/worlds/shared/decorations/coffee-cup.webp' },
      { selector: '#stack', id: 'stack', scene: 'study-room', pose: 'sleeping', prop: 'assets/worlds/shared/decorations/cat-bed.webp' },
      { selector: '#work', id: 'work', scene: 'cloud-explorer', pose: 'airplane', prop: 'assets/worlds/shared/decorations/cloud.webp' },
      { selector: '#experience', id: 'experience', scene: 'engineering-lab', pose: 'engineer', prop: 'assets/worlds/shared/decorations/open-book.webp' },
      { selector: '#leadership', id: 'leadership', scene: 'memory-gallery', pose: 'curious', prop: 'assets/worlds/shared/decorations/plant.webp' },
      { selector: '#achievements .achievement-panel-viewport', id: 'education-academy', scene: 'academy', pose: 'graduation', prop: 'assets/worlds/shared/decorations/books.webp' },
      { selector: '#contact', id: 'contact', scene: 'contact-horizon', pose: 'waving', prop: 'assets/worlds/shared/decorations/mailbox.webp' }
    ];

    SCENE_COMPANIONS.forEach((cfgItem) => {
      const host = document.querySelector(cfgItem.selector);
      if (!host || host.querySelector(':scope > .scene-mascot-stage')) return;

      const stage = document.createElement('div');
      stage.className = `scene-mascot-stage is-scene-${cfgItem.scene}`;
      stage.dataset.scene = cfgItem.scene;
      stage.dataset.pose = cfgItem.pose;

      const copy = getActivityCopy(cfgItem.pose);
      const activity = document.createElement('div');
      activity.className = 'scene-mascot-activity';
      activity.innerHTML = `
        <span class="scene-activity-kicker">🐾 Companion Activity</span>
        <strong class="scene-activity-title">${copy.title}</strong>
        <span class="scene-activity-sub">${copy.sub}</span>
      `;

      const propImg = document.createElement('img');
      propImg.className = 'scene-mascot-prop';
      propImg.src = `${basePrefix()}${cfgItem.prop}`;
      propImg.alt = '';
      propImg.loading = 'lazy';
      propImg.decoding = 'async';

      const bubble = document.createElement('div');
      bubble.className = 'sky-mascot-bubble scene-mascot-bubble';
      bubble.setAttribute('aria-live', 'polite');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-mascot-btn';
      btn.setAttribute('aria-label', `${getCharName()} (${copy.title}). Click to interact.`);
      btn.innerHTML = catSVG(cfgItem.pose);
      btn.addEventListener('click', () => showReaction(stage.dataset.pose || cfgItem.pose, btn, bubble));

      stage.append(bubble, activity, propImg, btn);

      const head = host.querySelector(':scope > .section-head');
      if (head) {
        head.after(stage);
      } else if (cfgItem.id === 'about') {
        const story = host.querySelector('.about-story');
        if (story) story.appendChild(stage);
        else host.appendChild(stage);
      } else if (cfgItem.id === 'experience') {
        const expLeft = host.querySelector('.experience-grid > div:first-child');
        if (expLeft) expLeft.appendChild(stage);
        else host.appendChild(stage);
      } else if (cfgItem.id === 'education-academy') {
        const credPanel = host.querySelector('.credentials-panel') || host;
        credPanel.prepend(stage);
      } else {
        host.appendChild(stage);
      }
    });
  }

  function mountInlineMascots() {
    const cgpaBar = document.querySelector('.cgpa-transcript-bar');
    if (cgpaBar && !cgpaBar.querySelector('.sky-mascot-inline')) {
      const m = document.createElement('span');
      m.className = 'sky-mascot-inline is-grad';
      m.setAttribute('aria-hidden', 'true');
      m.innerHTML = catSVG('graduation');
      cgpaBar.prepend(m);
    }
    const footer = document.querySelector('footer');
    if (footer && !footer.querySelector('.sky-mascot-inline')) {
      const m = document.createElement('span');
      m.className = 'sky-mascot-inline is-footer';
      m.title = `${getCharName()} sleeping`;
      m.setAttribute('aria-hidden', 'true');
      m.innerHTML = catSVG('sleeping');
      footer.append(m);
    }
  }

  function setScenePose(sceneId, nextPose) {
    const stage = document.querySelector(`#${sceneId} .scene-mascot-stage`);
    if (!stage || !stage.dataset.pose || stage.dataset.pose === nextPose) return;
    stage.dataset.pose = nextPose;
    const btn = stage.querySelector('.scene-mascot-btn');
    if (btn) btn.innerHTML = catSVG(nextPose);
    updateStageActivityCopy(stage, nextPose);
  }

  SKY.mascot = {
    catSVG,
    setPose,
    setScenePose,
    getTheme,
    getCharName,
    getCharFolder,
    getPoseUrl,
    getWalkFrameUrl,
    refreshTheme,
    showReaction,
    mountGlobalCompanion,
    mountSceneCompanions,
    mountInlineMascots
  };

  SKY.on?.('theme:change', refreshTheme);
  if (typeof MutationObserver !== 'undefined') {
    let lastObservedTheme = getTheme();
    const themeObs = new MutationObserver(() => {
      const next = getTheme();
      if (next !== lastObservedTheme) {
        lastObservedTheme = next;
        refreshTheme();
      }
    });
    themeObs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
  window.addEventListener('ink:prepare', () => {
    const nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
    preloadMascotPoses(nextTheme);
  });

  const init = () => {
    preloadMascotPoses(getTheme());
    mountInlineMascots();
    mountSceneCompanions();
    refreshTheme();
    if (isDetailPage()) mountGlobalCompanion();
    else if (SKY.whenReady) SKY.whenReady().then(mountGlobalCompanion);
    else mountGlobalCompanion();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
