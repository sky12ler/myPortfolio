/*
 * SKYLER Full-Screen Cinematic Smoke Theme Transition
 * -----------------------------------------------------------------------------
 * State machine: IDLE -> SMOKE_ENTERING -> FULLY_CONCEALED -> THEME_COMMIT ->
 *                TARGET_READY -> SMOKE_DISSIPATING -> COMPLETE
 *
 * Uses a single precompiled WebGL2 volumetric smoke shader rendered directly
 * over the live DOM (z-index: 200, covering header, mobile dock, hero, avatar,
 * and lanyard). Zero html2canvas snapshots = instant start and 60fps pacing.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const root = document.documentElement;
  const P = () => (window.SKYLER_PARAMS?.ink) || {};
  const isTouch = matchMedia('(pointer: coarse)').matches;

  const VERT_SRC = `#version 300 es
    in vec2 a_pos;
    out vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `#version 300 es
    precision highp float;
    in vec2 v_uv;
    out vec4 outColor;

    uniform vec2 u_resolution;
    uniform float u_progress;      // 0..1
    uniform float u_time;          // continuous elapsed seconds
    uniform float u_dir;           // +1.0 = left->right (dark->light), -1.0 = right->left (light->dark)
    uniform float u_frontWidth;
    uniform float u_turbulence;
    uniform float u_noiseScale;
    uniform float u_flowSpeed;
    uniform float u_curl;
    uniform float u_concealStart;
    uniform float u_dissipateStart;
    uniform float u_seed;
    uniform float u_isTargetLight;

    vec2 hash2(vec2 p) {
      p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
      return -1.0 + 2.0 * fract(sin(p + u_seed) * 43758.5453123);
    }

    float gradNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
            dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
        mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
            dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm3(vec2 p) {
      float v = 0.0, a = 0.5;
      mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 3; i++) { v += a * gradNoise(p); p = m * p * 2.02; a *= 0.5; }
      return v;
    }

    float fbm4(vec2 p) {
      float v = 0.0, a = 0.5;
      mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) { v += a * gradNoise(p); p = m * p * 2.03; a *= 0.5; }
      return v;
    }

    void main() {
      float aspect = u_resolution.x / max(1.0, u_resolution.y);
      vec2 p = vec2(v_uv.x * aspect, v_uv.y) * 2.4 * u_noiseScale;

      float tFlow = u_time * 0.34 * u_flowSpeed;
      vec2 adv = vec2(-u_dir * tFlow, tFlow * 0.12);
      vec2 q = vec2(fbm3(p + adv + vec2(1.4, 3.1)),
                    fbm3(p + adv * 1.12 + vec2(6.8, 2.2)));
      vec2 curlOff = vec2(-q.y, q.x) * 0.68 * u_curl;
      vec2 r = vec2(fbm3(p + 1.75 * q + curlOff + vec2(4.1, 7.9)),
                    fbm3(p + 1.75 * q - curlOff + vec2(9.2, 1.5)));
      float cloudNoise = fbm4(p * 1.25 + 1.5 * r + adv * 0.75);
      float wisps = fbm3(p * 2.5 - 1.9 * r + adv * 1.25);

      float xSweep = u_dir > 0.0 ? v_uv.x : (1.0 - v_uv.x);
      float perturb = (cloudNoise * 0.24 + q.x * 0.12) * u_turbulence;

      // Phase 1: SMOKE_ENTERING (0 -> u_concealStart): sweeps in and guarantees alpha = 1.0 behind front
      float enterT = clamp(u_progress / max(0.05, u_concealStart), 0.0, 1.0);
      float enterHead = mix(-0.22, 1.38, enterT);
      float enterDist = xSweep - (enterHead + perturb);
      float enterAlpha = 1.0 - smoothstep(-u_frontWidth, 0.06, enterDist);
      // Guarantee complete opaque concealment once enterT reaches 1.0
      float fullLock = smoothstep(u_concealStart - 0.06, u_concealStart, u_progress);
      enterAlpha = max(enterAlpha, fullLock);

      // Phase 2: SMOKE_DISSIPATING (u_dissipateStart -> 1.0): drifts & thins naturally in turbulent openings
      float dissT = clamp((u_progress - u_dissipateStart) / max(0.05, 1.0 - u_dissipateStart), 0.0, 1.0);
      float dissWave = (cloudNoise * 0.45 + wisps * 0.3 + 0.5);
      float dissThreshold = mix(-0.15, 1.25, dissT);
      float dissMask = smoothstep(dissThreshold - 0.22, dissThreshold + 0.28, dissWave + (1.0 - xSweep) * 0.22);
      float finalAlpha = dissT <= 0.001 ? enterAlpha : min(enterAlpha, dissMask * (1.0 - smoothstep(0.86, 1.0, dissT)));

      // Layered volumetric smoke shading inside the opaque cloud (no flat black/white wall)
      float shade = clamp(0.5 + cloudNoise * 0.55 + wisps * 0.28, 0.0, 1.0);
      vec3 darkDeep  = vec3(0.042, 0.056, 0.078);
      vec3 darkMid   = vec3(0.115, 0.145, 0.185);
      vec3 darkWisp  = vec3(0.205, 0.235, 0.275);

      vec3 lightDeep = vec3(0.745, 0.735, 0.708);
      vec3 lightMid  = vec3(0.865, 0.852, 0.822);
      vec3 lightWisp = vec3(0.942, 0.930, 0.898);

      vec3 col = u_isTargetLight > 0.5
        ? mix(mix(lightDeep, lightMid, smoothstep(0.15, 0.58, shade)), lightWisp, smoothstep(0.58, 0.92, shade))
        : mix(mix(darkDeep, darkMid, smoothstep(0.15, 0.58, shade)), darkWisp, smoothstep(0.58, 0.92, shade));

      outColor = vec4(col, clamp(finalAlpha, 0.0, 1.0));
    }
  `;

  let canvas, gl, prog, vao, uLocs = null;
  let running = false;
  let rafId = 0;
  let smokeState = 'IDLE';

  function ensureGL() {
    if (gl && !gl.isContextLost()) return true;
    if (SKY.flags?.gl === false) return false;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'ink-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancel(); });
      document.body.appendChild(canvas);
    }
    gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return false;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('[SKYLER] smoke shader error:', gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const names = ['u_resolution', 'u_progress', 'u_time', 'u_dir', 'u_frontWidth', 'u_turbulence',
      'u_noiseScale', 'u_flowSpeed', 'u_curl', 'u_concealStart', 'u_dissipateStart', 'u_seed', 'u_isTargetLight'];
    uLocs = Object.fromEntries(names.map(n => [n, gl.getUniformLocation(prog, n)]));
    return true;
  }

  function cancel() {
    if (!running) return;
    running = false;
    smokeState = 'IDLE';
    cancelAnimationFrame(rafId);
    root.classList.remove('theme-instant');
    canvas?.classList.remove('is-active');
    SKY.setState?.('ready');
    SKY.emit?.('ink:cancel');
  }

  const api = SKY.ink = {
    available() {
      return SKY.flags?.gl !== false && !SKY.flags?.reduced && ensureGL();
    },
    isRunning() { return running; },
    getSmokeState() { return smokeState; },
    invalidate() {},
    retarget() {},
    async run(target, _point, timeScale = 1) {
      if (!api.available()) throw new Error('WebGL2 unavailable');

      SKY.setState?.('theme-transitioning');
      SKY.emit?.('ink:prepare', { target });
      smokeState = 'SMOKE_ENTERING';

      const dpr = Math.min(isTouch ? (P().maxDprTouch ?? 1.25) : (P().maxDprDesktop ?? 1.5), window.devicePixelRatio || 1);
      const cw = Math.floor(window.innerWidth * dpr);
      const ch = Math.floor(window.innerHeight * dpr);
      canvas.width = cw;
      canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      canvas.classList.add('is-active');
      running = true;
      SKY.emit?.('ink:start', { target });

      const cfg = P();
      const baseDur = isTouch ? (cfg.durationMobile ?? 2.0) : (cfg.durationDesktop ?? 2.5);
      const dur = baseDur / Math.max(0.05, timeScale);
      const concealAt = cfg.concealStart ?? 0.44;
      const dissipateAt = cfg.dissipateStart ?? 0.53;
      const frontW = isTouch ? (cfg.frontWidthMobile ?? 0.48) : (cfg.frontWidthDesktop ?? 0.36);
      const seed = Math.random() * 100;
      const isLight = target === 'light';

      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(uLocs.u_resolution, cw, ch);
      gl.uniform1f(uLocs.u_frontWidth, frontW);
      gl.uniform1f(uLocs.u_turbulence, cfg.turbulence ?? 1.0);
      gl.uniform1f(uLocs.u_noiseScale, cfg.noiseScale ?? 1.0);
      gl.uniform1f(uLocs.u_flowSpeed, cfg.flowSpeed ?? 1.0);
      gl.uniform1f(uLocs.u_curl, cfg.curlIntensity ?? 1.0);
      gl.uniform1f(uLocs.u_concealStart, concealAt);
      gl.uniform1f(uLocs.u_dissipateStart, dissipateAt);
      gl.uniform1f(uLocs.u_seed, seed);
      gl.uniform1f(uLocs.u_dir, isLight ? 1.0 : -1.0);
      gl.uniform1f(uLocs.u_isTargetLight, isLight ? 1.0 : 0.0);

      let committed = false;
      let targetReady = false;
      const startT = performance.now();

      return new Promise(resolve => {
        function frame(now) {
          if (!running) { resolve(); return; }
          const elapsed = (now - startT) / 1000;
          const progress = Math.min(1, elapsed / dur);

          if (progress >= concealAt && !committed) {
            committed = true;
            smokeState = 'FULLY_CONCEALED';
            root.classList.add('theme-instant');
            smokeState = 'THEME_COMMIT';
            SKY.theme.set(target);
            requestAnimationFrame(() => requestAnimationFrame(() => {
              root.classList.remove('theme-instant');
              targetReady = true;
              smokeState = 'TARGET_READY';
            }));
          }

          // Hold full opaque concealment until target DOM has painted
          const renderProgress = (committed && !targetReady) ? Math.min(progress, dissipateAt - 0.01) : progress;
          if (targetReady && renderProgress >= dissipateAt) smokeState = 'SMOKE_DISSIPATING';

          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform1f(uLocs.u_progress, renderProgress);
          gl.uniform1f(uLocs.u_time, elapsed * timeScale);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

          if (progress >= 1 && targetReady) {
            running = false;
            smokeState = 'COMPLETE';
            canvas.classList.remove('is-active');
            SKY.setState?.('ready');
            SKY.emit?.('ink:complete', { target });
            smokeState = 'IDLE';
            resolve();
            return;
          }
          rafId = requestAnimationFrame(frame);
        }
        rafId = requestAnimationFrame(frame);
      });
    },
    destroy() {
      cancel();
      canvas?.remove();
      canvas = null;
      gl = null;
    }
  };

  // Precompile WebGL2 shader during idle so first theme toggle starts instantaneously
  const prewarm = () => { if (SKY.flags?.gl !== false && !SKY.flags?.reduced) ensureGL(); };
  if (SKY.whenReady) SKY.whenReady().then(() => (window.requestIdleCallback ? requestIdleCallback(prewarm, { timeout: 2000 }) : setTimeout(prewarm, 400)));
})();
