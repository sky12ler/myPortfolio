/*
 * SKYLER Achievements — Open-Layout Curved Milestone Trail + Walking Cat ("Oreny" & "Bluey")
 * -----------------------------------------------------------------------------
 * Replaces the rigid boxed .competition-panel list with an open-layout S-curved
 * SVG milestone trail directly on the section background.
 *  - Clicking any milestone (1st, 2nd, 3rd ... 8th) expands its verified details,
 *    synchronously compensates scroll position for any collapsed panel above it,
 *    frames the active milestone + cat inside the viewport safe focus band, and
 *    walks Oreny (Dark) or Bluey (Light) along the SVG curve to stop right beside
 *    the active node in the trophy pose.
 *  - Scrolling manually through the timeline also updates the active focus point
 *    and walks Oreny/Bluey along the trail to stay coordinated with the viewport.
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
  const setWalkerPose = (pose, frameIdx = 1) => {
    walker.dataset.pose = pose;
    walker.dataset.frame = String(frameIdx);
    if (SKY.mascot?.catSVG) walker.innerHTML = SKY.mascot.catSVG(pose, undefined, frameIdx);
  };
  setWalkerPose('trophy');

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
  let walkerIdx = 0;
  let pathLen = 0;
  let nodeLengths = [];
  let walkerLen = 0;
  let walkerSide = 1; // +1 = right of node (for left-column cards), -1 = left of node (for right-column cards)
  let walkRaf = 0;
  let walkGen = 0;
  let userSelectLockUntil = 0;

  const getOpenSideForIndex = (idx) => (items[idx]?.li.classList.contains('is-left') ? 1 : -1);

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

    // Recompute SVG curve if an image inside the newly expanded detail changes height on load
    const img = detail.querySelector('img');
    if (img && !img.complete) {
      img.addEventListener('load', () => rebuildPath(walkRaf !== 0), { once: true });
    }
  }

  function rebuildPath(keepWalker = false) {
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
      const sway = isMobile() ? 10 : 28;
      d += ` C ${(p0.x + (i % 2 ? sway : -sway)).toFixed(1)} ${midY.toFixed(1)}, ${(p1.x - (i % 2 ? sway : -sway)).toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    pathBase.setAttribute('d', d);
    pathActive.setAttribute('d', d);
    pathLen = pathBase.getTotalLength() || 1;

    nodeLengths = pts.map(pt => {
      let bestL = 0, bestD = Infinity;
      for (let s = 0; s <= 160; s++) {
        const l = (s / 160) * pathLen;
        const p = pathBase.getPointAtLength(l);
        const dist = Math.hypot(p.x - pt.x, p.y - pt.y);
        if (dist < bestD) { bestD = dist; bestL = l; }
      }
      return bestL;
    });

    if (!keepWalker && !walkRaf) {
      walkerLen = nodeLengths[walkerIdx] ?? nodeLengths[activeIdx] ?? 0;
      walkerSide = getOpenSideForIndex(walkerIdx);
      updateActivePath(walkerLen);
      positionWalker(walkerLen, 0, walkerSide);
    }
  }

  function updateActivePath(len) {
    pathActive.style.strokeDasharray = `${pathLen}`;
    pathActive.style.strokeDashoffset = `${Math.max(0, pathLen - len)}`;
  }

  function positionWalker(len, dirX = 0, side = walkerSide) {
    if (!pathLen) return;
    const clampedLen = Math.max(0, Math.min(pathLen, len));
    const p = pathBase.getPointAtLength(clampedLen);
    const mob = isMobile();
    // On desktop, place cat on the open opposite side of the active card, vertically centered with the star node.
    // On mobile, place cat just above and right of the star node (+18px X, -36px Y) so it is 100% inside the viewport and never clipped.
    const offsetX = mob ? 4 : side * 68;
    const offsetY = mob ? -38 : 0;
    const flipX = dirX < -0.4 ? -1 : 1;
    walker.style.transform = `translate3d(${(p.x + offsetX).toFixed(1)}px, ${(p.y + offsetY).toFixed(1)}px, 0) scaleX(${flipX})`;
  }

  function walkTo(targetIdx) {
    walkerIdx = targetIdx;
    const targetLen = nodeLengths[targetIdx] ?? 0;
    const targetSide = getOpenSideForIndex(targetIdx);

    if (SKY.flags?.reduced || !pathLen) {
      walkerLen = targetLen;
      walkerSide = targetSide;
      updateActivePath(targetLen);
      positionWalker(targetLen, 0, targetSide);
      setWalkerPose('trophy', 1);
      return;
    }

    const myGen = ++walkGen;
    cancelAnimationFrame(walkRaf);
    const startLen = walkerLen;
    const startSide = walkerSide;
    const delta = targetLen - startLen;

    if (Math.abs(delta) < 4) {
      walkerLen = targetLen;
      walkerSide = targetSide;
      updateActivePath(targetLen);
      positionWalker(targetLen, 0, targetSide);
      setWalkerPose('trophy', 1);
      return;
    }

    setWalkerPose('walking', 1);
    walker.classList.add('is-walking');
    const dur = Math.round(420 + (Math.abs(delta) / Math.max(1, pathLen)) * 740);
    const t0 = performance.now();
    let lastFrame = 1;

    function step(now) {
      if (walkGen !== myGen) return;
      const t = Math.min(1, (now - t0) / dur);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      walkerLen = startLen + delta * ease;
      walkerSide = startSide + (targetSide - startSide) * ease;

      const frameIdx = (Math.floor((now - t0) / 68) % 8) + 1;
      if (frameIdx !== lastFrame) {
        lastFrame = frameIdx;
        const img = walker.querySelector('.sky-mascot-img');
        if (img && SKY.mascot?.getWalkFrameUrl) {
          img.src = SKY.mascot.getWalkFrameUrl(frameIdx);
          walker.dataset.frame = String(frameIdx);
        }
      }

      const pCurr = pathBase.getPointAtLength(Math.max(0, Math.min(pathLen, walkerLen)));
      const pNext = pathBase.getPointAtLength(Math.min(pathLen, Math.max(0, walkerLen + (delta > 0 ? 4 : -4))));
      updateActivePath(walkerLen);
      positionWalker(walkerLen, pNext.x - pCurr.x, walkerSide);

      if (t < 1) {
        walkRaf = requestAnimationFrame(step);
      } else {
        walkRaf = 0;
        walkerLen = targetLen;
        walkerSide = targetSide;
        walker.classList.remove('is-walking');
        setWalkerPose('trophy', 1);
        positionWalker(targetLen, 0, targetSide);
      }
    }
    walkRaf = requestAnimationFrame(step);
  }

  // Ensure the active milestone node & cat companion stay clearly visible in the viewport
  // without requiring the user to scroll upward when an earlier detail panel collapses.
  function keepNodeAndCatInView(idx, prevNodeTop) {
    const node = items[idx]?.node;
    if (!node) return;
    const vh = window.innerHeight || 800;
    const mob = isMobile();

    // 1. Synchronously compensate any upward layout shift caused by collapsing a previous item above idx
    if (typeof prevNodeTop === 'number') {
      const afterTop = node.getBoundingClientRect().top;
      const layoutShift = afterTop - prevNodeTop;
      if (Math.abs(layoutShift) > 2) {
        window.scrollBy(0, layoutShift);
      }
    }

    // 2. Check if the active node + cat sit outside the comfortable visible focus zone
    const rectAfterAnchor = node.getBoundingClientRect();
    const minSafeTop = mob ? 126 : 148; // clear sticky header + cat head
    const maxSafeTop = mob ? vh * 0.56 : vh * 0.58;
    const idealTop = mob ? Math.max(140, Math.min(196, vh * 0.25)) : Math.max(168, Math.min(240, vh * 0.28));

    if (rectAfterAnchor.top < minSafeTop || rectAfterAnchor.top > maxSafeTop) {
      const adjustY = rectAfterAnchor.top - idealTop;
      window.scrollBy(0, adjustY);
    }
  }

  function selectMilestone(idx, shouldWalk = true, opts = {}) {
    if (idx < 0 || idx >= items.length) return;
    const fromUser = opts.fromUser !== false && shouldWalk;
    if (fromUser) {
      userSelectLockUntil = performance.now() + 950;
    }

    const prevNodeTop = fromUser ? items[idx].node.getBoundingClientRect().top : null;
    const toggleSame = idx === activeIdx && shouldWalk && !items[idx].detail.hidden && opts.allowCollapse;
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

    if (fromUser) {
      keepNodeAndCatInView(idx, prevNodeTop);
    }

    rebuildPath(shouldWalk);
    if (shouldWalk) {
      walkTo(idx);
    }
  }

  items.forEach((it, idx) => {
    it.node.addEventListener('click', () => selectMilestone(idx, true, { fromUser: true, allowCollapse: false }));
    it.trigger.addEventListener('click', () => selectMilestone(idx, true, { fromUser: true, allowCollapse: true }));
  });

  // Scroll-driven active milestone follower: when the user scrolls down or up through the
  // timeline manually, keep the cat walking to the milestone currently in the viewport focus zone.
  let scrollFocusRaf = 0;
  function updateScrollFocus() {
    scrollFocusRaf = 0;
    if (performance.now() < userSelectLockUntil) return;
    const vh = window.innerHeight || 800;
    const trailRect = trail.getBoundingClientRect();
    if (trailRect.bottom < 160 || trailRect.top > vh - 120) return;

    const focusY = vh * (isMobile() ? 0.34 : 0.36);
    let bestIdx = -1;
    let bestDist = Infinity;

    items.forEach((it, idx) => {
      const nr = it.node.getBoundingClientRect();
      // Only consider nodes that are visibly within the active reading window
      if (nr.top < 78 || nr.top > vh * 0.76) return;
      const dist = Math.abs(nr.top - focusY);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    if (bestIdx !== -1 && bestIdx !== walkerIdx) {
      items.forEach((it, i) => {
        it.li.classList.toggle('is-scroll-focus', i === bestIdx);
      });
      walkTo(bestIdx);
    }
  }

  window.addEventListener('scroll', () => {
    if (!scrollFocusRaf) scrollFocusRaf = requestAnimationFrame(updateScrollFocus);
  }, { passive: true });

  if (window.ResizeObserver) {
    let t = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => rebuildPath(walkRaf !== 0), 60);
    });
    ro.observe(trail);
  }
  if (document.fonts?.ready) document.fonts.ready.then(() => rebuildPath(walkRaf !== 0));

  SKY.on?.('theme:change', () => setWalkerPose(walker.dataset.pose || 'trophy', Number(walker.dataset.frame || 1)));
  selectMilestone(0, false, { fromUser: false });
  SKY.achievementTrail = {
    select: (idx, shouldWalk = true) => selectMilestone(idx, shouldWalk, { fromUser: true, allowCollapse: false }),
    rebuildPath,
    getActiveIndex: () => activeIdx,
    getWalkerIndex: () => walkerIdx
  };
})();
