/*
 * SKYLER Dual-Theme Website Companion ("BYTE")
 * -----------------------------------------------------------------------------
 *  - Dark Mode ("Midnight Journey"): Fluffy Golden-Orange British Shorthair
 *  - Light Mode ("Daydream Journey"): Fluffy Blue-Grey British Shorthair
 *  Automatically switches fur, eye, and shading palettes under the opaque
 *  cloud/smoke theme transition (theme:change) across home.html & work/* pages.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const root = document.documentElement;
  const cfg = () => (window.SKYLER_PARAMS?.mascot) || {};
  if (cfg().enabled === false) return;

  const NAME = cfg().name || 'BYTE';
  const HIDE_KEY = 'skyler-mascot-hidden';
  let uid = 0;

  const LINES = {
    waving: [`Hi, I'm ${NAME}! Ready to explore?`, 'Welcome to SKYLER!'],
    coffee: ['Cozy café break! Want to inspect my skills?', 'Powered by curiosity & coffee.'],
    curious: ['Ooh, look at those systems!', 'A little curiosity goes a long way.'],
    working: ['Inspecting the study notes & stack!', 'Building reliable workflows.'],
    airplane: ['Cruising through Cloud Explorer!', 'Next stop: Engineering Lab!'],
    celebrating: ['Milestones earned!', 'Every build counts!'],
    graduation: ['3.96 CGPA — hard work pays off!'],
    sleeping: ['Zzz… Thanks for stopping by!'],
    walking: ['On my way to the next milestone!']
  };

  function getPalette(theme) {
    if (theme === 'light') {
      return {
        headTop: '#cad7e4', headMid: '#8fa5ba', headEdge: '#60768c',
        bodyTop: '#bfd0df', bodyMid: '#859bb1', bodyEdge: '#596e84',
        stroke: '#52667a', stripe: '#4c6074',
        creamTop: '#fcfaf5', creamEnd: '#ebe5d8',
        earInner: '#e7b3b3', cheek: '#e89aa4',
        eyeIris: '#c97e1c', eyePupil: '#231912',
        mouth: '#4b5c6e', whisker: '#5f7285', sleepZ: '#167fa8'
      };
    }
    return {
      headTop: '#ffc168', headMid: '#f39c3d', headEdge: '#ce6c18',
      bodyTop: '#ffb657', bodyMid: '#eb8c2c', bodyEdge: '#c46214',
      stroke: '#c26316', stripe: '#b95c12',
      creamTop: '#fffaf0', creamEnd: '#f7e3c3',
      earInner: '#f7b5a1', cheek: '#f48b8b',
      eyeIris: '#231409', eyePupil: '#231409',
      mouth: '#6f390e', whisker: '#b95c12', sleepZ: '#ffd447'
    };
  }

  function catSVG(pose = 'waving', theme = (root.dataset.theme === 'light' ? 'light' : 'dark')) {
    const id = ++uid;
    const pal = getPalette(theme);
    const isSleep = pose === 'sleeping';
    const isWalk = pose === 'walking';
    const isWave = pose === 'waving';
    const isWork = pose === 'working' || pose === 'thinking';
    const isGrad = pose === 'graduation';
    const isCeleb = pose === 'celebrating';
    const isCoffee = pose === 'coffee';
    const isAir = pose === 'airplane';

    const eyes = isSleep
      ? `<path d="M27 48q4 4 8 0M47 48q4 4 8 0" fill="none" stroke="${pal.mouth}" stroke-width="2.4" stroke-linecap="round"/>
         <text x="64" y="24" font-size="9" font-weight="700" fill="${pal.sleepZ}" opacity=".85">z</text>
         <text x="71" y="17" font-size="7" font-weight="700" fill="${pal.sleepZ}" opacity=".65">z</text>`
      : `<g class="cat-eye">
           <ellipse cx="31" cy="45" rx="5.3" ry="5.7" fill="${pal.eyeIris}"/>
           <ellipse cx="31" cy="45.2" rx="3.4" ry="3.8" fill="${pal.eyePupil}"/>
           <circle cx="32.8" cy="42.8" r="2" fill="#ffffff"/>
           <circle cx="29.4" cy="46.8" r="0.9" fill="#ffffff" opacity=".82"/>
         </g>
         <g class="cat-eye">
           <ellipse cx="51" cy="45" rx="5.3" ry="5.7" fill="${pal.eyeIris}"/>
           <ellipse cx="51" cy="45.2" rx="3.4" ry="3.8" fill="${pal.eyePupil}"/>
           <circle cx="52.8" cy="42.8" r="2" fill="#ffffff"/>
           <circle cx="49.4" cy="46.8" r="0.9" fill="#ffffff" opacity=".82"/>
         </g>`;

    const glasses = isWork
      ? `<g stroke="#1f2d3d" stroke-width="2" fill="rgba(97,196,255,0.16)">
           <circle cx="31" cy="45" r="7.4"/><circle cx="51" cy="45" r="7.4"/>
           <path d="M38.4 45h5.2" fill="none"/>
         </g>`
      : '';

    const goggles = isAir
      ? `<g transform="translate(0 -15)">
           <rect x="20" y="34" width="17" height="11" rx="5" fill="rgba(97,196,255,0.28)" stroke="#b07a08" stroke-width="2"/>
           <rect x="45" y="34" width="17" height="11" rx="5" fill="rgba(97,196,255,0.28)" stroke="#b07a08" stroke-width="2"/>
           <path d="M37 39h8" stroke="#b07a08" stroke-width="2"/>
         </g>`
      : '';

    const coffeeCup = isCoffee
      ? `<g transform="translate(56 56)">
           <rect x="0" y="5" width="15" height="13" rx="3" fill="#fffaf0" stroke="#8a5d00" stroke-width="1.3"/>
           <path d="M15 8c3 0 4 5 0 6" fill="none" stroke="#8a5d00" stroke-width="1.4"/>
           <path d="M4 2c0-2 2-3 2-5M10 2c0-2 2-3 2-5" fill="none" stroke="#c8b8a6" stroke-width="1.2" stroke-linecap="round"/>
         </g>`
      : '';

    const gradCap = isGrad
      ? `<g transform="translate(21 5)">
           <polygon points="0,9 20,1 40,9 20,17" fill="#17222e" stroke="#ffd447" stroke-width="1.6"/>
           <rect x="10" y="11" width="20" height="7" rx="2.5" fill="#17222e"/>
           <path d="M36 10v12" stroke="#ffd447" stroke-width="2" stroke-linecap="round"/>
           <circle cx="36" cy="23" r="2.5" fill="#ffd447"/>
         </g>`
      : '';

    const trophy = isCeleb
      ? `<g transform="translate(61 42)">
           <path d="M3 2h12v7c0 4-2.5 6.5-6 6.5S3 13 3 9Z" fill="#ffd447" stroke="#b07a08" stroke-width="1.2"/>
           <path d="M9 15.5v4M5.5 20h7" stroke="#b07a08" stroke-width="2" stroke-linecap="round"/>
         </g>`
      : '';

    const laptop = isWork
      ? `<g transform="translate(56 58)">
           <rect x="0" y="0" width="20" height="13" rx="2.5" fill="#223040" stroke="#61c4ff" stroke-width="1.2"/>
           <rect x="3" y="3" width="14" height="7" rx="1" fill="#61c4ff" opacity=".35"/>
           <path d="M-2 14h24" stroke="#aab5c0" stroke-width="2.2" stroke-linecap="round"/>
         </g>`
      : '';

    const wavePaw = isWave
      ? `<g class="cat-wave-paw" transform="translate(62 52)">
           <ellipse cx="6" cy="7" rx="6.8" ry="8.2" fill="url(#furBody_${id})" stroke="${pal.stroke}" stroke-width="1.2"/>
           <circle cx="6" cy="4.2" r="2.6" fill="${pal.earInner}"/>
           <circle cx="3.2" cy="8" r="1.2" fill="${pal.earInner}"/><circle cx="8.8" cy="8" r="1.2" fill="${pal.earInner}"/>
         </g>`
      : '';

    const paws = isWalk
      ? `<ellipse class="cat-walk-paw-l" cx="31" cy="79" rx="6.2" ry="4.5" fill="${pal.creamTop}" stroke="${pal.stroke}" stroke-width="1.1"/>
         <ellipse class="cat-walk-paw-r" cx="51" cy="79" rx="6.2" ry="4.5" fill="${pal.creamTop}" stroke="${pal.stroke}" stroke-width="1.1"/>`
      : `<ellipse cx="30" cy="78" rx="6" ry="4.2" fill="${pal.creamTop}" stroke="${pal.stroke}" stroke-width="1.1"/>
         <ellipse cx="52" cy="78" rx="6" ry="4.2" fill="${pal.creamTop}" stroke="${pal.stroke}" stroke-width="1.1"/>`;

    return `<svg viewBox="0 0 86 86" class="sky-cat-svg" aria-hidden="true">
      <defs>
        <radialGradient id="furHead_${id}" cx="42%" cy="34%" r="65%">
          <stop offset="0%" stop-color="${pal.headTop}"/>
          <stop offset="52%" stop-color="${pal.headMid}"/>
          <stop offset="100%" stop-color="${pal.headEdge}"/>
        </radialGradient>
        <radialGradient id="furBody_${id}" cx="45%" cy="30%" r="70%">
          <stop offset="0%" stop-color="${pal.bodyTop}"/>
          <stop offset="58%" stop-color="${pal.bodyMid}"/>
          <stop offset="100%" stop-color="${pal.bodyEdge}"/>
        </radialGradient>
        <radialGradient id="cream_${id}" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="${pal.creamTop}"/>
          <stop offset="100%" stop-color="${pal.creamEnd}"/>
        </radialGradient>
      </defs>
      <ellipse cx="42" cy="81" rx="26" ry="4.2" fill="rgba(0,0,0,0.2)"/>
      <path class="cat-tail" d="M60 69c11 1 16-8 12-17c-2-4-6-3-7 0" fill="none" stroke="url(#furBody_${id})" stroke-width="8.5" stroke-linecap="round"/>
      <ellipse cx="41" cy="64" rx="23" ry="17" fill="url(#furBody_${id})" stroke="${pal.stroke}" stroke-width="1.2"/>
      <path d="M27 56c4 10 10 15 14 15s10-5 14-15c-5 2-23 2-28 0z" fill="url(#cream_${id})"/>
      <path d="M18 35c-2-10-1-17 3-19c4-2 10 3 14 10z" fill="url(#furHead_${id})" stroke="${pal.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M21 31c-1-6 0-10 2-11c2-1 6 2 8 6z" fill="${pal.earInner}"/>
      <path d="M64 35c2-10 1-17-3-19c-4-2-10 3-14 10z" fill="url(#furHead_${id})" stroke="${pal.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M61 31c1-6 0-10-2-11c-2-1-6 2-8 6z" fill="${pal.earInner}"/>
      <path d="M16 44c-2-12 10-22 25-22s27 10 25 22c3 5 1 11-5 14c-5 4-12 6-20 6s-15-2-20-6c-6-3-8-9-5-14z" fill="url(#furHead_${id})" stroke="${pal.stroke}" stroke-width="1.2"/>
      <ellipse cx="22" cy="52" rx="4.2" ry="2.4" fill="${pal.cheek}" opacity=".42"/>
      <ellipse cx="60" cy="52" rx="4.2" ry="2.4" fill="${pal.cheek}" opacity=".42"/>
      <ellipse cx="41" cy="53.5" rx="11.5" ry="7.6" fill="url(#cream_${id})"/>
      <path d="M37 25v5M41 24v6M45 25v5" stroke="${pal.stripe}" stroke-width="1.8" stroke-linecap="round" opacity=".72"/>
      ${eyes}
      <path d="M38.5 50.5c0-1.2 5-1.2 5 0c0 1.3-1.7 2.8-2.5 2.8s-2.5-1.5-2.5-2.8z" fill="#ea758c"/>
      <path d="M36.5 55.2q2.2 2.8 4.5 0q2.3 2.8 4.5 0" fill="none" stroke="${pal.mouth}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M18 49l-7-1.5M18 53l-7 1.2M64 49l7-1.5M64 53l7 1.2" stroke="${pal.whisker}" stroke-width="1.2" stroke-linecap="round" opacity=".62"/>
      ${paws}
      ${glasses}
      ${goggles}
      ${wavePaw}
      ${coffeeCup}
      ${laptop}
      ${trophy}
      ${gradCap}
    </svg>`;
  }

  let currentPose = 'waving';
  let companionBtn = null;
  let companionBubble = null;
  let bubbleTimer = 0;

  function setPose(pose) {
    if (!companionBtn || currentPose === pose) return;
    currentPose = pose;
    companionBtn.innerHTML = catSVG(pose);
    companionBtn.dataset.pose = pose;
  }

  function refreshTheme() {
    if (companionBtn) companionBtn.innerHTML = catSVG(currentPose);
    document.querySelectorAll('.sky-mascot-inline.is-grad').forEach(el => { el.innerHTML = catSVG('graduation'); });
    document.querySelectorAll('.sky-mascot-inline.is-footer').forEach(el => { el.innerHTML = catSVG('sleeping'); });
    const walker = document.querySelector('.at-walker');
    if (walker) walker.innerHTML = catSVG(walker.dataset.pose || 'celebrating');
  }

  function showReaction(pose = currentPose) {
    if (!companionBtn || !companionBubble) return;
    companionBtn.classList.remove('is-reacting');
    void companionBtn.offsetWidth;
    companionBtn.classList.add('is-reacting');
    const pool = LINES[pose] || LINES.waving;
    companionBubble.textContent = pool[Math.floor(Math.random() * pool.length)];
    companionBubble.classList.add('is-visible');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => companionBubble?.classList.remove('is-visible'), 2600);
  }

  function mountGlobalCompanion() {
    if (sessionStorage.getItem(HIDE_KEY) === '1') return;
    const isDetail = !!document.body.dataset.projectSlug;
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
    btn.setAttribute('aria-label', `${NAME} the British Shorthair companion. Click to interact.`);
    const initPose = isDetail ? 'working' : 'waving';
    currentPose = initPose;
    btn.innerHTML = catSVG(initPose);
    btn.dataset.pose = initPose;
    btn.addEventListener('click', () => showReaction(currentPose));

    const hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.className = 'sky-mascot-hide';
    hideBtn.setAttribute('aria-label', `Hide ${NAME} companion`);
    hideBtn.title = `Hide ${NAME}`;
    hideBtn.textContent = '×';
    hideBtn.addEventListener('click', () => {
      try { sessionStorage.setItem(HIDE_KEY, '1'); } catch {}
      document.querySelectorAll('.sky-mascot-companion').forEach(el => el.remove());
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

    if (!isDetail) {
      let timer = 0;
      const map = { top: 'waving', about: 'coffee', stack: 'working', work: 'airplane', experience: 'sitting', achievements: 'celebrating', contact: 'waving' };
      const io = new IntersectionObserver(entries => {
        const hit = entries.find(e => e.isIntersecting);
        if (!hit) return;
        const nextPose = map[hit.target.id];
        if (!nextPose) return;
        clearTimeout(timer);
        timer = setTimeout(() => setPose(nextPose), 160);
      }, { threshold: 0.3 });
      Object.keys(map).forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
    }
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
      m.title = `${NAME} sleeping`;
      m.setAttribute('aria-hidden', 'true');
      m.innerHTML = catSVG('sleeping');
      footer.append(m);
    }
  }

  SKY.mascot = { catSVG, setPose, refreshTheme, showReaction, mountGlobalCompanion, mountInlineMascots };
  SKY.on?.('theme:change', refreshTheme);

  const init = () => {
    mountInlineMascots();
    if (document.body.dataset.projectSlug) mountGlobalCompanion();
    else if (SKY.whenReady) SKY.whenReady().then(mountGlobalCompanion);
    else mountGlobalCompanion();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
