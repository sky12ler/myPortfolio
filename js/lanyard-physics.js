/*
 * SKYLER — Physics-Based REAL ME Identity Lanyard & Collision-Prevention System
 * -----------------------------------------------------------------------------
 * Replaces the static .real-me-card with a connected woven lanyard, metallic
 * clasp, and identity badge driven by frame-rate-independent 2D rope + pendulum
 * physics, constrained to a measured collision-free safe zone.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const P = () => (window.SKYLER_PARAMS?.lanyard) || {};

  let stage, svg, strapBack, strapFront, strapEdge, strapTextPath, claspGroup, badge;
  let hero, avatarEl, copyEl, disciplinesEl, headerEl;
  let rafId = 0, lastTs = 0, idleTimer = 0, ro = null, io = null;
  let initialized = false, frozen = false, inView = true, dropped = false;
  let dragging = false, dragPointerId = null, dragOffset = { x: 0, y: 0 };

  // Cached layout & collision-safe envelope (recomputed only on resize/bounds change)
  const bounds = {
    stacked: false,
    anchorX: 0, anchorY: 0,
    ropeLen: 110,
    badgeW: 245, badgeH: 340,
    safeMinX: 0, safeMaxX: 0, safeMaxY: 0,
    maxSwingRad: 0.1, maxRotRad: 0.09,
    dropStartY: -220
  };

  // Physics state (clasp position in stage-local px, badge angle in rad)
  const sim = {
    cx: 0, cy: 0, vx: 0, vy: 0,
    theta: 0, omega: 0,
    settled: true
  };

  function buildDOM() {
    hero = document.querySelector('.cinematic-hero');
    const oldCard = document.querySelector('.real-me-card');
    if (!hero || !oldCard) return false;

    avatarEl = hero.querySelector('.hero-avatar-main');
    copyEl = hero.querySelector('.hero-copy-cinema');
    disciplinesEl = hero.querySelector('.hero-disciplines');
    headerEl = document.querySelector('.site-header');

    const imgSrc = oldCard.querySelector('.real-photo img')?.getAttribute('src') || 'img/profile.png';
    const imgAlt = oldCard.querySelector('.real-photo img')?.getAttribute('alt') || 'Skyler Hii Zi Wei in professional attire';
    const bubbleHTML = oldCard.querySelector('.welcome-bubble')?.outerHTML || '';

    stage = document.createElement('div');
    stage.className = 'lanyard-stage';
    stage.setAttribute('aria-label', 'Skyler hanging identity badge');

    const ns = 'http://www.w3.org/2000/svg';
    svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'lanyard-strap-svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `
      <defs>
        <linearGradient id="lanyardMetalGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e5eaef"/>
          <stop offset="45%" stop-color="#8b97a3"/>
          <stop offset="100%" stop-color="#48535e"/>
        </linearGradient>
        <path id="lanyardTextPath" d="M0,0 L0,100" />
      </defs>
      <path class="lanyard-strap-back" d="" />
      <path class="lanyard-strap-front" d="" />
      <path class="lanyard-strap-edge" d="" />
      <text class="lanyard-strap-text"><textPath href="#lanyardTextPath" startOffset="12%">SKYLER • SKYLER • SKYLER •</textPath></text>
      <g class="lanyard-clasp">
        <rect class="lanyard-clasp-metal" x="-7" y="-13" width="14" height="11" rx="3"/>
        <circle class="lanyard-clasp-metal" cx="0" cy="-1" r="4.5"/>
        <rect class="lanyard-clasp-metal" x="-2.2" y="1" width="4.4" height="10" rx="2"/>
      </g>
    `;

    strapBack = svg.querySelector('.lanyard-strap-back');
    strapFront = svg.querySelector('.lanyard-strap-front');
    strapEdge = svg.querySelector('.lanyard-strap-edge');
    strapTextPath = svg.querySelector('#lanyardTextPath');
    claspGroup = svg.querySelector('.lanyard-clasp');

    badge = document.createElement('aside');
    badge.className = 'real-me-badge';
    badge.setAttribute('aria-label', "Skyler's real professional identity badge");
    badge.innerHTML = `
      <div class="badge-slot-wrap"><span class="badge-slot" aria-hidden="true"></span></div>
      <div class="real-me-bar"><i></i><i></i><i></i><span>SKYLER // REAL ME</span><b class="cyan-dot" aria-hidden="true"></b></div>
      <div class="real-photo"><img src="${imgSrc}" alt="${imgAlt}"></div>
      <div class="real-me-meta"><strong>Hii Zi Wei</strong><span>AI + CLOUD ENGINEER</span></div>
      <div class="badge-barcode" aria-hidden="true"></div>
      ${bubbleHTML}
    `;

    stage.append(svg, badge);
    oldCard.replaceWith(stage);
    return true;
  }

  function tierParams(vw) {
    const cfg = P();
    const sw = cfg.swing || {};
    const rt = cfg.rotation || {};
    if (vw >= 1360) return { deg: sw.xl ?? 7, rot: rt.xl ?? 6 };
    if (vw >= 1024) return { deg: sw.laptop ?? 4.5, rot: rt.laptop ?? 4 };
    if (vw >= 768)  return { deg: sw.tablet ?? 3, rot: rt.tablet ?? 3 };
    if (vw >= 430)  return { deg: sw.mobile ?? 2, rot: rt.mobile ?? 2.5 };
    return { deg: sw.narrow ?? 1.2, rot: rt.narrow ?? 1.5 };
  }

  function updateBounds() {
    if (!initialized || !hero || !badge) return;
    const cfg = P();
    const vw = window.innerWidth;
    const margin = cfg.protectMargin ?? 18;
    const minW = cfg.minBadgeWidth ?? 118;

    // Reset stacked class briefly to measure hero & avatar in natural layout
    const wasStacked = stage.classList.contains('is-stacked');
    if (wasStacked) stage.classList.remove('is-stacked');

    const heroRect = hero.getBoundingClientRect();
    const headerRect = headerEl ? headerEl.getBoundingClientRect() : { bottom: 64 };
    const avatarRect = avatarEl ? avatarEl.getBoundingClientRect() : null;
    const discRect = disciplinesEl ? disciplinesEl.getBoundingClientRect() : null;

    // Account for action-pose expansion (-7% inset on .responsive-avatar[data-pose-type="action"])
    const avatarRight = avatarRect ? avatarRect.right + Math.max(12, avatarRect.width * 0.04) : heroRect.left + heroRect.width * 0.62;
    const topClear = Math.max(headerRect.bottom + 8, heroRect.top + 8) - heroRect.top;
    const bottomLimit = discRect && vw > 820 ? (discRect.top - heroRect.top - 16) : (heroRect.height - 16);

    const availLeft = (avatarRight - heroRect.left) + margin;
    const availRight = heroRect.width - 16;
    const availWidth = availRight - availLeft;
    const availHeight = bottomLimit - topClear;

    const useStacked = vw <= 820 || availWidth < minW + 16 || availHeight < 250;

    if (useStacked) {
      stage.classList.add('is-stacked');
      bounds.stacked = true;
      const stageRect = stage.getBoundingClientRect();
      const targetW = Math.max(minW, Math.min(200, Math.round(stageRect.width * 0.46)));
      badge.style.width = `${targetW}px`;
      const bRect = badge.getBoundingClientRect();
      bounds.badgeW = bRect.width || targetW;
      bounds.badgeH = bRect.height || targetW * 1.45;

      const stageH = Math.max(bounds.badgeH + 74, 280);
      stage.style.height = `${Math.round(stageH)}px`;

      bounds.anchorX = stageRect.width * 0.5;
      bounds.anchorY = 4;
      bounds.ropeLen = Math.max(42, stageH - bounds.badgeH - 18);
      bounds.safeMinX = bounds.badgeW * 0.5 + 8;
      bounds.safeMaxX = stageRect.width - bounds.badgeW * 0.5 - 8;
      bounds.safeMaxY = stageH - bounds.badgeH - 6;
      bounds.dropStartY = -(bounds.badgeH * 0.55);
    } else {
      stage.classList.remove('is-stacked');
      stage.style.height = '';
      bounds.stacked = false;

      // Choose badge width that fits comfortably inside right-side collision-free zone
      const preferredW = vw >= 1400 ? 252 : vw >= 1180 ? 225 : 185;
      const maxFitW = Math.min(preferredW, Math.floor((availWidth - 22) * 0.94));
      const targetW = Math.max(minW, maxFitW);
      badge.style.width = `${targetW}px`;

      const bRect = badge.getBoundingClientRect();
      bounds.badgeW = bRect.width || targetW;
      bounds.badgeH = bRect.height || targetW * 1.45;

      const tier = tierParams(vw);
      const maxRot = (tier.rot * Math.PI) / 180;
      // Rotated horizontal half-envelope so corners never touch the avatar
      const rotHalfW = (bounds.badgeW * 0.5) * Math.cos(maxRot) + bounds.badgeH * Math.sin(maxRot) * 0.55;

      bounds.safeMinX = availLeft + rotHalfW + 6;
      bounds.safeMaxX = Math.max(bounds.safeMinX + 4, availRight - rotHalfW - 4);
      bounds.anchorX = (bounds.safeMinX + bounds.safeMaxX) * 0.5;
      bounds.anchorY = topClear;

      const maxRope = Math.max(48, bottomLimit - bounds.anchorY - bounds.badgeH - 12);
      const idealRope = Math.min(130, Math.max(54, availHeight * 0.24));
      bounds.ropeLen = Math.min(idealRope, maxRope);
      bounds.safeMaxY = bottomLimit - bounds.badgeH - 4;
      bounds.dropStartY = bounds.anchorY - bounds.badgeH * 0.5 - (cfg.dropStartOffset ?? 60);
    }

    const tier = tierParams(vw);
    const maxSafeSwing = Math.atan2(Math.max(4, (bounds.safeMaxX - bounds.safeMinX) * 0.45), Math.max(40, bounds.ropeLen));
    bounds.maxSwingRad = Math.min((tier.deg * Math.PI) / 180, maxSafeSwing);
    bounds.maxRotRad = (tier.rot * Math.PI) / 180;

    if (!dropped || SKY.flags?.reduced) {
      placeAtRest();
    } else {
      clampToSafeZone();
      render();
    }
  }

  function placeAtRest() {
    sim.cx = bounds.anchorX;
    sim.cy = Math.min(bounds.anchorY + bounds.ropeLen, bounds.safeMaxY);
    sim.vx = 0;
    sim.vy = 0;
    sim.theta = 0;
    sim.omega = 0;
    sim.settled = true;
    render();
  }

  function clampToSafeZone() {
    if (sim.cx < bounds.safeMinX) { sim.cx = bounds.safeMinX; if (sim.vx < 0) sim.vx *= -0.35; }
    if (sim.cx > bounds.safeMaxX) { sim.cx = bounds.safeMaxX; if (sim.vx > 0) sim.vx *= -0.35; }
    if (sim.cy > bounds.safeMaxY) { sim.cy = bounds.safeMaxY; if (sim.vy > 0) sim.vy *= -0.25; }
    if (sim.theta > bounds.maxRotRad) { sim.theta = bounds.maxRotRad; sim.omega *= -0.3; }
    if (sim.theta < -bounds.maxRotRad) { sim.theta = -bounds.maxRotRad; sim.omega *= -0.3; }
  }

  function render() {
    if (!badge || !svg) return;
    const bx = sim.cx - bounds.badgeW * 0.5;
    const by = sim.cy;
    const deg = (sim.theta * 180) / Math.PI;
    badge.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0) rotate(${deg.toFixed(3)}deg)`;

    const ax = bounds.anchorX;
    const ay = bounds.anchorY;
    const gap = P().strapGap ?? 9;
    const dx = sim.cx - ax;
    const dy = sim.cy - ay;
    const dist = Math.hypot(dx, dy);
    // Natural slack curve when strap isn't taut yet (during drop)
    const slack = Math.max(0, bounds.ropeLen - dist);
    const bow = Math.min(28, slack * 0.35);

    const lx1 = ax - gap, lx2 = ax + gap;
    const cxMid = sim.cx;
    const cyAttach = sim.cy - 4;
    const mxLeft = (lx1 + cxMid) * 0.5 - bow * 0.7;
    const mxRight = (lx2 + cxMid) * 0.5 + bow * 0.7;
    const myMid = (ay + cyAttach) * 0.5;

    const backD = `M ${lx2.toFixed(1)} ${ay.toFixed(1)} Q ${mxRight.toFixed(1)} ${myMid.toFixed(1)} ${cxMid.toFixed(1)} ${cyAttach.toFixed(1)}`;
    const frontD = `M ${lx1.toFixed(1)} ${ay.toFixed(1)} Q ${mxLeft.toFixed(1)} ${myMid.toFixed(1)} ${cxMid.toFixed(1)} ${cyAttach.toFixed(1)}`;

    strapBack.setAttribute('d', backD);
    strapFront.setAttribute('d', frontD);
    strapEdge.setAttribute('d', frontD);
    strapTextPath.setAttribute('d', frontD);
    claspGroup.setAttribute('transform', `translate(${cxMid.toFixed(1)}, ${cyAttach.toFixed(1)}) rotate(${(deg * 0.65).toFixed(2)})`);
  }

  function step(ts) {
    if (!initialized || frozen || !inView || document.hidden) { rafId = 0; return; }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.032, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (!dragging) {
      const cfg = P();
      const g = cfg.gravity ?? 2400;
      const k = cfg.ropeStiffness ?? 620;
      const rDamp = cfg.ropeDamping ?? 9;
      const air = cfg.airDamping ?? 0.9;
      const bDamp = cfg.badgeDamping ?? 2.6;

      let fx = 0;
      let fy = g;

      const dx = sim.cx - bounds.anchorX;
      const dy = sim.cy - bounds.anchorY;
      const dist = Math.hypot(dx, dy) || 0.001;

      if (dist > bounds.ropeLen) {
        const nx = dx / dist;
        const ny = dy / dist;
        const stretch = dist - bounds.ropeLen;
        const vRad = sim.vx * nx + sim.vy * ny;
        const tension = k * stretch + rDamp * vRad;
        if (tension > 0) {
          fx -= tension * nx;
          fy -= tension * ny;
        }
      }

      sim.vx = (sim.vx + fx * dt) * Math.exp(-air * dt);
      sim.vy = (sim.vy + fy * dt) * Math.exp(-air * dt);
      sim.cx += sim.vx * dt;
      sim.cy += sim.vy * dt;

      // Couple badge tilt to pendulum angle & horizontal acceleration
      const targetTheta = Math.atan2(sim.cx - bounds.anchorX, Math.max(40, sim.cy - bounds.anchorY)) * 0.72 - sim.vx * 0.00055;
      const alpha = (targetTheta - sim.theta) * 32 - sim.omega * bDamp;
      sim.omega += alpha * dt;
      sim.theta += sim.omega * dt;

      clampToSafeZone();
      render();

      const energy = Math.abs(sim.vx) + Math.abs(sim.vy) + Math.abs(sim.omega) * 120 + Math.abs(sim.theta) * 40 + Math.abs(sim.cy - (bounds.anchorY + bounds.ropeLen));
      if (energy < 0.85) {
        placeAtRest();
        rafId = 0;
        lastTs = 0;
        scheduleIdleNudge();
        return;
      }
    } else {
      render();
    }

    rafId = requestAnimationFrame(step);
  }

  function wake() {
    if (frozen || !inView || document.hidden || SKY.flags?.reduced) return;
    sim.settled = false;
    if (!rafId) { lastTs = 0; rafId = requestAnimationFrame(step); }
  }

  function scheduleIdleNudge() {
    clearTimeout(idleTimer);
    if (frozen || SKY.flags?.reduced) return;
    const [minS, maxS] = P().idleEvery || [7, 12];
    const delay = (minS + Math.random() * (maxS - minS)) * 1000;
    idleTimer = setTimeout(() => {
      if (!frozen && inView && !document.hidden && sim.settled && !dragging) {
        const dir = Math.random() > 0.5 ? 1 : -1;
        sim.vx += dir * (P().idleImpulse ?? 10);
        wake();
      }
      scheduleIdleNudge();
    }, delay);
  }

  function bindInteraction() {
    const coarse = matchMedia('(pointer: coarse)').matches;
    badge.addEventListener('pointerdown', e => {
      if (frozen || SKY.flags?.reduced) return;
      if (coarse) {
        // On touch devices: gentle bounded nudge on tap without hijacking vertical scroll
        sim.vx += (Math.random() > 0.5 ? 1 : -1) * 42;
        sim.omega += (Math.random() > 0.5 ? 1 : -1) * 0.45;
        wake();
        return;
      }
      dragging = true;
      dragPointerId = e.pointerId;
      badge.classList.add('is-dragging');
      badge.setPointerCapture(e.pointerId);
      const stageRect = stage.getBoundingClientRect();
      dragOffset.x = (e.clientX - stageRect.left) - sim.cx;
      dragOffset.y = (e.clientY - stageRect.top) - sim.cy;
      wake();
    });

    badge.addEventListener('pointermove', e => {
      if (!dragging || e.pointerId !== dragPointerId) return;
      const stageRect = stage.getBoundingClientRect();
      const targetX = (e.clientX - stageRect.left) - dragOffset.x;
      const targetY = (e.clientY - stageRect.top) - dragOffset.y;
      const prevX = sim.cx, prevY = sim.cy;
      sim.cx = Math.max(bounds.safeMinX, Math.min(bounds.safeMaxX, targetX));
      sim.cy = Math.max(bounds.anchorY + 24, Math.min(bounds.safeMaxY, targetY));
      sim.vx = Math.max(-280, Math.min(280, (sim.cx - prevX) * 28));
      sim.vy = Math.max(-280, Math.min(280, (sim.cy - prevY) * 28));
      sim.theta = Math.max(-bounds.maxRotRad, Math.min(bounds.maxRotRad, (sim.cx - bounds.anchorX) * 0.0028));
      render();
    });

    const endDrag = e => {
      if (!dragging || (e.pointerId !== undefined && e.pointerId !== dragPointerId)) return;
      dragging = false;
      dragPointerId = null;
      badge.classList.remove('is-dragging');
      wake();
    };
    badge.addEventListener('pointerup', endDrag);
    badge.addEventListener('pointercancel', endDrag);
  }

  const api = SKY.lanyard = {
    initialise() {
      if (initialized) return;
      if (!buildDOM()) return;
      initialized = true;
      updateBounds();
      bindInteraction();

      if (window.ResizeObserver) {
        let timer = 0;
        ro = new ResizeObserver(() => {
          clearTimeout(timer);
          timer = setTimeout(() => api.updateBounds(), 90);
        });
        ro.observe(hero);
        if (avatarEl) ro.observe(avatarEl);
      }
      if (window.IntersectionObserver) {
        io = new IntersectionObserver(entries => {
          inView = entries[0]?.isIntersecting ?? true;
          if (!inView && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          else if (inView && !sim.settled) wake();
        }, { threshold: 0.05 });
        io.observe(hero);
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        else if (!document.hidden && !sim.settled) wake();
      });

      // If there's no intro pending, drop immediately
      if (!document.documentElement.classList.contains('intro-pending')) {
        setTimeout(() => api.drop(), 350);
      }
    },
    drop() {
      if (!initialized) return;
      dropped = true;
      updateBounds();
      if (SKY.flags?.reduced) { placeAtRest(); return; }
      const cfg = P();
      sim.cx = bounds.anchorX;
      sim.cy = bounds.dropStartY;
      sim.vx = cfg.initialPush ?? 55;
      sim.vy = 140;
      sim.theta = ((cfg.initialTilt ?? 5) * Math.PI) / 180;
      sim.omega = 0;
      wake();
    },
    pause() { frozen = true; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } },
    resume() { frozen = false; if (!sim.settled) wake(); },
    freeze() { api.pause(); render(); },
    unfreeze() { api.resume(); },
    settle() { dropped = true; placeAtRest(); },
    updateBounds,
    getState() { return { initialized, bounds: { ...bounds }, sim: { ...sim } }; },
    destroy() {
      api.pause();
      clearTimeout(idleTimer);
      ro?.disconnect();
      io?.disconnect();
      initialized = false;
    }
  };

  // Lifecycle hooks for Ink Bleed
  SKY.on?.('ink:prepare', () => api.freeze());
  SKY.on?.('ink:complete', () => api.unfreeze());
  SKY.on?.('ink:cancel', () => api.unfreeze());

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => api.initialise());
  else api.initialise();
})();
