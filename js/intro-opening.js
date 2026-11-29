/*
 * SKYLER Cinematic Opening — PORTFOLIO -> SKYLER Particle Morph & Hero Reveal
 * -----------------------------------------------------------------------------
 * Adaptive Canvas 2D particle typography + smoke dissolve + FLIP-aligned
 * handoff to the live .cinema-name, avatar reveal, and coordinated lanyard drop.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const root = document.documentElement;
  const P = () => (window.SKYLER_PARAMS?.intro) || {};
  const SESSION_KEY = 'skyler-intro-done';
  const qs = new URLSearchParams(location.search);

  function finishImmediately(reason = 'skip') {
    root.classList.remove('intro-pending');
    document.body.classList.add('site-ready');
    document.querySelector('.intro-overlay')?.remove();
    SKY.setState?.('ready');
    SKY.emit?.(reason === 'skip' ? 'intro:skip' : 'intro:complete', { skipped: true });
    SKY.lanyard?.settle?.();
  }

  // Decide whether to play: replay on every ordinary homepage visit / reload (F5, Ctrl+R, new tab),
  // but skip on internal project return, section fragment jumps (#about, etc.), ?intro=0, or reduced-motion.
  const forceReplay = qs.get('intro') === '1';
  const forceSkip = qs.get('intro') === '0';
  const hasFragment = location.hash && location.hash !== '#top';
  const navEntry = performance.getEntriesByType?.('navigation')?.[0];
  const isReload = navEntry?.type === 'reload';
  const fromInternalProject = !isReload && !!document.referrer && /\/work\//.test(document.referrer);
  const freq = P().frequency || 'always';

  const shouldPlay =
    !forceSkip &&
    !SKY.flags?.reduced &&
    !hasFragment &&
    freq !== 'never' &&
    (forceReplay || isReload || !fromInternalProject);

  if (!shouldPlay) {
    finishImmediately('bypass');
    return;
  }

  SKY.setState?.('intro-playing');
  SKY.emit?.('intro:prepare');

  // Build overlay
  const overlay = document.createElement('div');
  overlay.className = 'intro-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Portfolio opening animation');

  const canvas = document.createElement('canvas');
  canvas.className = 'intro-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.className = 'intro-skip';
  skipBtn.textContent = 'Skip Intro';
  skipBtn.setAttribute('aria-label', 'Skip opening animation');

  overlay.append(canvas, skipBtn);
  document.body.appendChild(overlay);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    finishImmediately('no-canvas');
    return;
  }

  const isMobile = () => window.innerWidth < 768;
  function chooseBudget() {
    const b = P().particles || {};
    const w = window.innerWidth;
    const cores = navigator.hardwareConcurrency || 4;
    const dpr = window.devicePixelRatio || 1;
    if (w < 480) return b.mobile ?? 2400;
    if (w < 900) return b.tablet ?? 4200;
    if (cores >= 8 && dpr >= 1.5) return b.high ?? 14000;
    if (cores <= 2) return b.low ?? 1000;
    return b.desktop ?? 8500;
  }

  // Sample word into sorted (x, y, zone) points
  function sampleWord(word, w, h, count, splitIndex = -1) {
    const off = document.createElement('canvas');
    off.width = Math.max(320, Math.floor(w));
    off.height = Math.max(160, Math.floor(h));
    const octx = off.getContext('2d');

    // Fit word cleanly within 82% of viewport width
    let fontSize = Math.min(w * 0.2, h * 0.28, 220);
    octx.font = `italic 800 ${fontSize}px Manrope, system-ui, sans-serif`;
    const measured = octx.measureText(word).width;
    if (measured > w * 0.82) {
      fontSize *= (w * 0.82) / measured;
      octx.font = `italic 800 ${fontSize}px Manrope, system-ui, sans-serif`;
    }

    octx.textBaseline = 'middle';
    octx.textAlign = 'left';
    const totalW = octx.measureText(word).width;
    const startX = (off.width - totalW) * 0.5;
    const cy = off.height * 0.5;

    let splitX = off.width;
    if (splitIndex > 0 && splitIndex < word.length) {
      const prefixW = octx.measureText(word.slice(0, splitIndex)).width;
      splitX = startX + prefixW;
    }

    octx.fillStyle = '#ffffff';
    octx.fillText(word, startX, cy);

    const data = octx.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(2, Math.floor(Math.sqrt((off.width * off.height) / (count * 6))));
    const hits = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] > 110) {
          hits.push({ x, y, accent: x >= splitX ? 1 : 0 });
        }
      }
    }

    if (!hits.length) return [];
    const pts = [];
    for (let i = 0; i < count; i++) {
      const src = hits[Math.floor((i * hits.length) / count)];
      pts.push({
        x: src.x + (Math.random() - 0.5) * step * 0.8,
        y: src.y + (Math.random() - 0.5) * step * 0.8,
        accent: src.accent
      });
    }
    // Sort spatially (left-to-right bands) to minimize chaotic crossing during morph
    pts.sort((a, b) => (a.x - b.x) + (a.y - b.y) * 0.25);
    return pts;
  }

  let rafId = 0;
  let hardTimer = 0;
  let cleaned = false;
  let revealed = false;

  function cleanup(skipped = false) {
    if (cleaned) return;
    cleaned = true;
    cancelAnimationFrame(rafId);
    clearTimeout(hardTimer);
    window.removeEventListener('keydown', onKey);
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}

    root.classList.remove('intro-pending');
    document.body.classList.add('site-ready');
    overlay.classList.add('is-fading');

    if (skipped) {
      SKY.lanyard?.settle?.();
      SKY.setState?.('ready');
      SKY.emit?.('intro:skip');
    } else {
      SKY.setState?.('ready');
      SKY.emit?.('intro:complete');
    }

    setTimeout(() => overlay.remove(), 480);
  }

  function onKey(e) {
    if (e.key === 'Escape') cleanup(true);
  }
  skipBtn.addEventListener('click', () => cleanup(true));
  window.addEventListener('keydown', onKey);

  // Wait briefly for fonts + hero avatar, never blocking beyond assetTimeoutMs
  const waitAssets = Promise.race([
    Promise.all([
      document.fonts?.ready || Promise.resolve(),
      new Promise(res => {
        const av = document.querySelector('.hero-avatar-main img');
        if (!av || av.complete) return res();
        av.addEventListener('load', res, { once: true });
        av.addEventListener('error', res, { once: true });
      })
    ]),
    new Promise(res => setTimeout(res, P().assetTimeoutMs ?? 1600))
  ]);

  hardTimer = setTimeout(() => cleanup(true), P().hardTimeoutMs ?? 6500);

  waitAssets.then(() => {
    if (cleaned) return;
    SKY.emit?.('intro:start');

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const budget = chooseBudget();
    const ptsA = sampleWord('PORTFOLIO', W, H, budget);
    const ptsB = sampleWord('SKYLER', W, H, budget, 3);
    if (!ptsA.length || !ptsB.length) { cleanup(true); return; }

    // Measure actual .cinema-name target for FLIP alignment during dissolve
    const heroName = document.querySelector('.cinema-name');
    const nameRect = heroName ? heroName.getBoundingClientRect() : null;
    const flipDx = nameRect && nameRect.width > 0 ? (nameRect.left + nameRect.width * 0.5) - W * 0.5 : 0;
    const flipDy = nameRect && nameRect.height > 0 ? (nameRect.top + nameRect.height * 0.5) - H * 0.5 : 0;

    const isLight = root.dataset.theme === 'light';
    const palette = isLight
      ? { base: [23, 34, 46], gold: [176, 122, 8], cyan: [22, 127, 168], smoke: 'rgba(90, 96, 104,' }
      : { base: [244, 243, 237], gold: [255, 212, 71], cyan: [97, 196, 255], smoke: 'rgba(190, 200, 212,' };

    // Build shared particle pool
    const N = ptsA.length;
    const particles = new Array(N);
    for (let i = 0; i < N; i++) {
      const a = ptsA[i];
      const b = ptsB[i];
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.max(W, H) * (0.25 + Math.random() * 0.45);
      particles[i] = {
        sx: W * 0.5 + Math.cos(ang) * rad,
        sy: H * 0.5 + Math.sin(ang) * rad,
        ax: a.x, ay: a.y,
        bx: b.x, by: b.y,
        gold: b.accent,
        cyan: (i % 19 === 0) ? 1 : 0,
        seed: Math.random() * 6.283,
        size: (1.05 + Math.random() * 1.15) * (P().pointSize ?? 1.0),
        vx: (Math.random() - 0.5) * 140,
        vy: -30 - Math.random() * 110
      };
    }

    const tl = isMobile() ? (P().mobile || {}) : (P().desktop || {});
    const tForm = tl.form ?? 0.8;
    const tMorphS = tl.morphStart ?? 0.85;
    const tMorphE = tl.morphEnd ?? 1.7;
    const tDissS = tl.dissolveStart ?? 1.72;
    const tEnd = tl.end ?? 2.35;
    const turb = P().morphTurbulence ?? 1.0;
    const smokeAmt = P().smokeIntensity ?? 0.55;

    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
    const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

    const t0 = performance.now();
    function frame(now) {
      if (cleaned) return;
      const t = (now - t0) / 1000;

      ctx.clearRect(0, 0, W, H);

      const pForm = easeOutCubic(clamp01(t / tForm));
      const pMorph = easeInOutCubic(clamp01((t - tMorphS) / Math.max(0.1, tMorphE - tMorphS)));
      const pDiss = clamp01((t - tDissS) / Math.max(0.1, tEnd - tDissS));

      // Trigger hero reveal as dissolve begins
      if (t >= tDissS && !revealed) {
        revealed = true;
        SKY.setState?.('hero-revealing');
        SKY.emit?.('intro:reveal');
        root.classList.remove('intro-pending');
        document.body.classList.add('site-ready');
        overlay.classList.add('is-fading');
        const dropDelay = (window.SKYLER_PARAMS?.lanyard?.dropDelayAfterReveal ?? 0.78) * 1000;
        setTimeout(() => SKY.lanyard?.drop?.(), dropDelay);
      }

      // Draw restrained organic smoke veil during dissolve
      if (pDiss > 0 && smokeAmt > 0) {
        const sAlpha = Math.sin(pDiss * Math.PI) * 0.12 * smokeAmt;
        const grad = ctx.createRadialGradient(W * 0.5 + flipDx * pDiss, H * 0.5 + flipDy * pDiss, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.55);
        grad.addColorStop(0, `${palette.smoke} ${sAlpha.toFixed(3)})`);
        grad.addColorStop(1, `${palette.smoke} 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }

      const turbEnv = Math.sin(pMorph * Math.PI) * 34 * turb;
      const dissEase = pDiss * pDiss;

      for (let i = 0; i < N; i++) {
        const p = particles[i];
        // Stage 1: scattered -> PORTFOLIO
        const x1 = p.sx + (p.ax - p.sx) * pForm;
        const y1 = p.sy + (p.ay - p.sy) * pForm;

        // Stage 2: PORTFOLIO -> SKYLER with FBM-like turbulence
        const nx = Math.sin(p.seed + pMorph * 5.2 + p.ay * 0.015) * turbEnv;
        const ny = Math.cos(p.seed * 1.3 + pMorph * 4.7 + p.ax * 0.015) * turbEnv;
        let x = x1 + (p.bx - x1) * pMorph + nx;
        let y = y1 + (p.by - y1) * pMorph + ny;

        // Stage 3: FLIP align toward hero headline + smoke dispersion
        if (pDiss > 0) {
          x += flipDx * pDiss * 0.72 + p.vx * dissEase;
          y += flipDy * pDiss * 0.72 + p.vy * dissEase;
        }

        const alpha = (0.35 + 0.65 * pForm) * (1 - pDiss);
        if (alpha <= 0.02) continue;

        let rgb = palette.base;
        if (p.cyan && pMorph < 0.75) rgb = palette.cyan;
        else if (p.gold && pMorph > 0.2) {
          const gMix = clamp01((pMorph - 0.2) / 0.5);
          rgb = [
            Math.round(palette.base[0] + (palette.gold[0] - palette.base[0]) * gMix),
            Math.round(palette.base[1] + (palette.gold[1] - palette.base[1]) * gMix),
            Math.round(palette.base[2] + (palette.gold[2] - palette.base[2]) * gMix)
          ];
        }

        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
        const sz = p.size * (1 + pDiss * 0.9);
        ctx.fillRect(x, y, sz, sz);
      }

      if (t >= tEnd) {
        cleanup(false);
        return;
      }
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
  });
})();
