/*
 * SKYLER — tunable animation & design parameters
 * -----------------------------------------------------------------------------
 * Every enhancement (opening, lanyard, theme switch, ink bleed, marquee, dock)
 * reads its numbers from here. Edit values and refresh — no build step needed.
 * Times are in seconds unless the key ends in "Ms". Distances are CSS pixels.
 */
window.SKYLER_PARAMS = {
  intro: {
    frequency: 'always',       // 'always' (replays on reload) | 'never'  (dev: ?intro=1 / ?intro=0)
    desktop: { form: 0.8, morphStart: 0.85, morphEnd: 1.7, dissolveStart: 1.72, end: 2.35 },
    mobile:  { form: 0.55, morphStart: 0.6, morphEnd: 1.2, dissolveStart: 1.2, end: 1.7 },
    particles: { high: 16000, desktop: 9000, tablet: 4500, mobile: 2600, low: 1000 },
    morphTurbulence: 1.0,      // arc + noise amplitude while PORTFOLIO morphs into SKYLER
    smokeIntensity: 0.55,      // 0 = clean dissolve, 1 = heavy smoke veil
    pointSize: 1.0,            // particle size multiplier
    assetTimeoutMs: 1600,      // max wait for fonts + avatar before starting / falling back
    hardTimeoutMs: 6500        // the overlay is always removed after this, whatever happens
  },
  lanyard: {
    gravity: 2400,             // px/s²
    ropeStiffness: 620,        // spring rate when the strap is taut (1/s²) – overshoot amount
    ropeDamping: 9,            // damping along the strap
    airDamping: 0.9,           // linear drag on the clasp
    badgeDamping: 2.6,         // rotational damping of the card about the clasp
    dropStartOffset: 60,       // how far above the clip line the badge starts (in addition to its height)
    initialPush: 55,           // sideways velocity at release (px/s) – starts the pendulum
    initialTilt: 5,            // degrees
    strapGap: 9,               // half distance between the two strap ends at the top
    strapWidth: 13,
    protectMargin: 18,         // gap kept between the badge envelope and the avatar silhouette
    minBadgeWidth: 118,
    swing: {                   // maximum visual amplitude (deg) – the safe envelope can lower these
      xl: 7, laptop: 4.5, tablet: 3, mobile: 2, narrow: 1.2
    },
    rotation: { xl: 6, laptop: 4, tablet: 3, mobile: 2.5, narrow: 1.5 },
    idleEvery: [7, 12],        // seconds between subtle idle nudges
    idleImpulse: 10,           // px/s
    dropDelayAfterReveal: 0.78 // seconds after intro:reveal (≈ 2.5 s into the opening)
  },
  marquee: {
    idleDesktop: 26, idleMobile: 16,       // px/s
    maxDesktop: 240, maxMobile: 130,       // px/s
    velocityGain: 0.35,                    // scroll px/s → marquee px/s
    response: 4.5                          // higher = snappier acceleration / deceleration
  },
  ink: {
    durationDesktop: 2.5, durationMobile: 2.0,
    frontWidthDesktop: 0.36, frontWidthMobile: 0.48,
    smokeDensity: 1.0,
    turbulence: 1.0,
    noiseScale: 1.0,
    flowSpeed: 1.0,
    curlIntensity: 1.0,
    concealStart: 0.44,        // progress when full viewport is 100% opaque
    dissipateStart: 0.53,      // progress when target theme begins emerging
    maxDprDesktop: 1.5, maxDprTouch: 1.25,
    fallbackFadeMs: 450
  },
  headlines: {
    replayOnNavigation: true,
    scrollThreshold: 0.22,
    mobileDurationScale: 0.78,
    configs: {
      top:          { type: 'hero-replay',     duration: 0.75 },
      about:        { type: 'line-mask',       duration: 0.85, stagger: 0.12 },
      work:         { type: 'image-filled',    duration: 1.15, image: 'assets/project-covers/02-vericargo.png' },
      experience:   { type: 'horizontal-mask', duration: 0.8 },
      stack:        { type: 'text-scramble',   duration: 0.9,  fps: 24 },
      leadership:   { type: 'line-mask',       duration: 0.95, stagger: 0.13 },
      achievements: { type: 'split-flap',      duration: 1.15, stagger: 0.035 },
      credentials:  { type: 'character-reveal',duration: 0.75, stagger: 0.025 },
      contact:      { type: 'outline-sweep',   duration: 0.95 }
    }
  },
  themes: {
    dark:  { bg: '#0a1017', bg2: '#141c25', text: '#f4f3ed', accent: '#ffd447', cyan: '#61c4ff' },
    light: { bg: '#f2efe6', bg2: '#e9e6dc', text: '#17222e', accent: '#b07a08', cyan: '#167fa8' }
  },
  mascot: {
    enabled: true,
    darkName: 'Oreny',
    lightName: 'Bluey',
    magneticButtons: true
  },
  dock: { breakpoint: 950 }
};
