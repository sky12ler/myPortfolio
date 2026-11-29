(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = matchMedia('(pointer: coarse)').matches;
  const DIRECTION_BASE = 'assets/SKYLER_OS_Avatar_Pose_Pack/avatar/poses/';
  const ACTION_BASE = 'assets/SKYLER_OS_Casual_Expression_Action_Pack/avatar-casual-expansion/webp/';
  const DIRECTIONS = ['neutral','look-left','look-right','look-up','look-down','look-up-left','look-up-right','look-down-left','look-down-right'];
  const EXPRESSIONS = ['blink','smile','talking','curious','surprised','present-left','present-right','wave','thumbs-up','point-down'];
  const TIMING = Object.freeze({ deadZone: .18, hysteresis: .055, minimumHold: 150, interpolation: .13, inactivity: 2000 });

  class AvatarController {
    constructor({ name, root, image, expressive = false }) {
      this.name = name;
      this.root = root;
      this.image = image;
      this.expressive = expressive;
      this.visible = false;
      this.pointer = { x: innerWidth / 2, y: innerHeight / 2 };
      this.smoothed = { ...this.pointer };
      this.targetPose = 'neutral';
      this.currentPose = 'neutral';
      this.lastSwitch = 0;
      this.lastPointerMove = 0;
      this.lockUntil = 0;
      this.revision = 0;
      this.autoTimer = 0;
      this.returnTimer = 0;
      this.inactivityTimer = 0;
      this.lastExpression = '';
      this.destroyed = !root || !image;
      if (this.destroyed) return;
      this.image.dataset.poseType = 'direction';
      this.preloadDirections();
      if (expressive) this.bindTapExpression();
    }

    directionSource(pose) { return `${DIRECTION_BASE}${pose}.webp`; }
    actionSource(pose) { return `${ACTION_BASE}${pose}.webp`; }

    preloadDirections() {
      DIRECTIONS.forEach(pose => this.preload(this.directionSource(pose)));
    }

    preload(src) {
      const asset = new Image();
      asset.src = src;
      if (asset.decode) asset.decode().catch(() => {});
      return asset;
    }

    async setPose(pose, type = 'direction', force = false) {
      if (this.destroyed || reducedMotion || document.hidden || !this.visible) return;
      const now = performance.now();
      if (!force && (pose === this.currentPose || now < this.lockUntil || now - this.lastSwitch < TIMING.minimumHold)) return;
      const src = type === 'action' ? this.actionSource(pose) : this.directionSource(pose);
      const requestId = ++this.revision;
      const asset = this.preload(src);
      try { if (asset.decode) await asset.decode(); } catch { return; }
      if (requestId !== this.revision || document.hidden || !this.visible) return;
      this.image.classList.add('avatar-switching');
      this.image.dataset.poseType = type;
      this.image.src = src;
      this.currentPose = pose;
      this.lastSwitch = performance.now();
      requestAnimationFrame(() => this.image.classList.remove('avatar-switching'));
    }

    updatePointer(x, y, active = true) {
      this.pointer.x = x;
      this.pointer.y = y;
      if (active) {
        this.lastPointerMove = performance.now();
        if (this.expressive) {
          clearTimeout(this.autoTimer);
          clearTimeout(this.inactivityTimer);
          this.inactivityTimer = setTimeout(() => {
            this.lastPointerMove = 0;
            this.lockUntil = 0;
            this.setPose('neutral', 'direction', true);
            this.scheduleAutomaticExpression(120);
          }, TIMING.inactivity);
        }
      }
    }

    cursorActive() { return performance.now() - this.lastPointerMove < TIMING.inactivity; }

    calculateDirection() {
      const rect = this.root.getBoundingClientRect();
      const headX = rect.left + rect.width * .5;
      const headY = rect.top + rect.height * (this.name === 'home' ? .29 : .34);
      const dx = (this.smoothed.x - headX) / Math.max(rect.width * .68, 1);
      const dy = (this.smoothed.y - headY) / Math.max(rect.height * .52, 1);
      const heldHorizontal = this.targetPose.includes('left') || this.targetPose.includes('right');
      const heldVertical = this.targetPose.includes('up') || this.targetPose.includes('down');
      const xLimit = heldHorizontal ? TIMING.deadZone - TIMING.hysteresis : TIMING.deadZone + TIMING.hysteresis;
      const yLimit = heldVertical ? TIMING.deadZone - TIMING.hysteresis : TIMING.deadZone + TIMING.hysteresis;
      const horizontal = Math.abs(dx) > xLimit ? (dx < 0 ? 'left' : 'right') : '';
      const vertical = Math.abs(dy) > yLimit ? (dy < 0 ? 'up' : 'down') : '';
      return vertical && horizontal ? `look-${vertical}-${horizontal}` : vertical ? `look-${vertical}` : horizontal ? `look-${horizontal}` : 'neutral';
    }

    tick() {
      if (this.destroyed || reducedMotion || !this.visible || document.hidden) return;
      if (this.name === 'about' && this.skillElement?.isConnected) {
        const target = this.skillElement.getBoundingClientRect();
        this.pointer.x = target.left + target.width / 2;
        this.pointer.y = target.top + target.height / 2;
      }
      this.smoothed.x += (this.pointer.x - this.smoothed.x) * TIMING.interpolation;
      this.smoothed.y += (this.pointer.y - this.smoothed.y) * TIMING.interpolation;
      this.targetPose = this.calculateDirection();
      if (performance.now() < this.lockUntil) return;
      if (this.name === 'about' || this.cursorActive()) this.setPose(this.targetPose);
    }

    playExpression(pose, duration = 760, force = false) {
      if (!this.expressive || !EXPRESSIONS.includes(pose) || (!force && this.cursorActive())) return false;
      this.lockUntil = performance.now() + duration;
      this.setPose(pose, 'action', true);
      clearTimeout(this.returnTimer);
      this.returnTimer = setTimeout(() => {
        this.lockUntil = 0;
        this.targetPose = 'neutral';
        this.setPose('neutral', 'direction', true);
      }, duration);
      return true;
    }

    scheduleAutomaticExpression(initialDelay) {
      if (!this.expressive || reducedMotion) return;
      clearTimeout(this.autoTimer);
      this.autoTimer = setTimeout(() => {
        if (this.visible && !document.hidden && !this.cursorActive() && performance.now() >= this.lockUntil) {
          const choices = EXPRESSIONS.filter(pose => pose !== this.lastExpression);
          const pose = choices[Math.floor(Math.random() * choices.length)];
          this.lastExpression = pose;
          this.playExpression(pose, pose === 'blink' ? 360 : 780 + Math.random() * 320);
        }
        this.scheduleAutomaticExpression();
      }, initialDelay ?? (3000 + Math.random() * 2000));
    }

    playWelcome() {
      if (!this.expressive || reducedMotion) return;
      this.lastPointerMove = performance.now() + 4700;
      this.lockUntil = performance.now() + 4550;
      setTimeout(() => this.setPose('wave', 'action', true), 1500);
      setTimeout(() => this.setPose('smile', 'action', true), 2950);
      setTimeout(() => {
        this.lockUntil = 0;
        this.lastPointerMove = 0;
        this.setPose('neutral', 'direction', true);
        this.scheduleAutomaticExpression();
      }, 4550);
    }

    lookAt(x, y) {
      this.updatePointer(x, y, false);
      this.smoothed.x = x;
      this.smoothed.y = y;
      this.targetPose = this.calculateDirection();
      this.setPose(this.targetPose, 'direction', true);
    }

    recover() {
      this.lockUntil = 0;
      this.lastPointerMove = 0;
      this.targetPose = 'neutral';
      this.setPose('neutral', 'direction', true);
    }

    bindTapExpression() {
      this.root.tabIndex = 0;
      this.root.setAttribute('role', 'button');
      this.root.setAttribute('aria-label', 'Change Skyler avatar expression');
      const react = event => {
        if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
        if (event.type === 'keydown') event.preventDefault();
        event.stopPropagation();
        this.root.classList.add('avatar-hint-dismissed');
        this.lastPointerMove = 0;
        clearTimeout(this.autoTimer);
        const choices = EXPRESSIONS.filter(pose => pose !== this.lastExpression && pose !== 'blink');
        const pose = choices[Math.floor(Math.random() * choices.length)];
        this.lastExpression = pose;
        this.playExpression(pose, 980, true);
        this.scheduleAutomaticExpression();
      };
      this.root.addEventListener('pointerdown', react);
      this.root.addEventListener('keydown', react);
    }
  }

  const home = new AvatarController({ name: 'home', root: document.querySelector('.hero-avatar-main'), image: document.querySelector('[data-avatar-context="hero"]'), expressive: true });
  const about = new AvatarController({ name: 'about', root: document.querySelector('.atom-nucleus'), image: document.querySelector('[data-avatar-context="about"]') });
  const controllers = [home, about].filter(controller => !controller.destroyed);

  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    const controller = entry.target.classList.contains('cinematic-hero') ? home : about;
    controller.visible = entry.isIntersecting;
    if (!entry.isIntersecting) controller.revision += 1;
  }), { threshold: .08, rootMargin: '80px 0px' });
  const heroSection = document.querySelector('.cinematic-hero');
  const aboutSection = document.querySelector('.atom-about');
  if (heroSection) sectionObserver.observe(heroSection);
  if (aboutSection) sectionObserver.observe(aboutSection);

  let frame = 0;
  const animate = () => {
    controllers.forEach(controller => controller.tick());
    frame = requestAnimationFrame(animate);
  };
  if (!reducedMotion) frame = requestAnimationFrame(animate);

  addEventListener('pointermove', event => {
    if (coarsePointer) return;
    controllers.forEach(controller => controller.updatePointer(event.clientX, event.clientY));
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => controllers.forEach(controller => controller.recover()));
  about.root?.addEventListener('pointerdown', event => {
    if (!coarsePointer) return;
    about.lookAt(event.clientX, event.clientY);
    setTimeout(() => about.recover(), 900);
  });

  addEventListener('skyler:skill-focus', event => {
    if (!event.detail?.active) {
      about.skillElement = null;
      about.lockUntil = 0;
      about.updatePointer(event.detail?.pointerX ?? innerWidth / 2, event.detail?.pointerY ?? innerHeight / 2, false);
      return;
    }
    about.skillElement = event.detail.element || null;
    about.lockUntil = 0;
    about.lookAt(event.detail.x, event.detail.y);
  });

  if (!home.destroyed) {
    home.visible = true;
    if (document.documentElement.classList.contains('intro-pending')) {
      addEventListener('intro:reveal', () => home.playWelcome(), { once: true });
    } else {
      home.playWelcome();
    }
  }

  let inkPaused = false;
  addEventListener('ink:prepare', () => {
    inkPaused = true;
    cancelAnimationFrame(frame);
  });
  const resumeAfterInk = () => {
    inkPaused = false;
    if (!document.hidden && !reducedMotion) frame = requestAnimationFrame(animate);
  };
  addEventListener('ink:complete', resumeAfterInk);
  addEventListener('ink:cancel', resumeAfterInk);

  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    if (!document.hidden && !reducedMotion && !inkPaused) frame = requestAnimationFrame(animate);
  });
})();
