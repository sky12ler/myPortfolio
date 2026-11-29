/*
 * SKYLER Achievements — Open-Layout Curved Milestone Trail + Walking Cat ("BYTE")
 * -----------------------------------------------------------------------------
 * Replaces the rigid boxed .competition-panel list with an open-layout S-curved
 * SVG milestone trail directly on the section background. Clicking any milestone
 * walks BYTE along the SVG path (getTotalLength / getPointAtLength), highlights
 * the active golden path, and expands the competition's verified details inline.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const section = document.querySelector('#achievements');
  const timeline = section?.querySelector('.competition-timeline');
  const compPanel = section?.querySelector('.competition-panel');
  if (!section || !timeline || !compPanel) return;

  const isMobile = () => window.innerWidth <= 820;

  const MILESTONES = [
    {
      key: 'logiwise',
      time: 'NOV 2026',
      eyebrow: 'NOV 2026 / LOGISTICS AI',
      title: 'AWS Cendekiawan National Bedrock Hackathon',
      summary: 'Built LogiWise as team leader, AI developer and solution designer.',
      date: 'November 2026',
      organiser: 'GDEX and AWS',
      project: 'LogiWise',
      role: 'Team Leader · AI Developer · Solution Designer',
      outcome: 'Project submission; no placement claimed',
      challenge: 'Design an operational AI workflow that can turn logistics documents and incidents into useful, reviewable decisions.',
      contributions: ['Structured the end-to-end solution and agent workflow.', 'Connected document extraction, recommendations and incident classification.', 'Kept human review and operational usefulness central to the design.'],
      learning: 'Strengthened my approach to evidence-aware agent design, workflow boundaries and practical AWS solution architecture.',
      media: [{ src: 'assets/project-covers/03-logiwise.png', alt: 'LogiWise project cover', caption: 'Project visual — no event photograph is available in the portfolio assets.', contain: true }]
    },
    {
      key: 'jabil',
      time: 'JUL 2026',
      eyebrow: 'JUL 2026 / ENTERPRISE AI',
      title: 'Jabil IT ECP Bootcamp 3.0',
      summary: 'Top 5 finalist and Consolation Award for the Tariff Co-Pilot workflow.',
      date: 'May–July 2026',
      organiser: 'Jabil Global Business Services',
      project: 'Tariff Co-Pilot',
      role: 'Team Leader · AI Developer · System Workflow Designer',
      outcome: 'Top 5 finalist · Consolation Award',
      challenge: 'Create a governed workflow concept for processing simulated shipment and tariff information with traceable decisions.',
      contributions: ['Led the team and translated the business problem into a system workflow.', 'Designed the AI-assisted processing and review flow.', 'Aligned the solution narrative, prototype and final presentation.'],
      learning: 'Developed a stronger understanding of enterprise constraints, governance and communicating AI value to business stakeholders.',
      media: [{ src: 'assets/project-covers/07-jabil-tariff-copilot.png', alt: 'Jabil Tariff Co-Pilot project cover', caption: 'Project visual — public-safe event photography is not available.', contain: true }]
    },
    {
      key: 'chin-hin',
      time: 'MAR 2026',
      eyebrow: 'MAR 2026 / DECISION SUPPORT',
      title: 'Chin Hin AI Hackathon',
      summary: 'Most Practical Award for two connected enterprise AI solutions.',
      date: 'March 2026',
      organiser: 'Chin Hin Group',
      project: 'AI Key Account Manager + Intelligent Procurement Planning Agent',
      role: 'Team Leader · AI Developer · Solution Designer',
      outcome: 'Most Practical Award',
      challenge: 'Develop practical enterprise AI solutions for account intelligence and procurement planning rather than isolated demonstrations.',
      contributions: ['Designed two connected AI product workflows.', 'Built the decision-support logic and coordinated delivery.', 'Focused the presentation on operational adoption and measurable usefulness.'],
      learning: 'Reinforced the value of connecting AI outputs to real decisions, user roles and implementation constraints.',
      media: [{ src: 'assets/project-covers/08-chin-hin-ai-hackathon.png', alt: 'Chin Hin AI Hackathon project cover', caption: 'Project visual for the two connected enterprise AI solutions.', contain: true }],
      links: [
        { label: 'Account Manager repository', url: 'https://github.com/sky12ler/BC2-AI-Key-Account-Manager' },
        { label: 'Procurement repository', url: 'https://github.com/sky12ler/BC4-intelligent-Procurement-Planning-Agent' }
      ]
    },
    {
      key: 'signifyai',
      time: 'JUN 2025',
      eyebrow: 'JUN 2025 / ACCESSIBLE AI',
      title: 'Tech4Good Challenge 2025',
      summary: 'Finalist with SignifyAI under team No Sleep No Gain.',
      date: 'June 2025',
      organiser: 'Tech4Good Challenge / ViTrox',
      project: 'SignifyAI · Team No Sleep No Gain',
      role: 'Team Leader · AI Solution & Workflow Developer',
      outcome: 'Healthcare track finalist',
      challenge: 'Propose a multimodal accessibility system for distress detection and communication support.',
      contributions: ['Shaped the AI workflow and technical solution.', 'Connected multimodal sensing with a practical assistive-use scenario.', 'Coordinated the proposal and finalist presentation material.'],
      learning: 'Improved my ability to frame responsible AI around accessibility, user safety and real deployment constraints.',
      media: [
        { src: 'img/vitrox.jpg', alt: 'Tech4Good 2025 healthcare finalist listing showing No Sleep No Gain', caption: 'Authentic finalist listing — No Sleep No Gain is shown in the healthcare track.', document: true },
        { src: 'assets/project-covers/09-signifyai.png', alt: 'SignifyAI project cover', caption: 'SignifyAI project visual.', contain: true }
      ]
    },
    {
      key: 'llm-league',
      time: 'MAY 2025',
      eyebrow: 'MAY 2025 / MODEL LIFECYCLE',
      title: 'AWS Regional LLM League',
      summary: 'Fine-tuned and evaluated a LLaMA 3.2 model through SageMaker.',
      date: 'May 2025',
      organiser: 'AWS and AI Singapore',
      project: 'LLaMA 3.2 fine-tuning and evaluation workflow',
      role: 'Machine Learning / LLM Developer',
      outcome: 'Competition submission; no placement claimed',
      challenge: 'Adapt and evaluate a language model through a structured cloud model-development pipeline.',
      contributions: ['Prepared training and evaluation work for LLaMA 3.2.', 'Used Amazon SageMaker across the model lifecycle.', 'Compared model behaviour and documented evaluation evidence.'],
      learning: 'Built practical experience in cloud-based fine-tuning, evaluation discipline and the limits of model-only metrics.',
      media: [{ src: 'assets/project-covers/05-regional-llm-league.png', alt: 'AWS Regional LLM League project cover', caption: 'Project visual — no event photograph is available in the portfolio assets.', contain: true }]
    },
    {
      key: 'ihax',
      time: 'OCT 2024',
      eyebrow: 'OCT 2024 / 24-HOUR HACKATHON',
      title: 'I-HAX 24-Hour Hackathon',
      summary: 'Best Pitching Award for Motherly, an AI maternal-health concept.',
      date: 'October 2024',
      organiser: 'International Islamic University Malaysia',
      project: 'Motherly · AI maternal-health concept',
      role: 'Solution Developer · Pitch Contributor',
      outcome: 'Best Pitching Award',
      challenge: 'Develop and communicate a maternal-health technology concept under a short hackathon deadline.',
      contributions: ['Helped shape the solution concept and user story.', 'Contributed to the technical narrative and pitch preparation.', 'Presented a clear value proposition under time pressure.'],
      learning: 'Learned to reduce a broad health problem into a focused prototype story and communicate it persuasively.',
      media: [
        { src: 'img/award2.jpg', alt: 'Skyler and teammates receiving the I-HAX Best Pitch Award', caption: 'Authentic team photograph with the Best Pitch Award.' },
        { src: 'img/award.jpg', alt: 'Full-length team photograph at the I-HAX Best Pitch Award', caption: 'Authentic award photograph from I-HAX 2024.' }
      ]
    },
    {
      key: 'hackattack',
      time: 'AUG 2024',
      eyebrow: 'AUG 2024 / HACKATHON',
      title: 'HackAttack 2024',
      summary: 'Placed 11th with a location-based virtual tour guide.',
      date: '3–4 August 2024',
      organiser: 'HackAttack 2024 organisers',
      project: 'Location-based Virtual Tour Guide',
      role: 'Solution Developer',
      outcome: '11th place',
      challenge: 'Build a location-aware tour-guide concept during a time-boxed team competition.',
      contributions: ['Contributed to the solution workflow and implementation.', 'Connected location context to the visitor experience.', 'Worked within a rapid team build-and-pitch cycle.'],
      learning: 'Improved rapid prototyping, prioritisation and collaboration under a fixed deadline.',
      media: [{ src: 'img/ha.png', alt: 'HackAttack 2024 certificate of participation issued to Hii Zi Wei', caption: 'Authentic HackAttack 2024 participation certificate.', document: true }]
    },
    {
      key: 'codenection',
      time: 'MAY 2024',
      eyebrow: 'MAY 2024 / COMPETITIVE PROGRAMMING',
      title: 'CodeNection Competitive Programming',
      summary: 'Top 25 finalist, placed 22nd.',
      date: 'May 2024',
      organiser: 'Multimedia University Faculty of Computing & Informatics',
      project: 'Timed algorithmic problem solving',
      role: 'Competitive Programming Participant',
      outcome: 'Top 25 finalist · 22nd place',
      challenge: 'Solve algorithmic problems accurately within competition time and submission constraints.',
      contributions: ['Analysed problems and selected suitable solution strategies.', 'Implemented and tested submissions under time pressure.', 'Balanced correctness, efficiency and competition pacing.'],
      learning: 'Strengthened structured problem solving, debugging speed and algorithmic discipline.',
      media: [{ src: 'img/codenec.jpg', alt: 'CodeNection Top 25 open category result listing Hi Again in 22nd place', caption: 'Authentic Top 25 result graphic showing 22nd place.', document: true }]
    }
  ];

  const trail = document.createElement('div');
  trail.className = 'at-trail';

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'at-svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<path class="at-path-base" d="" /><path class="at-path-active" d="" />`;
  const pathBase = svg.querySelector('.at-path-base');
  const pathActive = svg.querySelector('.at-path-active');

  const walker = document.createElement('div');
  walker.className = 'at-walker lj-walker';
  walker.setAttribute('aria-hidden', 'true');
  const setWalkerPose = pose => {
    walker.dataset.pose = pose;
    if (SKY.mascot?.catSVG) walker.innerHTML = SKY.mascot.catSVG(pose);
  };
  setWalkerPose('celebrating');

  const list = document.createElement('ol');
  list.className = 'at-milestones';

  const items = MILESTONES.map((m, idx) => {
    const li = document.createElement('li');
    li.className = `at-item ${idx % 2 === 0 ? 'is-left' : 'is-right'}`;
    li.dataset.index = String(idx);
    li.dataset.competition = m.key;

    li.innerHTML = `
      <div class="at-node-wrap">
        <button type="button" class="at-node" aria-pressed="false" aria-label="Select ${m.title} (${m.time})">★</button>
      </div>
      <div class="at-card-open">
        <button type="button" class="at-trigger" aria-expanded="false">
          <span class="at-date">${m.time}</span>
          <h3 class="at-title">${m.title}</h3>
          <span class="at-outcome-pill">${m.outcome}</span>
          <p class="at-summary">${m.summary}</p>
          <span class="at-cta">View milestone details →</span>
        </button>
        <div class="at-detail" hidden></div>
      </div>
    `;
    list.append(li);
    return {
      li, m,
      node: li.querySelector('.at-node'),
      trigger: li.querySelector('.at-trigger'),
      detail: li.querySelector('.at-detail')
    };
  });

  trail.append(svg, walker, list);
  timeline.replaceWith(trail);

  let activeIdx = 0;
  let pathLen = 0;
  let nodeLengths = [];
  let walkerLen = 0;
  let walkRaf = 0;
  let walkGen = 0;

  function renderDetail(item) {
    const { m, detail } = item;
    const media = m.media?.[0];
    const mediaHTML = media
      ? `<figure class="at-media${media.document ? ' is-doc' : ''}${media.contain ? ' is-contain' : ''}">
           <img src="${media.src}" alt="${media.alt}" loading="lazy">
           <figcaption>${media.caption}</figcaption>
         </figure>`
      : '';
    const linksHTML = m.links?.length
      ? `<div class="at-links">${m.links.map(l => `<a class="button ghost" href="${l.url}" target="_blank" rel="noopener">${l.label} ↗</a>`).join('')}</div>`
      : '';

    detail.innerHTML = `
      <div class="at-detail-grid">
        <div class="at-detail-copy">
          <p class="at-detail-meta">${m.date} · ${m.organiser} · ${m.project}</p>
          <p class="at-detail-role"><strong>Role:</strong> ${m.role}</p>
          <p>${m.challenge}</p>
          <ul>${m.contributions.map(c => `<li>${c}</li>`).join('')}</ul>
          <p class="at-detail-learn"><strong>Learning:</strong> ${m.learning}</p>
          ${linksHTML}
        </div>
        ${mediaHTML}
      </div>
    `;
  }

  function rebuildPath() {
    const r = trail.getBoundingClientRect();
    if (!r.width || !r.height) return;
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    const pts = items.map(({ node }) => {
      const nr = node.getBoundingClientRect();
      return { x: nr.left - r.left + nr.width * 0.5, y: nr.top - r.top + nr.height * 0.5 };
    });
    if (!pts.length) return;

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const midY = (p0.y + p1.y) * 0.5;
      const sway = isMobile() ? 12 : 28;
      d += ` C ${(p0.x + (i % 2 ? sway : -sway)).toFixed(1)} ${midY.toFixed(1)}, ${(p1.x - (i % 2 ? sway : -sway)).toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    pathBase.setAttribute('d', d);
    pathActive.setAttribute('d', d);
    pathLen = pathBase.getTotalLength() || 1;

    nodeLengths = pts.map(pt => {
      let bestL = 0, bestD = Infinity;
      for (let s = 0; s <= 140; s++) {
        const l = (s / 140) * pathLen;
        const p = pathBase.getPointAtLength(l);
        const dist = Math.hypot(p.x - pt.x, p.y - pt.y);
        if (dist < bestD) { bestD = dist; bestL = l; }
      }
      return bestL;
    });

    updateActivePath(nodeLengths[activeIdx] || 0);
    if (!walkRaf) {
      walkerLen = nodeLengths[activeIdx] || 0;
      positionWalker(walkerLen, 0);
    }
  }

  function updateActivePath(len) {
    pathActive.style.strokeDasharray = `${pathLen}`;
    pathActive.style.strokeDashoffset = `${Math.max(0, pathLen - len)}`;
  }

  function positionWalker(len, dirX = 0) {
    if (!pathLen) return;
    const p = pathBase.getPointAtLength(Math.max(0, Math.min(pathLen, len)));
    const item = items[activeIdx];
    const isLeftCard = item?.li.classList.contains('is-left');
    // Place cat on the open opposite side of the node on desktop, or cleanly above the node on mobile
    const offsetX = isMobile() ? 0 : (isLeftCard ? 66 : -66);
    const offsetY = isMobile() ? -50 : -18;
    walker.style.transform = `translate3d(${(p.x + offsetX).toFixed(1)}px, ${(p.y + offsetY).toFixed(1)}px, 0) scaleX(${dirX < -0.4 ? -1 : 1})`;
  }

  function walkTo(targetIdx) {
    const targetLen = nodeLengths[targetIdx] ?? 0;
    if (SKY.flags?.reduced || !pathLen) {
      walkerLen = targetLen;
      updateActivePath(targetLen);
      positionWalker(targetLen, 0);
      setWalkerPose('celebrating');
      return;
    }

    const myGen = ++walkGen;
    cancelAnimationFrame(walkRaf);
    const startLen = walkerLen;
    const delta = targetLen - startLen;
    if (Math.abs(delta) < 4) {
      walkerLen = targetLen;
      updateActivePath(targetLen);
      positionWalker(targetLen, 0);
      setWalkerPose('celebrating');
      return;
    }

    setWalkerPose('walking');
    walker.classList.add('is-walking');
    const dur = Math.round(420 + (Math.abs(delta) / Math.max(1, pathLen)) * 750);
    const t0 = performance.now();

    function step(now) {
      if (walkGen !== myGen) return;
      const t = Math.min(1, (now - t0) / dur);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      walkerLen = startLen + delta * ease;
      const pCurr = pathBase.getPointAtLength(walkerLen);
      const pNext = pathBase.getPointAtLength(Math.min(pathLen, Math.max(0, walkerLen + (delta > 0 ? 4 : -4))));
      updateActivePath(walkerLen);
      positionWalker(walkerLen, pNext.x - pCurr.x);
      if (t < 1) walkRaf = requestAnimationFrame(step);
      else {
        walkRaf = 0;
        walker.classList.remove('is-walking');
        setWalkerPose('celebrating');
        positionWalker(targetLen, 0);
      }
    }
    walkRaf = requestAnimationFrame(step);
  }

  function selectMilestone(idx, shouldWalk = true) {
    const toggleSame = idx === activeIdx && shouldWalk && !items[idx].detail.hidden;
    activeIdx = idx;
    items.forEach((it, i) => {
      const sel = i === idx && !toggleSame;
      it.li.classList.toggle('is-active', sel);
      it.node.setAttribute('aria-pressed', String(sel));
      it.trigger.setAttribute('aria-expanded', String(sel));
      if (sel) {
        it.detail.hidden = false;
        renderDetail(it);
      } else {
        it.detail.hidden = true;
      }
    });
    requestAnimationFrame(() => {
      rebuildPath();
      if (shouldWalk) walkTo(idx);
    });
  }

  items.forEach((it, idx) => {
    it.node.addEventListener('click', () => selectMilestone(idx, true));
    it.trigger.addEventListener('click', () => selectMilestone(idx, true));
  });

  if (window.ResizeObserver) {
    let t = 0;
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(rebuildPath, 80); });
    ro.observe(trail);
  }
  if (document.fonts?.ready) document.fonts.ready.then(rebuildPath);

  SKY.on?.('theme:change', () => setWalkerPose(walker.dataset.pose || 'celebrating'));
  selectMilestone(0, false);
  SKY.achievementTrail = { select: selectMilestone, rebuildPath, getActiveIndex: () => activeIdx };
})();
