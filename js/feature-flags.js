/*
 * SKYLER — Feature Flag Configuration
 * ---------------------------------------------------------------------------
 * Independently toggle optional enhancements without deleting code.
 * Override at runtime via:
 *   1. window.SKYLER_FLAGS = { askSkyler: false } before script load, or
 *   2. localStorage.setItem('skyler-flags', JSON.stringify({ visitorJourney: false }))
 *   3. URL query ?flags=commandPalette:0,visitorJourney:0 (testing convenience)
 */
(() => {
  const DEFAULTS = {
    commandPalette: true,
    askSkyler: true,
    visitorJourney: true,
    heroRefinement: true,
    livingMascot: true,
    mascotTips: true,
    mascotIdle: true,
    mascotEasterEggs: true,
    explorerProgress: true,
    mascotSound: true,
    caseStudyMetrics: true,
    evidenceLabels: true,
    interactiveDemos: true,
    projectSharing: true,
    connectedTechChips: true,
    readingProgress: true,
    bidirectionalConstellation: true,
    skillDepthLabels: true,
    experienceTerminal: true,
    experienceActivities: true,
    leadershipImpact: true,
    achievementMedals: true,
    achievementSummary: true,
    credentialProgress: true,
    mobileHireMe: true,
    sharedMobileSheets: true,
    mobileSnapCarousels: true,
    stickyProjectFilters: true,
    adaptiveMiniHeader: true,
    lightweightVisuals: true,
    mobileHaptics: true,
    cinematicThemeRefinement: true,
    sharedElementTransitions: true,
    catLoadingState: true,
    customDesktopCursor: true,
    scrollAtmosphere: true,
    sceneAccents: true,
    privacyAnalytics: true,
    adaptiveImageLoading: true,
    lazyInteractiveModules: true,
    optionalAdvancedMotion: true
  };

  let stored = {};
  try {
    const raw = localStorage.getItem('skyler-flags');
    if (raw) stored = JSON.parse(raw) || {};
  } catch (e) {}

  const query = {};
  try {
    const q = new URLSearchParams(location.search).get('flags');
    if (q) {
      q.split(',').forEach(pair => {
        const [k, v] = pair.split(':').map(s => s.trim());
        if (k && k in DEFAULTS) query[k] = v !== '0' && v !== 'false';
      });
    }
  } catch (e) {}

  const merged = Object.assign({}, DEFAULTS, window.SKYLER_FLAGS || {}, stored, query);

  const api = {
    isEnabled(flag) {
      return Boolean(merged[flag]);
    },
    getAll() {
      return { ...merged };
    },
    set(flag, value) {
      if (!(flag in DEFAULTS)) return;
      merged[flag] = Boolean(value);
      try { localStorage.setItem('skyler-flags', JSON.stringify(merged)); } catch (e) {}
    },
    reset() {
      Object.assign(merged, DEFAULTS);
      try { localStorage.removeItem('skyler-flags'); } catch (e) {}
    }
  };

  window.SKY = window.SKY || {};
  window.SKY.flags = Object.assign(window.SKY.flags || {}, api);
  window.SKYLER_FLAGS = merged;
})();
