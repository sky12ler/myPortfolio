(() => {
  const section = document.querySelector('.atom-about');
  const stage = document.querySelector('#about-atom');
  const layer = document.querySelector('#atom-electrons');
  const stack = Array.isArray(window.TECH_STACK) ? window.TECH_STACK : [];
  if (!section || !stage || !layer || !stack.length) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const destinations = {
    Python: '#work',
    AWS: 'https://github.com/sky12ler/-AWS-Project-Giftos-E-commerce-Platform',
    Docker: 'https://github.com/sky12ler/Adaptive-General-Purpose-AI-Agent',
    LangChain: '#work',
    LangGraph: '#work',
    'Google Cloud Run': 'https://github.com/yucodings/vericargo_extension',
    Pandas: 'https://github.com/sky12ler/Data-Science-NYPD-Crime-Pattern-Analysis',
    'Power BI': '#experience',
    'Next.js': '#work',
    Git: 'https://github.com/sky12ler'
  };
  const placements = [
    ['Python', 0, 0.06], ['AWS', 0, 0.39], ['Docker', 0, 0.72],
    ['LangChain', 1, 0.08], ['LangGraph', 1, 0.41], ['Google Cloud Run', 1, 0.75],
    ['Pandas', 2, 0.02], ['Power BI', 2, 0.27], ['Next.js', 2, 0.52], ['Git', 2, 0.77]
  ];

  const items = placements.map(([name, orbit, phase], index) => {
    const tech = stack.find(entry => entry.name === name);
    if (!tech) return null;
    const href = destinations[name] || '#work';
    const link = document.createElement('a');
    link.className = 'atom-tech';
    link.href = href;
    link.dataset.orbit = String(orbit);
    link.style.setProperty('--appear-delay', '0ms');
    if (href.startsWith('http')) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
    link.setAttribute('aria-label', `${name}: ${tech.application} Open related project.`);

    const card = document.createElement('span');
    card.className = 'atom-tech-card';
    const logo = document.createElement('img');
    logo.src = tech.logo;
    logo.alt = '';
    logo.width = 40;
    logo.height = 40;
    logo.loading = 'eager';
    logo.decoding = 'async';
    const shortName = document.createElement('span');
    shortName.className = 'atom-tech-name';
    shortName.textContent = name;
    card.append(logo, shortName);

    const tooltip = document.createElement('span');
    tooltip.className = 'atom-tooltip';
    const title = document.createElement('strong');
    title.textContent = name;
    const application = document.createElement('span');
    application.textContent = tech.application;
    const project = document.createElement('small');
    project.textContent = `Applied in: ${tech.projects.join(' · ')}`;
    const action = document.createElement('b');
    action.textContent = 'VIEW RELATED WORK →';
    tooltip.append(title, application, project, action);
    link.append(card, tooltip);
    layer.append(link);
    const focusAvatar = event => {
      const rect = link.getBoundingClientRect();
      dispatchEvent(new CustomEvent('skyler:skill-focus', { detail: {
        active: true,
        element: link,
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        pointerX: event.clientX,
        pointerY: event.clientY
      } }));
    };
    const releaseAvatar = event => dispatchEvent(new CustomEvent('skyler:skill-focus', { detail: {
      active: false,
      pointerX: event.clientX,
      pointerY: event.clientY
    } }));
    link.addEventListener('pointerenter', focusAvatar);
    link.addEventListener('pointerdown', focusAvatar);
    link.addEventListener('focus', focusAvatar);
    link.addEventListener('pointerleave', releaseAvatar);
    link.addEventListener('blur', releaseAvatar);
    return { element: link, orbit, phase: phase * Math.PI * 2 };
  }).filter(Boolean);

  let active = false;
  let animationFrame = 0;
  let elapsed = 0;
  let previousTime = 0;
  let size = { width: 0, height: 0 };
  const baseSpeeds = [0.000115, -0.000092, 0.000074];
  const motion = [0, 0, 0];

  const measure = () => {
    const rect = stage.getBoundingClientRect();
    size = { width: rect.width, height: rect.height };
  };

  const orbitShape = orbit => {
    const compact = size.width < 620;
    const shapes = compact
      ? [
          { rx: 0.39, ry: 0.19, tilt: -9 },
          { rx: 0.34, ry: 0.28, tilt: 34 },
          { rx: 0.40, ry: 0.14, tilt: 62 }
        ]
      : [
          { rx: 0.43, ry: 0.18, tilt: -10 },
          { rx: 0.37, ry: 0.31, tilt: 34 },
          { rx: 0.44, ry: 0.14, tilt: 63 }
        ];
    return shapes[orbit];
  };

  const render = (time, force = false) => {
    if (!active && !reducedMotion && !force) return;
    if (!previousTime) previousTime = time;
    const delta = Math.min(time - previousTime, 34);
    previousTime = time;
    elapsed += delta;

    for (let orbit = 0; orbit < 3; orbit += 1) {
      const hovered = items.some(item => item.orbit === orbit && item.element.matches(':hover, :focus-within'));
      motion[orbit] += baseSpeeds[orbit] * delta * (hovered ? 0.12 : 1);
    }

    items.forEach(item => {
      const shape = orbitShape(item.orbit);
      const angle = item.phase + (reducedMotion ? 0 : motion[item.orbit]);
      const x = size.width * shape.rx * Math.cos(angle);
      const y = size.height * shape.ry * Math.sin(angle);
      const tilt = shape.tilt * Math.PI / 180;
      const rotatedX = x * Math.cos(tilt) - y * Math.sin(tilt);
      const rotatedY = x * Math.sin(tilt) + y * Math.cos(tilt);
      const depth = Math.sin(angle);
      const scale = 0.86 + (depth + 1) * 0.09;
      item.element.style.transform = `translate3d(calc(-50% + ${rotatedX.toFixed(2)}px), calc(-50% + ${rotatedY.toFixed(2)}px), 0) scale(${scale.toFixed(3)})`;
      item.element.style.zIndex = depth > 0.08 ? '28' : '8';
      item.element.style.opacity = String(0.74 + (depth + 1) * 0.13);
    });

    if (active && !reducedMotion) animationFrame = requestAnimationFrame(render);
  };

  const start = () => {
    active = true;
    section.classList.add('atom-active');
    section.classList.add('atom-running');
    measure();
    previousTime = 0;
    cancelAnimationFrame(animationFrame);
    render(performance.now(), true);
    animationFrame = requestAnimationFrame(render);
  };

  const stop = () => {
    active = false;
    section.classList.remove('atom-running');
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? start() : stop());
  }, { threshold: 0, rootMargin: '320px 0px 320px' });
  observer.observe(section);
  addEventListener('resize', () => {
    measure();
    if (active || reducedMotion) render(performance.now());
  }, { passive: true });
  measure();
  render(performance.now(), true);
  if (reducedMotion) {
    section.classList.add('atom-active');
    render(0);
  } else {
    const initialBounds = section.getBoundingClientRect();
    if (initialBounds.bottom > 0 && initialBounds.top < innerHeight) start();
    setTimeout(() => {
      const bounds = section.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < innerHeight && !active) start();
    }, 180);
  }
})();
