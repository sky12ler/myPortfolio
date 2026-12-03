/*
 * SKYLER Dual-Theme Furry Website Companions ("Oreny" & "Bluey") + Sleeping Cat Hammock Scrollbar
 * -----------------------------------------------------------------------------------------------
 *  - Dark Mode ("Midnight Journey"): Oreny — Golden-Orange Furry British Shorthair
 *  - Light Mode ("Daydream Journey"): Bluey — Blue-Grey Furry British Shorthair
 *  Integrates:
 *    1. High-resolution character artwork from assets/SKYLER_Character_Interaction_Upgrade/
 *    2. Visible collar-anchored Pet Name Tags ("Oreny" golden tag / "Bluey" silver-blue tag)
 *    3. Context-specific multi-frame & layered animations per section (paused when off-screen,
 *       respecting prefers-reduced-motion)
 *    4. Global Sleeping Cat Hammock Scrollbar indicator with attached suspension ropes,
 *       velocity-responsive pendulum sway, smooth spring settling, and proportional drag-to-scroll.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const root = document.documentElement;
  const cfg = () => (window.SKYLER_PARAMS?.mascot) || {};
  if (cfg().enabled === false) return;

  const HIDE_KEY = 'skyler-mascot-hidden';
  const isDetailPage = () => !!document.body.dataset.projectSlug || /\/work\/[^/]+\//i.test(window.location.pathname);
  const basePrefix = () => (isDetailPage() ? '../../' : '');
  const UPGRADE_DIR = 'assets/SKYLER_Character_Interaction_Upgrade';

  const POSE_FILES = {
    'cloud-sitting': 'reference/hero.webp',
    hero: 'reference/hero.webp',
    idle: 'poses/idle.webp',
    waving: 'poses/waving.webp',
    coffee: 'poses/cafe-drinking-coffee.webp',
    sleeping: 'poses/bed-sleeping.webp',
    stretching: 'poses/stretching.webp',
    working: 'poses/laptop-working.webp',
    thinking: 'poses/laptop-working.webp',
    airplane: 'poses/airplane-pilot.webp',
    engineer: 'poses/laptop-working.webp',
    sitting: 'poses/idle.webp',
    curious: 'poses/waving.webp',
    gallery: 'poses/waving.webp',
    celebrating: 'poses/trophy.webp',
    trophy: 'poses/trophy.webp',
    graduation: 'poses/graduation.webp',
    walking: 'walking/walk-01.webp'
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
    return `${basePrefix()}${UPGRADE_DIR}/${getCharFolder(theme)}/${file}`;
  }

  function getWalkFrameUrl(frameIdx = 1, theme = getTheme()) {
    const n = Math.max(1, Math.min(8, frameIdx));
    const pad = String(n).padStart(2, '0');
    return `${basePrefix()}${UPGRADE_DIR}/${getCharFolder(theme)}/walking/walk-${pad}.webp`;
  }

  function getWaveFrameUrl(frameIdx = 1, theme = getTheme()) {
    const n = Math.max(1, Math.min(5, frameIdx));
    const pad = String(n).padStart(2, '0');
    return `${basePrefix()}${UPGRADE_DIR}/${getCharFolder(theme)}/animations/wave-${pad}.webp`;
  }

  function getStretchFrameUrl(frameIdx = 1, theme = getTheme()) {
    const n = Math.max(1, Math.min(3, frameIdx));
    const pad = String(n).padStart(2, '0');
    return `${basePrefix()}${UPGRADE_DIR}/${getCharFolder(theme)}/animations/stretch-${pad}.webp`;
  }

  function getSleepFrameUrl(frameIdx = 1, theme = getTheme()) {
    const n = Math.max(1, Math.min(3, frameIdx));
    const pad = String(n).padStart(2, '0');
    return `${basePrefix()}${UPGRADE_DIR}/${getCharFolder(theme)}/sleeping/sleep-${pad}.webp`;
  }

  function getHammockUrl(theme = getTheme()) {
    const sub = theme === 'light' ? 'light/sleeping-bluey.webp' : 'dark/sleeping-oreny.webp';
    return `${basePrefix()}${UPGRADE_DIR}/hammock/${sub}`;
  }

  function getActivityCopy(pose, theme = getTheme()) {
    const name = getCharName(theme);
    const map = {
      'cloud-sitting': { title: `${name}'s Sky Watch`, sub: 'Greeting visitors in the sky' },
      coffee:          { title: `${name}'s Coffee Break`, sub: 'Sipping a warm latte in the Cat Café' },
      sleeping:        { title: 'Cozy Study Nap', sub: `${name} resting & recharging in the Study Room` },
      stretching:      { title: 'Waking Up & Stretching', sub: `${name} stretching before exploring the stack` },
      working:         { title: `${name} at the Laptop`, sub: 'Exploring tools, models & cloud workflows' },
      airplane:        { title: 'Ready for Take-Off', sub: `Captain ${name} flying through Cloud Explorer` },
      engineer:        { title: 'Little Engineer at Work', sub: `${name} coding workflows in the Engineering Lab` },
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
      coffee: [`Welcome to the Cat Café! ${name} is having a warm brew.`, 'Click the mechanical scoreboards above to flip the scores!'],
      sleeping: ['Zzz… recharging in the study room…', `Shh… ${name} is dreaming of clean architectures.`],
      stretching: ['Biiiig stretch! Time to build something cool!', `${name} is waking up for coding time!`],
      working: [`${name} is reviewing the tech stack & workflows!`, 'Click any rainbow soap bubble to filter tools!'],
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

  function buildPoseFxHTML(pose) {
    if (pose === 'coffee') {
      return `<span class="mascot-fx mascot-fx-steam" aria-hidden="true"><i></i><i></i><i></i></span>`;
    }
    if (pose === 'airplane') {
      return `
        <span class="mascot-fx mascot-fx-propeller" aria-hidden="true"></span>
        <span class="mascot-fx mascot-fx-clouds" aria-hidden="true"><i></i><i></i></span>`;
    }
    if (pose === 'sleeping') {
      return `<span class="mascot-fx mascot-fx-zzz" aria-hidden="true"><i>z</i><i>Z</i><i>Z</i></span>`;
    }
    if (pose === 'engineer' || pose === 'working') {
      return `<span class="mascot-fx mascot-fx-code" aria-hidden="true">&lt;/&gt;</span>`;
    }
    if (pose === 'graduation') {
      return `<span class="mascot-fx mascot-fx-sparkle" aria-hidden="true">✦</span>`;
    }
    return '';
  }

  function buildNameTagHTML(name, charId, pose) {
    return `
      <span class="sky-pet-nametag is-${charId}" data-tag-pose="${pose}" aria-hidden="true">
        <i class="spn-collar-ring"></i>
        <span class="spn-plate">
          <i class="spn-paw"></i>
          <b class="spn-name">${name}</b>
        </span>
      </span>`;
  }

  function catSVG(pose = 'cloud-sitting', theme = getTheme(), frameIdx = 1) {
    const name = getCharName(theme);
    const charId = getCharFolder(theme);
    const src = pose === 'walking' ? getWalkFrameUrl(frameIdx, theme) : getPoseUrl(pose, theme);
    const fxHTML = buildPoseFxHTML(pose);
    const tagHTML = buildNameTagHTML(name, charId, pose);
    return `<span class="sky-mascot-figure is-${charId} is-pose-${pose}" data-char="${charId}" data-pose="${pose}">
      <img class="sky-mascot-img" src="${src}" alt="${name} (${pose})" decoding="async" draggable="false">
      ${fxHTML}
      ${tagHTML}
    </span>`;
  }

  let currentPose = 'cloud-sitting';
  let companionBtn = null;
  let companionBubble = null;
  let bubbleTimer = 0;

  function preloadMascotPoses(theme = getTheme()) {
    ['cloud-sitting', 'idle', 'coffee', 'sleeping', 'stretching', 'working', 'airplane', 'trophy', 'graduation', 'waving'].forEach((p) => {
      const img = new Image();
      img.src = getPoseUrl(p, theme);
    });
    for (let i = 1; i <= 8; i++) {
      const img = new Image();
      img.src = getWalkFrameUrl(i, theme);
    }
    for (let i = 1; i <= 5; i++) {
      const img = new Image();
      img.src = getWaveFrameUrl(i, theme);
    }
    const hImg = new Image();
    hImg.src = getHammockUrl(theme);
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
    bubbleTimer = setTimeout(() => targetBubble?.classList.remove('is-visible'), 2900);
  }

  function updateStageActivityCopy(stage, pose, theme = getTheme()) {
    const actTitle = stage.querySelector('.scene-activity-title');
    const actSub = stage.querySelector('.scene-activity-sub');
    const copy = getActivityCopy(pose, theme);
    if (actTitle) actTitle.textContent = copy.title;
    if (actSub) actSub.textContent = copy.sub;
  }

  // Play a short multi-frame sprite sequence inside a button's .sky-mascot-img, then restore resting pose
  function playFrameSequence(btnEl, frameUrls, frameIntervalMs = 135, onDone = null) {
    if (!btnEl || SKY.flags?.reduced) {
      if (onDone) onDone();
      return;
    }
    const img = btnEl.querySelector('.sky-mascot-img');
    if (!img || btnEl.dataset.seqPlaying === '1') return;
    const origSrc = img.getAttribute('src');
    btnEl.dataset.seqPlaying = '1';
    let idx = 0;
    const step = () => {
      if (!img.isConnected) {
        btnEl.dataset.seqPlaying = '0';
        return;
      }
      if (idx < frameUrls.length) {
        img.src = frameUrls[idx++];
        setTimeout(step, frameIntervalMs);
      } else {
        btnEl.dataset.seqPlaying = '0';
        if (onDone) onDone();
        else img.src = origSrc;
      }
    };
    step();
  }

  function refreshTheme() {
    const theme = getTheme();
    const name = getCharName(theme);
    preloadMascotPoses(theme);
    if (companionBtn) {
      companionBtn.dataset.seqPlaying = '0';
      companionBtn.innerHTML = catSVG(currentPose, theme);
      companionBtn.setAttribute('aria-label', `${name} the British Shorthair companion. Click to interact.`);
    }
    document.querySelectorAll('.scene-mascot-stage').forEach((stage) => {
      const pose = stage.dataset.pose || 'waving';
      const btn = stage.querySelector('.scene-mascot-btn');
      if (btn) {
        btn.dataset.seqPlaying = '0';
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
      const fig = walker.querySelector('.sky-mascot-figure');
      if (fig) {
        const tmp = document.createElement('div');
        tmp.innerHTML = catSVG(pose, theme, frame);
        fig.replaceWith(tmp.firstElementChild);
      } else {
        walker.innerHTML = catSVG(pose, theme, frame);
      }
    }
    refreshHammockTheme(theme);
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
      const theme = getTheme();
      const waveFrames = [1, 2, 3, 4, 5, 3, 1].map(i => getWaveFrameUrl(i, theme));
      playFrameSequence(btn, waveFrames, 125, () => {
        setPose(initPose);
      });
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
    SKY.lanyard?.updateBounds?.();
  }

  function mountSceneCompanions() {
    if (isDetailPage() || sessionStorage.getItem(HIDE_KEY) === '1') return;

    const SCENE_COMPANIONS = [
      { selector: '#about', id: 'about', scene: 'cat-cafe', pose: 'coffee', prop: 'assets/worlds/shared/decorations/coffee-cup.webp', tag: 'Café Table' },
      { selector: '#stack', id: 'stack', scene: 'study-room', pose: 'sleeping', prop: 'assets/worlds/shared/decorations/cat-bed.webp', tag: 'Tool Shelf' },
      { selector: '#work', id: 'work', scene: 'cloud-explorer', pose: 'airplane', prop: 'assets/worlds/shared/decorations/cloud.webp', tag: 'Cloud Flight' },
      { selector: '#experience', id: 'experience', scene: 'engineering-lab', pose: 'engineer', prop: 'assets/worlds/shared/decorations/open-book.webp', tag: 'Workstation Desk' },
      { selector: '#leadership', id: 'leadership', scene: 'memory-gallery', pose: 'curious', prop: 'assets/worlds/shared/decorations/plant.webp', tag: 'Memory Wall' },
      { selector: '#achievements .achievement-panel-viewport', id: 'education-academy', scene: 'academy', pose: 'graduation', prop: 'assets/worlds/shared/decorations/books.webp', tag: 'Honours Study' },
      { selector: '#contact', id: 'contact', scene: 'contact-horizon', pose: 'waving', prop: 'assets/worlds/shared/decorations/mailbox.webp', tag: 'Next Adventure' }
    ];

    SCENE_COMPANIONS.forEach((cfgItem) => {
      const host = document.querySelector(cfgItem.selector);
      if (!host || host.querySelector(':scope > .scene-mascot-stage')) return;

      const isContactLegacy = cfgItem.id === 'contact';
      const stage = document.createElement('div');
      stage.className = isContactLegacy
        ? `scene-mascot-stage is-scene-${cfgItem.scene}`
        : `scene-mascot-stage is-cardless is-scene-${cfgItem.scene}`;
      stage.dataset.scene = cfgItem.scene;
      stage.dataset.pose = cfgItem.pose;

      const copy = getActivityCopy(cfgItem.pose);
      let activity = null;
      if (isContactLegacy) {
        activity = document.createElement('div');
        activity.className = 'scene-mascot-activity';
        activity.innerHTML = `
          <span class="scene-activity-kicker">🐾 Companion Activity</span>
          <strong class="scene-activity-title">${copy.title}</strong>
          <span class="scene-activity-sub">${copy.sub}</span>
        `;
      }

      const propImg = document.createElement('img');
      propImg.className = 'scene-mascot-prop';
      propImg.src = `${basePrefix()}${cfgItem.prop}`;
      propImg.alt = '';
      propImg.loading = 'lazy';
      propImg.decoding = 'async';

      const sceneCaption = document.createElement('span');
      sceneCaption.className = 'scene-cat-note';
      sceneCaption.textContent = cfgItem.tag;

      const bubble = document.createElement('div');
      bubble.className = 'sky-mascot-bubble scene-mascot-bubble';
      bubble.setAttribute('aria-live', 'polite');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-mascot-btn';
      btn.setAttribute('aria-label', `${getCharName()} (${copy.title}). ${isContactLegacy ? 'Click' : 'Tap'} to interact.`);
      btn.innerHTML = catSVG(cfgItem.pose);
      btn.addEventListener('click', () => {
        const theme = getTheme();
        const curP = stage.dataset.pose || cfgItem.pose;
        if (curP === 'waving' || curP === 'curious') {
          playFrameSequence(btn, [1, 2, 3, 4, 5, 3, 1].map(i => getWaveFrameUrl(i, theme)), 125);
        } else if (curP === 'sleeping') {
          playFrameSequence(btn, [1, 2, 3].map(i => getStretchFrameUrl(i, theme)), 220, () => {
            setScenePose('stack', 'working');
          });
        }
        showReaction(curP, btn, bubble);
      });

      if (isContactLegacy && activity) {
        stage.append(bubble, activity, propImg, btn);
      } else {
        stage.append(bubble, propImg, btn, sceneCaption);
      }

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

    initSceneAnimationController();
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

  /* ---------------- Context-Specific Scene Animation Controller ---------------- */
  let sceneAnimTimer = 0;
  const visibleSections = new Set();

  function initSceneAnimationController() {
    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          const id = entry.target.id || entry.target.tagName.toLowerCase();
          if (entry.isIntersecting) {
            visibleSections.add(id);
            entry.target.classList.add('is-mascot-active');
          } else {
            visibleSections.delete(id);
            entry.target.classList.remove('is-mascot-active');
          }
        });
      }, { threshold: 0.15 });

      document.querySelectorAll('#top, #about, #stack, #work, #experience, #leadership, #achievements, #contact, footer').forEach(el => io.observe(el));
    }

    // Leadership card flip reaction: Oreny/Bluey tilts head & waves when a hanging card is clicked
    document.querySelectorAll('#leadership .leadership-card, #leadership .lead-card-wrap').forEach(card => {
      card.addEventListener('click', () => {
        const stage = document.querySelector('#leadership .scene-mascot-stage');
        const btn = stage?.querySelector('.scene-mascot-btn');
        const bubble = stage?.querySelector('.scene-mascot-bubble');
        if (btn) {
          const theme = getTheme();
          playFrameSequence(btn, [1, 2, 3, 4, 5, 3, 1].map(i => getWaveFrameUrl(i, theme)), 120);
          showReaction('curious', btn, bubble);
        }
      });
    });

    // Periodic multi-frame life cycle for visible sections (every 4.8s, paused when off-screen or reduced-motion)
    clearInterval(sceneAnimTimer);
    let tickCount = 0;
    sceneAnimTimer = setInterval(() => {
      if (document.hidden || SKY.flags?.reduced) return;
      tickCount++;
      const theme = getTheme();

      // 1. Home Hero occasional paw wave sequence
      if (visibleSections.has('top') && companionBtn && tickCount % 2 === 0) {
        const waveFrames = [1, 2, 3, 4, 5, 3].map(i => getWaveFrameUrl(i, theme));
        playFrameSequence(companionBtn, waveFrames, 135, () => {
          const img = companionBtn.querySelector('.sky-mascot-img');
          if (img) img.src = getPoseUrl(currentPose, theme);
        });
      }

      // 2. Study Room (#stack): cycle sleeping -> waking/stretching -> laptop working
      if (visibleSections.has('stack')) {
        const stackStage = document.querySelector('#stack .scene-mascot-stage');
        const stackBtn = stackStage?.querySelector('.scene-mascot-btn');
        if (stackStage && stackBtn) {
          const cur = stackStage.dataset.pose;
          if (cur === 'sleeping') {
            playFrameSequence(
              stackBtn,
              [
                getSleepFrameUrl(1, theme),
                getSleepFrameUrl(2, theme),
                getSleepFrameUrl(3, theme),
                getStretchFrameUrl(1, theme),
                getStretchFrameUrl(2, theme),
                getStretchFrameUrl(3, theme)
              ],
              220,
              () => setScenePose('stack', 'working')
            );
          } else if (cur === 'working' && tickCount % 3 === 0) {
            setScenePose('stack', 'sleeping');
          }
        }
      }

      // 3. Contact (#contact): periodic farewell paw wave sequence
      if (visibleSections.has('contact')) {
        const cBtn = document.querySelector('#contact .scene-mascot-btn');
        if (cBtn) {
          const waveFrames = [1, 2, 3, 4, 5].map(i => getWaveFrameUrl(i, theme));
          playFrameSequence(cBtn, waveFrames, 140, () => {
            const img = cBtn.querySelector('.sky-mascot-img');
            if (img) img.src = getPoseUrl('waving', theme);
          });
        }
      }

      // 4. Footer sleeping cycle (sleep-01 -> sleep-02 -> sleep-03 -> bed-sleeping)
      if (visibleSections.has('footer')) {
        const fEl = document.querySelector('footer .sky-mascot-inline.is-footer');
        const fImg = fEl?.querySelector('.sky-mascot-img');
        if (fEl && fImg) {
          playFrameSequence(
            fEl,
            [getSleepFrameUrl(1, theme), getSleepFrameUrl(2, theme), getSleepFrameUrl(3, theme)],
            320,
            () => { fImg.src = getPoseUrl('sleeping', theme); }
          );
        }
      }
    }, 4600);
  }

  /* ---------------- 7. Global Sleeping Cat Hammock Scrollbar ---------------- */
  let hammockRoot = null;
  let hammockTrack = null;
  let hammockCarriage = null;
  let hammockCradle = null;
  let hammockImg = null;
  let hammockPct = null;
  let hammockRaf = 0;

  const hState = {
    progress: 0,
    lastScrollY: window.scrollY || 0,
    swayDeg: 0,
    swayVel: 0,
    trackLen: 0,
    carriageH: 96,
    dragging: false,
    dragPointerId: null,
    dragStartY: 0,
    dragStartProgress: 0
  };

  function getMaxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function refreshHammockTheme(theme = getTheme()) {
    if (!hammockRoot) return;
    const name = getCharName(theme);
    const charId = getCharFolder(theme);
    hammockRoot.dataset.theme = theme;
    if (hammockImg) {
      hammockImg.src = getHammockUrl(theme);
      hammockImg.alt = `Sleeping ${name} in a hanging hammock scroll indicator`;
    }
    if (hammockCarriage) {
      hammockCarriage.setAttribute('aria-label', `Page scroll progress — Sleeping ${name} hammock`);
    }
    const tagWrap = hammockRoot.querySelector('.shc-tag-slot');
    if (tagWrap) {
      tagWrap.innerHTML = buildNameTagHTML(name, charId, 'hammock');
    }
  }

  function measureHammockBounds() {
    if (!hammockTrack || !hammockCarriage) return;
    const tRect = hammockTrack.getBoundingClientRect();
    const cRect = hammockCarriage.getBoundingClientRect();
    hState.carriageH = cRect.height || (window.innerWidth <= 820 ? 64 : 96);
    hState.trackLen = Math.max(0, tRect.height - hState.carriageH);
    updateHammockPosition(false);
  }

  function renderHammock() {
    if (!hammockCarriage || !hammockCradle) return;
    const y = hState.progress * hState.trackLen;
    const pct = Math.round(hState.progress * 100);
    hammockCarriage.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    hammockCarriage.setAttribute('aria-valuenow', String(pct));
    hammockCarriage.setAttribute('aria-valuetext', `${pct}% scrolled`);
    if (hammockPct) hammockPct.textContent = `${pct}%`;

    const deg = SKY.flags?.reduced ? 0 : hState.swayDeg;
    hammockCradle.style.transform = `rotate(${deg.toFixed(2)}deg)`;

    // Toggle sleeping settled state for Zzz & gentle breathing when sway settles
    const isSettled = Math.abs(hState.swayDeg) < 0.35 && Math.abs(hState.swayVel) < 0.8;
    hammockRoot?.classList.toggle('is-settled', isSettled);
  }

  function stepHammockPhysics() {
    if (!hammockRoot || SKY.flags?.reduced) {
      hState.swayDeg = 0;
      hState.swayVel = 0;
      renderHammock();
      hammockRaf = 0;
      return;
    }

    // Damped spring pendulum returning to 0 deg
    const springK = 0.16;
    const damping = 0.82;
    const accel = -hState.swayDeg * springK;
    hState.swayVel = (hState.swayVel + accel) * damping;
    hState.swayDeg += hState.swayVel;

    if (Math.abs(hState.swayDeg) > 8.5) {
      hState.swayDeg = Math.sign(hState.swayDeg) * 8.5;
    }

    renderHammock();

    if (Math.abs(hState.swayDeg) > 0.06 || Math.abs(hState.swayVel) > 0.06) {
      hammockRaf = requestAnimationFrame(stepHammockPhysics);
    } else {
      hState.swayDeg = 0;
      hState.swayVel = 0;
      renderHammock();
      hammockRaf = 0;
    }
  }

  function updateHammockPosition(fromScrollEvent = true) {
    if (!hammockRoot) return;
    const maxScroll = getMaxScroll();
    const curY = window.scrollY || 0;
    const nextProgress = maxScroll > 0 ? Math.min(1, Math.max(0, curY / maxScroll)) : 0;

    if (fromScrollEvent && !SKY.flags?.reduced) {
      const dy = curY - hState.lastScrollY;
      // Convert scroll velocity into a gentle bounded pendulum impulse
      const impulse = Math.max(-2.6, Math.min(2.6, -dy * 0.045));
      hState.swayVel = Math.max(-4.5, Math.min(4.5, hState.swayVel + impulse));
      if (!hammockRaf) {
        hammockRaf = requestAnimationFrame(stepHammockPhysics);
      }
    }

    hState.lastScrollY = curY;
    hState.progress = nextProgress;
    renderHammock();
  }

  function mountHammockScrollbar() {
    if (document.querySelector('.sky-hammock-scrollbar')) return;
    const theme = getTheme();
    const name = getCharName(theme);
    const charId = getCharFolder(theme);

    const aside = document.createElement('aside');
    aside.className = 'sky-hammock-scrollbar is-settled';
    aside.dataset.theme = theme;
    aside.setAttribute('aria-label', 'Sleeping cat hammock scroll progress');

    aside.innerHTML = `
      <div class="sky-hammock-track">
        <span class="sht-pulley sht-pulley-top" aria-hidden="true"></span>
        <span class="sht-rope-line" aria-hidden="true"></span>
        <span class="sht-pulley sht-pulley-bottom" aria-hidden="true"></span>
        <div class="sky-hammock-carriage" role="slider" tabindex="0" aria-label="Page scroll progress — Sleeping ${name} hammock" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <span class="shc-anchor-ring" aria-hidden="true"></span>
          <div class="shc-cradle">
            <svg class="shc-ropes-svg" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true">
              <path class="shc-rope-strand" d="M 50 2 L 23 33" />
              <path class="shc-rope-strand" d="M 50 2 L 74 33" />
            </svg>
            <div class="shc-basket-wrap">
              <img class="shc-img" src="${getHammockUrl(theme)}" alt="Sleeping ${name} in a hanging hammock scroll indicator" decoding="async" draggable="false">
              <span class="shc-tag-slot">${buildNameTagHTML(name, charId, 'hammock')}</span>
              <span class="shc-zzz" aria-hidden="true"><i>z</i><i>Z</i><i>Z</i></span>
            </div>
          </div>
          <span class="shc-pct" aria-hidden="true">0%</span>
        </div>
      </div>
    `;

    document.body.appendChild(aside);
    hammockRoot = aside;
    hammockTrack = aside.querySelector('.sky-hammock-track');
    hammockCarriage = aside.querySelector('.sky-hammock-carriage');
    hammockCradle = aside.querySelector('.shc-cradle');
    hammockImg = aside.querySelector('.shc-img');
    hammockPct = aside.querySelector('.shc-pct');

    // Interactive proportional drag along the vertical rope track
    hammockCarriage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      hState.dragging = true;
      hState.dragPointerId = e.pointerId;
      hState.dragStartY = e.clientY;
      hState.dragStartProgress = hState.progress;
      hammockRoot.classList.add('is-dragging');
      hammockCarriage.setPointerCapture(e.pointerId);
      e.preventDefault();
    });

    hammockCarriage.addEventListener('pointermove', (e) => {
      if (!hState.dragging || e.pointerId !== hState.dragPointerId) return;
      const dy = e.clientY - hState.dragStartY;
      const trackLen = Math.max(1, hState.trackLen);
      const nextP = Math.min(1, Math.max(0, hState.dragStartProgress + dy / trackLen));
      const maxScroll = getMaxScroll();
      window.scrollTo({ top: nextP * maxScroll, behavior: 'auto' });
    });

    const endHammockDrag = (e) => {
      if (!hState.dragging || (e.pointerId !== undefined && e.pointerId !== hState.dragPointerId)) return;
      hState.dragging = false;
      hState.dragPointerId = null;
      hammockRoot.classList.remove('is-dragging');
    };
    hammockCarriage.addEventListener('pointerup', endHammockDrag);
    hammockCarriage.addEventListener('pointercancel', endHammockDrag);

    // Clicking on the rope track jumps proportionally to that scroll position
    hammockTrack.addEventListener('pointerdown', (e) => {
      if (hammockCarriage.contains(e.target)) return;
      const tRect = hammockTrack.getBoundingClientRect();
      const clickY = e.clientY - tRect.top - hState.carriageH * 0.5;
      const nextP = Math.min(1, Math.max(0, clickY / Math.max(1, hState.trackLen)));
      const maxScroll = getMaxScroll();
      window.scrollTo({ top: nextP * maxScroll, behavior: SKY.flags?.reduced ? 'auto' : 'smooth' });
    });

    // Accessible keyboard support on the slider handle
    hammockCarriage.addEventListener('keydown', (e) => {
      const maxScroll = getMaxScroll();
      if (maxScroll <= 0) return;
      let stepP = 0;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') stepP = 0.08;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') stepP = -0.08;
      else if (e.key === 'PageDown') stepP = 0.22;
      else if (e.key === 'PageUp') stepP = -0.22;
      else if (e.key === 'Home') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'auto' }); return; }
      else if (e.key === 'End') { e.preventDefault(); window.scrollTo({ top: maxScroll, behavior: 'auto' }); return; }
      if (stepP !== 0) {
        e.preventDefault();
        const nextP = Math.min(1, Math.max(0, hState.progress + stepP));
        window.scrollTo({ top: nextP * maxScroll, behavior: 'auto' });
      }
    });

    window.addEventListener('scroll', () => updateHammockPosition(true), { passive: true });
    window.addEventListener('resize', () => measureHammockBounds(), { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(measureHammockBounds, 120), { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
      const docRo = new ResizeObserver(() => measureHammockBounds());
      docRo.observe(document.documentElement);
      if (document.body) docRo.observe(document.body);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => measureHammockBounds()).catch(() => {});
    }

    measureHammockBounds();
  }

  function setHammockOverlayHidden(hidden) {
    hammockRoot?.classList.toggle('is-overlay-tucked', !!hidden);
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
    getWaveFrameUrl,
    getStretchFrameUrl,
    getSleepFrameUrl,
    getHammockUrl,
    refreshTheme,
    showReaction,
    mountGlobalCompanion,
    mountSceneCompanions,
    mountInlineMascots,
    mountHammockScrollbar,
    measureHammockBounds,
    setHammockOverlayHidden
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
    hammockRoot?.classList.add('is-theme-concealed');
  });
  SKY.on?.('ink:complete', () => {
    hammockRoot?.classList.remove('is-theme-concealed');
    updateHammockPosition(false);
  });
  SKY.on?.('ink:cancel', () => {
    hammockRoot?.classList.remove('is-theme-concealed');
  });

  const init = () => {
    preloadMascotPoses(getTheme());
    mountInlineMascots();
    mountSceneCompanions();
    mountHammockScrollbar();
    refreshTheme();
    if (isDetailPage()) mountGlobalCompanion();
    else if (SKY.whenReady) SKY.whenReady().then(mountGlobalCompanion);
    else mountGlobalCompanion();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
