/*
 * SKYLER Scroll-Velocity Status Marquee
 * -----------------------------------------------------------------------------
 * Enhances the existing .ticker strip with seamless infinite looping,
 * scroll-velocity acceleration & direction reversal, frame-rate-independent
 * damping, reduced-motion support, and freeze/resume for Ink Bleed.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const P = () => (window.SKYLER_PARAMS?.marquee) || {};
  const ticker = document.querySelector('.ticker');
  if (!ticker) return;

  const original = ticker.querySelector('div');
  if (!original) return;

  // Build seamless duplicated track
  const viewport = document.createElement('div');
  viewport.className = 'ticker-viewport';
  const track = document.createElement('div');
  track.className = 'ticker-track';

  const groupA = document.createElement('div');
  groupA.className = 'ticker-group';
  groupA.innerHTML = original.innerHTML;

  const groupB = document.createElement('div');
  groupB.className = 'ticker-group';
  groupB.setAttribute('aria-hidden', 'true');
  groupB.innerHTML = original.innerHTML;

  const groupC = document.createElement('div');
  groupC.className = 'ticker-group';
  groupC.setAttribute('aria-hidden', 'true');
  groupC.innerHTML = original.innerHTML;

  track.append(groupA, groupB, groupC);
  viewport.append(track);

  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.className = 'ticker-pause';
  pauseBtn.setAttribute('aria-pressed', 'false');
  pauseBtn.setAttribute('aria-label', 'Pause status ticker');
  pauseBtn.textContent = 'PAUSE';

  original.replaceWith(viewport);
  ticker.append(pauseBtn);

  let groupWidth = 0;
  let offset = 0;
  let dir = -1; // -1 moves left (natural reading), +1 moves right
  let speed = 0;
  let scrollBoost = 0;
  let lastScrollY = window.scrollY;
  let lastScrollT = performance.now();
  let lastFrame = 0;
  let rafId = 0;
  let userPaused = false;
  let frozen = false;
  let inView = true;
  let started = false;

  const isMobile = () => window.innerWidth < 768;
  const idleSpeed = () => {
    const cfg = P();
    return isMobile() ? (cfg.idleMobile ?? 16) : (cfg.idleDesktop ?? 26);
  };
  const maxSpeed = () => {
    const cfg = P();
    return isMobile() ? (cfg.maxMobile ?? 130) : (cfg.maxDesktop ?? 240);
  };

  function measure() {
    groupWidth = groupA.getBoundingClientRect().width || 600;
    if (offset <= -groupWidth || offset >= 0) {
      offset = ((offset % groupWidth) - groupWidth) % groupWidth;
    }
    track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
  }

  function step(ts) {
    if (!started || frozen || userPaused || !inView || document.hidden || SKY.flags?.reduced) {
      rafId = 0;
      lastFrame = 0;
      return;
    }
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastFrame) / 1000));
    lastFrame = ts;

    const targetSpeed = Math.min(maxSpeed(), idleSpeed() + scrollBoost);
    const resp = P().response ?? 4.5;
    speed += (targetSpeed - speed) * (1 - Math.exp(-resp * dt));
    scrollBoost *= Math.exp(-3.8 * dt);

    offset += dir * speed * dt;
    if (groupWidth > 0) {
      if (offset <= -groupWidth) offset += groupWidth;
      else if (offset > 0) offset -= groupWidth;
    }

    track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    rafId = requestAnimationFrame(step);
  }

  function ensureRunning() {
    if (!started || frozen || userPaused || !inView || document.hidden || SKY.flags?.reduced) return;
    if (!rafId) {
      lastFrame = 0;
      rafId = requestAnimationFrame(step);
    }
  }

  window.addEventListener('scroll', () => {
    if (!started || frozen || userPaused || SKY.flags?.reduced) return;
    const now = performance.now();
    const dy = window.scrollY - lastScrollY;
    const dt = Math.max(8, now - lastScrollT);
    lastScrollY = window.scrollY;
    lastScrollT = now;

    if (Math.abs(dy) > 0.5) {
      dir = dy > 0 ? -1 : 1;
      const vel = (Math.abs(dy) / dt) * 1000;
      const gain = P().velocityGain ?? 0.35;
      scrollBoost = Math.min(maxSpeed() - idleSpeed(), Math.max(scrollBoost, vel * gain));
    }
  }, { passive: true });

  pauseBtn.addEventListener('click', () => {
    userPaused = !userPaused;
    pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.setAttribute('aria-label', userPaused ? 'Resume status ticker' : 'Pause status ticker');
    pauseBtn.textContent = userPaused ? 'PLAY' : 'PAUSE';
    if (!userPaused) ensureRunning();
  });

  if (window.ResizeObserver) {
    let t = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(measure, 100);
    });
    ro.observe(ticker);
  }
  if (document.fonts?.ready) document.fonts.ready.then(measure);

  if (window.IntersectionObserver) {
    const io = new IntersectionObserver(entries => {
      inView = entries[0]?.isIntersecting ?? true;
      if (inView) ensureRunning();
      else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }, { threshold: 0.05 });
    io.observe(ticker);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    else if (!document.hidden) ensureRunning();
  });

  const api = SKY.marquee = {
    start() {
      started = true;
      measure();
      speed = idleSpeed();
      ensureRunning();
    },
    freeze() {
      frozen = true;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    },
    unfreeze() {
      frozen = false;
      ensureRunning();
    }
  };

  SKY.on?.('ink:prepare', () => api.freeze());
  SKY.on?.('ink:complete', () => api.unfreeze());
  SKY.on?.('ink:cancel', () => api.unfreeze());

  // Defer movement until opening completes (or immediately if no intro)
  if (SKY.whenReady) SKY.whenReady().then(() => api.start());
  else api.start();
})();
