/* Hanging Memory Gallery enhancement for #leadership.
 * Preserves the original 4 Flip Cards and multi-event gallery from js/leadership-gallery.js,
 * suspending each card from an overhead curved rope + wooden/brass clip with restrained
 * pendulum sway and staggered drop-in entrance. */
(() => {
  const section = document.getElementById('leadership');
  const grid = section && section.querySelector('.leadership-grid');
  if (!section || !grid) return;

  const cards = Array.from(grid.querySelectorAll('.leadership-card.is-flip'));
  if (!cards.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TILTS = ['-2.1deg', '1.6deg', '-1.5deg', '2.1deg'];
  const DROPS = ['0px', '8px', '3px', '10px'];

  // 1. Add overhead curved rope + fairy-light accents (desktop 4-across)
  if (!grid.querySelector('.lh-rope-layer')) {
    const ropeLayer = document.createElement('div');
    ropeLayer.className = 'lh-rope-layer';
    ropeLayer.setAttribute('aria-hidden', 'true');
    ropeLayer.innerHTML = `
      <svg class="lh-rope-svg" viewBox="0 0 1200 64" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lhRopeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(218,178,108,0.35)"/>
            <stop offset="50%" stop-color="rgba(244,210,140,0.82)"/>
            <stop offset="100%" stop-color="rgba(218,178,108,0.35)"/>
          </linearGradient>
        </defs>
        <path class="lh-rope-shadow" d="M -10,14 Q 300,48 600,32 T 1210,14"/>
        <path class="lh-rope-cord" d="M -10,12 Q 300,46 600,30 T 1210,12"/>
        <g class="lh-fairy-bulbs">
          <circle cx="95" cy="22" r="3.4"/>
          <circle cx="215" cy="29" r="3.8"/>
          <circle cx="385" cy="33" r="3.4"/>
          <circle cx="520" cy="32" r="3.8"/>
          <circle cx="685" cy="28" r="3.4"/>
          <circle cx="835" cy="23" r="3.8"/>
          <circle cx="985" cy="19" r="3.4"/>
          <circle cx="1110" cy="15" r="3.8"/>
        </g>
      </svg>`;
    grid.classList.add('has-hanging-gallery');
    grid.prepend(ropeLayer);
  }

  // 2. Attach individual clip + twine hanger above each Flip Card
  cards.forEach((card, i) => {
    card.style.setProperty('--lh-tilt', TILTS[i % TILTS.length]);
    card.style.setProperty('--lh-drop', DROPS[i % DROPS.length]);
    card.style.setProperty('--lh-delay', `${i * 85}ms`);

    if (!card.querySelector('.lh-hanger')) {
      const hanger = document.createElement('span');
      hanger.className = 'lh-hanger';
      hanger.setAttribute('aria-hidden', 'true');
      hanger.innerHTML = `
        <span class="lh-pin"></span>
        <span class="lh-cord"></span>
        <span class="lh-clip"><i></i></span>`;
      card.prepend(hanger);
    }
  });

  // 3. Staggered hanging drop-in on scroll & navigation click
  function playHangingEntrance() {
    if (reduceMotion.matches) {
      grid.classList.add('lh-entered');
      return;
    }
    grid.classList.remove('lh-entered');
    void grid.offsetWidth;
    grid.classList.add('lh-entered');
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          playHangingEntrance();
          io.disconnect();
        }
      });
    }, { threshold: 0.16 });
    io.observe(grid);
  } else {
    grid.classList.add('lh-entered');
  }

  document.querySelectorAll('a[href="#leadership"]').forEach((link) => {
    link.addEventListener('click', () => {
      setTimeout(playHangingEntrance, 120);
    });
  });

  // Pause sway during ink transitions so snapshots stay crisp
  window.addEventListener('ink:prepare', () => grid.classList.add('lh-paused'));
  window.addEventListener('ink:complete', () => grid.classList.remove('lh-paused'));
  window.addEventListener('ink:cancel', () => grid.classList.remove('lh-paused'));
})();
