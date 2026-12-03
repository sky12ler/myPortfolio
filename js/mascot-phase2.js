/*
 * SKYLER — Phase 2: Living Oreny & Bluey, Interactive Mascot Guide & Explorer Rewards
 * -----------------------------------------------------------------------------------
 * Extends the existing window.SKY.mascot controller (no competing mascot system).
 * Feature-flagged independently via window.SKY.flags:
 *   - livingMascot     : Shared priority state machine, off-screen/hidden-tab pausing, pointer awareness
 *   - mascotTips       : Contextual non-intrusive speech bubbles + mute/dismiss toggle
 *   - mascotIdle       : 20s inactivity -> yawning/sleeping transition, wakes naturally on scroll/input
 *   - mascotEasterEggs : 5-tap cat burst, safe "meow" keyboard sequence (outside inputs), Help reveal
 *   - explorerProgress : 8-location collectible Paw Print Hunt from data/portfolio.json + Explorer Reward
 *   - mascotSound      : Optional Web Audio gentle UI/cat chimes (strictly OFF by default, user toggle)
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  if (document.body?.dataset?.projectSlug) return;

  const isEnabled = (f) => !SKY.flags || SKY.flags.isEnabled(f);
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const getTheme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  const getCatName = () => getTheme() === 'light' ? 'Bluey' : 'Oreny';

  /* =========================================================================
     1. OPTIONAL WEB AUDIO SOUND ENGINE (OFF BY DEFAULT — ZERO AUTOPLAY)
     ========================================================================= */
  const SOUND_KEY = 'skyler-sound-on';
  let soundOn = false;
  let audioCtx = null;

  try {
    soundOn = localStorage.getItem(SOUND_KEY) === '1';
  } catch (e) {}

  function playTone(kind = 'tap') {
    if (!isEnabled('mascotSound') || !soundOn || document.hidden) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (kind === 'celebrate') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (kind === 'meow') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(840, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(540, now + 0.24);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.28);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(580, now);
        osc.frequency.exponentialRampToValueAtTime(720, now + 0.08);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.14);
      }
    } catch (e) {}
  }

  function setSoundEnabled(on) {
    soundOn = Boolean(on);
    try { localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0'); } catch (e) {}
    document.querySelectorAll('[data-sound-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(soundOn));
      btn.textContent = soundOn ? '🔊 Sound: On' : '🔇 Sound: Off';
    });
    if (soundOn) playTone('tap');
  }

  /* =========================================================================
     2. SHARED MASCOT PRIORITY STATE MACHINE + OFF-SCREEN PAUSING
     ========================================================================= */
  const STATE_PRIORITY = {
    ambient: 1,
    idle: 2,
    walking: 3,
    section: 4,
    user: 5
  };

  const machine = {
    state: 'idle',
    priority: 1,
    section: 'top',
    idleTimeoutMs: 20000,
    idleTimer: 0,
    mutedTips: false
  };

  try { machine.mutedTips = localStorage.getItem('skyler-tips-muted') === '1'; } catch (e) {}

  function setState(nextState, priorityLevel = 'section', durationMs = 0) {
    const p = STATE_PRIORITY[priorityLevel] || 1;
    if (p < machine.priority) return false;
    machine.state = nextState;
    machine.priority = p;
    document.documentElement.dataset.mascotState = nextState;

    if (nextState === 'sleeping' || nextState === 'yawning') {
      document.documentElement.classList.add('mascot-is-sleeping');
    } else {
      document.documentElement.classList.remove('mascot-is-sleeping');
    }

    if (durationMs > 0) {
      clearTimeout(machine._resetT);
      machine._resetT = setTimeout(() => {
        machine.priority = 1;
        machine.state = 'idle';
        document.documentElement.dataset.mascotState = 'idle';
      }, durationMs);
    }
    return true;
  }

  function initOffscreenPausing() {
    if (!isEnabled('livingMascot')) return;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          entry.target.classList.toggle('is-offscreen-paused', !entry.isIntersecting);
        });
      }, { threshold: 0.02 });
      document.querySelectorAll('.scene-mascot-stage, .sky-mascot-companion').forEach(el => io.observe(el));
    }

    document.addEventListener('visibilitychange', () => {
      document.documentElement.classList.toggle('tab-is-hidden', document.hidden);
    });

    // Restrained pointer awareness on Hero mascot (Desktop fine pointer only, never moves layout bounds)
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion()) {
      const heroCat = document.querySelector('.sky-mascot-companion.is-hero .cat-art-img');
      if (heroCat) {
        window.addEventListener('pointermove', (e) => {
          if (document.hidden || window.scrollY > 500) return;
          const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
          heroCat.style.setProperty('--cat-tilt', `${(nx * 3.2).toFixed(2)}deg`);
        }, { passive: true });
      }
    }
  }

  /* =========================================================================
     3. CONTEXTUAL TIPS + MUTE CONTROL
     ========================================================================= */
  const SECTION_TIPS = {
    about: 'Tap any scoreboard panel to flip the mechanical digits!',
    work: 'Try the Airport Departure Board or click a flagship exhibit.',
    experience: 'Tap folders on the workstation monitor to switch logs.',
    stack: 'Click any star in the Skill Constellation to trace projects!',
    leadership: 'Flip a hanging card to open its Film Reel Memory Gallery.',
    achievements: 'Select any milestone to watch me walk the trail!'
  };

  function showTip(sectionId, customMsg) {
    if (!isEnabled('mascotTips') || machine.mutedTips) return;
    const msg = customMsg || SECTION_TIPS[sectionId];
    if (!msg) return;
    const stage = document.querySelector(`#${sectionId} .scene-mascot-stage`);
    const bubble = stage?.querySelector('.scene-mascot-bubble');
    if (!bubble) return;
    bubble.innerHTML = `<span>${msg}</span> <button type="button" class="tip-mute-btn" title="Mute companion tips" aria-label="Mute companion tips">Mute</button>`;
    bubble.classList.add('is-visible');
    bubble.querySelector('.tip-mute-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      machine.mutedTips = true;
      try { localStorage.setItem('skyler-tips-muted', '1'); } catch (err) {}
      bubble.classList.remove('is-visible');
    });
    clearTimeout(bubble._p2TipT);
    bubble._p2TipT = setTimeout(() => bubble.classList.remove('is-visible'), 4200);
  }

  /* =========================================================================
     4. NATURAL 20-SECOND IDLE BEHAVIOUR (YAWN/SLEEP -> WAKE ON SCROLL/INPUT)
     ========================================================================= */
  function initIdleLifecycle() {
    if (!isEnabled('mascotIdle')) return;

    function triggerIdleSleep() {
      if (document.hidden) return;
      setState('sleeping', 'idle');
      const heroBubble = document.querySelector('.sky-mascot-companion.is-hero .sky-mascot-bubble');
      if (heroBubble && window.scrollY < 400 && !machine.mutedTips) {
        heroBubble.textContent = `${getCatName()} is taking a cozy catnap… zZz`;
        heroBubble.classList.add('is-visible');
        setTimeout(() => heroBubble.classList.remove('is-visible'), 2600);
      }
    }

    function wakeFromIdle() {
      clearTimeout(machine.idleTimer);
      if (machine.state === 'sleeping' || machine.state === 'yawning') {
        machine.priority = 1;
        setState('waking', 'section', 900);
      }
      machine.idleTimer = setTimeout(triggerIdleSleep, machine.idleTimeoutMs);
    }

    ['scroll', 'pointerdown', 'keydown'].forEach(ev => {
      window.addEventListener(ev, wakeFromIdle, { passive: true });
    });
    machine.idleTimer = setTimeout(triggerIdleSleep, machine.idleTimeoutMs);

    SKY.mascot = SKY.mascot || {};
    SKY.mascot._triggerIdleNowForTest = triggerIdleSleep;
  }

  /* =========================================================================
     5. DISCOVERABLE EASTER EGGS (5-TAP, "meow" KEYWORD, HELP COMMAND)
     ========================================================================= */
  function showToast(msg) {
    let t = document.querySelector('.p1-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'p1-toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-visible');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('is-visible'), 2800);
  }

  function triggerMeowConfetti() {
    setState('celebrating', 'user', 2000);
    playTone('celebrate');
    showToast(`🐾 You found a secret! ${getCatName()} says meow!`);
    if (reducedMotion()) return;
    const layer = document.createElement('div');
    layer.className = 'p2-confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('span');
      s.textContent = i % 2 === 0 ? '🐾' : '✨';
      s.style.left = `${8 + i * 7.8}%`;
      s.style.animationDelay = `${(i % 4) * 90}ms`;
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 1800);
  }

  function initEasterEggs() {
    if (!isEnabled('mascotEasterEggs')) return;

    // 5 deliberate taps on any mascot -> celebratory purr + sound
    const taps = new WeakMap();
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.scene-mascot-btn, .sky-mascot-btn');
      if (!btn) return;
      playTone('meow');
      const now = performance.now();
      const rec = taps.get(btn) || { count: 0, last: 0 };
      rec.count = (now - rec.last < 2600) ? rec.count + 1 : 1;
      rec.last = now;
      taps.set(btn, rec);
      if (rec.count >= 5) {
        rec.count = 0;
        setState('celebrating', 'user', 2200);
        playTone('celebrate');
        showToast(`💛 Purrfect! ${getCatName()} loves the attention!`);
      }
    });

    // Safe "meow" keyboard sequence (strictly ignored when typing inside inputs/textareas/contenteditable)
    let buffer = '';
    window.addEventListener('keydown', (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key && e.key.length === 1) {
        buffer = (buffer + e.key.toLowerCase()).slice(-6);
        if (buffer.endsWith('meow')) {
          buffer = '';
          triggerMeowConfetti();
        }
      }
    });

    SKY.easterEggs = {
      triggerMeow: triggerMeowConfetti,
      showHelp: () => showToast('Secrets: Tap Oreny/Bluey 5×, type "meow", or find all 8 hidden Paw Prints!')
    };
  }

  /* =========================================================================
     6. EXPLORER PROGRESS — 8-LOCATION PAW PRINT HUNT (data/portfolio.json)
     ========================================================================= */
  async function initPawPrintHunt() {
    if (!isEnabled('explorerProgress')) return;

    const HUNT_KEY = 'skyler-paw-hunt';
    const data = await (SKY.getPortfolioData ? SKY.getPortfolioData() : Promise.resolve(SKY.getPortfolioDataSync?.() || {}));
    const paws = data.explorerPaws || [
      { id: 'paw-sky', label: 'The Sky', selector: '#top', corner: 'tr' },
      { id: 'paw-cafe', label: 'Cat Café', selector: '#about', corner: 'br' },
      { id: 'paw-work', label: 'Cloud Explorer', selector: '#work', corner: 'tr' },
      { id: 'paw-lab', label: 'Engineering Lab', selector: '#experience', corner: 'br' },
      { id: 'paw-study', label: 'Study Room', selector: '#stack', corner: 'tr' },
      { id: 'paw-gallery', label: 'Memory Gallery', selector: '#leadership', corner: 'br' },
      { id: 'paw-trail', label: 'Achievement Trail', selector: '#achievements', corner: 'tr' },
      { id: 'paw-academy', label: 'Little Academy', selector: '.edu-storybook', corner: 'br' }
    ];

    let found = new Set();
    try {
      const raw = JSON.parse(localStorage.getItem(HUNT_KEY) || '[]');
      if (Array.isArray(raw)) found = new Set(raw.filter(id => paws.some(p => p.id === id)));
    } catch (e) {}

    const saveFound = () => {
      try { localStorage.setItem(HUNT_KEY, JSON.stringify([...found])); } catch (e) {}
    };

    function syncProgressUI() {
      const label = `🐾 ${found.size} / ${paws.length} found`;
      document.querySelectorAll('[data-paw-progress]').forEach(el => { el.textContent = label; });
      document.querySelectorAll('.p2-paw-token').forEach(btn => {
        const isFound = found.has(btn.dataset.pawId);
        btn.classList.toggle('is-found', isFound);
        btn.setAttribute('aria-pressed', String(isFound));
      });
    }

    function openRewardModal() {
      let dlg = document.getElementById('p2-explorer-reward');
      if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'p2-explorer-reward';
        dlg.className = 'p2-reward-dialog';
        dlg.setAttribute('aria-label', 'SKYLER World Explorer Reward');
        const resumeHref = data.documents?.resume?.path || 'assets/latest cv/Hii Zi Wei CV.pdf';
        dlg.innerHTML = `
          <div class="p2-reward-card">
            <span class="p2-reward-badge">🏆 MASTER EXPLORER · 8 / 8 PAWS</span>
            <h3>Thank you for exploring SKYLER's World!</h3>
            <p>${getCatName()} is thrilled you discovered all 8 hidden paw prints across the Sky, Café, Cloud Explorer, Engineering Lab, Study Room, Memory Gallery, Achievement Trail, and Little Academy.</p>
            <div class="p2-reward-actions">
              <a class="button primary" href="${resumeHref}" target="_blank" rel="noopener">Download Résumé (PDF) ↗</a>
              <button type="button" class="button ghost" data-reward-close>Continue Exploring</button>
            </div>
          </div>
        `;
        document.body.appendChild(dlg);
        dlg.querySelector('[data-reward-close]')?.addEventListener('click', () => dlg.close());
        dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
      }
      if (!dlg.open) dlg.showModal();
    }

    function collectPaw(paw) {
      if (found.has(paw.id)) {
        showToast(`Already discovered ${paw.label} paw (${found.size} / ${paws.length})`);
        return;
      }
      found.add(paw.id);
      saveFound();
      syncProgressUI();
      setState('celebrating', 'user', 1800);
      playTone('celebrate');
      showToast(`🐾 Discovered ${paw.label} paw! (${found.size} / ${paws.length} found)`);
      if (found.size === paws.length) {
        setTimeout(openRewardModal, 360);
      }
    }

    // Mount subtle collectible paw tokens inside each configured environment
    paws.forEach(paw => {
      const host = document.querySelector(paw.selector);
      if (!host || host.querySelector(`[data-paw-id="${paw.id}"]`)) return;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `p2-paw-token is-${paw.corner || 'br'}`;
      btn.dataset.pawId = paw.id;
      btn.setAttribute('aria-label', `Collect hidden paw print in ${paw.label}`);
      btn.setAttribute('aria-pressed', String(found.has(paw.id)));
      btn.innerHTML = `<span aria-hidden="true">🐾</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        collectPaw(paw);
      });
      host.appendChild(btn);
    });

    // Integrate compact Progress + Reset + Sound Toggle inside Adventure Map & Mobile More drawer
    const mapHead = document.querySelector('#adventure-map-dialog .am-head');
    if (mapHead && !mapHead.querySelector('.p2-map-bar')) {
      const bar = document.createElement('div');
      bar.className = 'p2-map-bar';
      bar.innerHTML = `
        <span class="p2-paw-pill" data-paw-progress>🐾 ${found.size} / ${paws.length} found</span>
        <button type="button" class="p2-mini-btn" data-paw-reset>Reset Hunt</button>
        ${isEnabled('mascotSound') ? `<button type="button" class="p2-mini-btn" data-sound-toggle aria-pressed="${soundOn}">${soundOn ? '🔊 Sound: On' : '🔇 Sound: Off'}</button>` : ''}
      `;
      mapHead.after(bar);
      bar.querySelector('[data-paw-reset]')?.addEventListener('click', () => {
        found.clear();
        saveFound();
        syncProgressUI();
        showToast('Paw Print Hunt reset to 0 / 8.');
      });
      bar.querySelector('[data-sound-toggle]')?.addEventListener('click', () => setSoundEnabled(!soundOn));
    }

    const morePanel = document.getElementById('mobile-more-panel');
    if (morePanel && isEnabled('mascotSound') && !morePanel.querySelector('[data-sound-toggle]')) {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'mobile-more-tour-btn';
      sBtn.setAttribute('data-sound-toggle', '1');
      sBtn.setAttribute('aria-pressed', String(soundOn));
      sBtn.textContent = soundOn ? '🔊 Sound: On' : '🔇 Sound: Off';
      sBtn.addEventListener('click', () => setSoundEnabled(!soundOn));
      morePanel.appendChild(sBtn);
    }

    syncProgressUI();

    SKY.explorerProgress = {
      getFound: () => [...found],
      getTotal: () => paws.length,
      collect: (id) => { const p = paws.find(x => x.id === id); if (p) collectPaw(p); },
      reset: () => { found.clear(); saveFound(); syncProgressUI(); }
    };
  }

  /* =========================================================================
     BOOT PHASE 2 EXTENSIONS
     ========================================================================= */
  function boot() {
    SKY.mascot = SKY.mascot || {};
    SKY.mascot.setState = setState;
    SKY.mascot.getPhase2State = () => ({ ...machine });
    SKY.mascot.showTip = showTip;
    SKY.mascot.setSoundEnabled = setSoundEnabled;
    SKY.mascot.isSoundEnabled = () => soundOn;

    initOffscreenPausing();
    initIdleLifecycle();
    initEasterEggs();
    setTimeout(initPawPrintHunt, 160);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
