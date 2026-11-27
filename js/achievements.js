(() => {
  'use strict';

  const details = {
    logiwise: {
      eyebrow: 'NOV 2026 / LOGISTICS AI',
      title: 'AWS Cendekiawan National Bedrock Hackathon',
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
    jabil: {
      eyebrow: 'JUL 2026 / ENTERPRISE AI',
      title: 'Jabil IT ECP Bootcamp 3.0',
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
    'chin-hin': {
      eyebrow: 'MAR 2026 / DECISION SUPPORT',
      title: 'Chin Hin AI Hackathon',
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
    signifyai: {
      eyebrow: 'JUN 2025 / ACCESSIBLE AI',
      title: 'Tech4Good Challenge 2025',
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
    'llm-league': {
      eyebrow: 'MAY 2025 / MODEL LIFECYCLE',
      title: 'AWS Regional LLM League',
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
    ihax: {
      eyebrow: 'OCT 2024 / 24-HOUR HACKATHON',
      title: 'I-HAX 24-Hour Hackathon',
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
    hackattack: {
      eyebrow: 'AUG 2024 / HACKATHON',
      title: 'HackAttack 2024',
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
    codenection: {
      eyebrow: 'MAY 2024 / COMPETITIVE PROGRAMMING',
      title: 'CodeNection Competitive Programming',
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
  };

  const section = document.querySelector('.achievements-section');
  if (!section) return;

  const timeline = section.querySelector('.competition-timeline');
  const viewport = section.querySelector('.achievement-panel-viewport');
  const track = section.querySelector('.achievement-panel-track');
  const defaultPanel = section.querySelector('.achievement-default-panel');
  const detailPanel = section.querySelector('.competition-detail-panel');
  const mobileQuery = window.matchMedia('(max-width: 900px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let selectedItem = null;
  let selectedKey = '';
  let switchTimer = 0;

  const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);

  const buildTriggers = () => {
    timeline.querySelectorAll(':scope > li[data-competition]').forEach((item) => {
      const time = item.querySelector(':scope > time');
      const copy = item.querySelector(':scope > div');
      if (!time || !copy) return;
      const title = copy.querySelector('strong')?.textContent?.trim() || 'competition';
      const summary = copy.querySelector('span');
      copy.className = 'competition-copy';
      if (summary) summary.className = 'competition-summary';

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'competition-trigger';
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', 'competition-detail-panel');
      trigger.setAttribute('aria-label', `Explore ${title}`);
      const expand = document.createElement('span');
      expand.className = 'competition-expand';
      expand.setAttribute('aria-hidden', 'true');
      expand.textContent = '+';
      trigger.append(time, copy, expand);

      const inlineSlot = document.createElement('div');
      inlineSlot.className = 'competition-inline-slot';
      item.append(trigger, inlineSlot);
      trigger.addEventListener('click', () => openCompetition(item.dataset.competition, item));
    });
  };

  const mediaMarkup = (entry) => {
    const first = entry.media[0];
    const controls = entry.media.length > 1
      ? '<div class="competition-carousel-controls"><button type="button" data-carousel="previous">Previous photo</button><button type="button" data-carousel="next">Next photo</button></div>'
      : '';
    return `<div class="competition-media${first.document ? ' is-document' : ''}${first.contain ? ' is-contain' : ''}" data-media-index="0">
      <img src="${escapeHtml(first.src)}" alt="${escapeHtml(first.alt)}">
      <p class="competition-media-caption">${escapeHtml(first.caption)}</p>${controls}
    </div>`;
  };

  const linksMarkup = (entry) => {
    if (!entry.links?.length) return '';
    return `<div class="competition-detail-actions">${entry.links.map((link) => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener" aria-label="${escapeHtml(link.label)} (opens in a new tab)">${escapeHtml(link.label)}</a>`).join('')}</div>`;
  };

  const renderDetail = (key) => {
    const entry = details[key];
    if (!entry) return;
    detailPanel.innerHTML = `<div class="competition-detail-inner">
      <button class="competition-detail-close" type="button" aria-label="Close competition details">×</button>
      ${mediaMarkup(entry)}
      <p class="competition-detail-kicker">${escapeHtml(entry.eyebrow)}</p>
      <h3>${escapeHtml(entry.title)}</h3>
      <dl class="competition-facts">
        <div><dt>DATE</dt><dd>${escapeHtml(entry.date)}</dd></div>
        <div><dt>ORGANISER</dt><dd>${escapeHtml(entry.organiser)}</dd></div>
        <div><dt>PROJECT / SOLUTION</dt><dd>${escapeHtml(entry.project)}</dd></div>
        <div><dt>MY ROLE</dt><dd>${escapeHtml(entry.role)}</dd></div>
        <div class="outcome"><dt>OUTCOME</dt><dd>${escapeHtml(entry.outcome)}</dd></div>
      </dl>
      <div class="competition-narrative">
        <div><h4>Challenge and solution</h4><p>${escapeHtml(entry.challenge)}</p></div>
        <div><h4>Key contributions</h4><ul>${entry.contributions.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>
        <div><h4>Learning outcome</h4><p>${escapeHtml(entry.learning)}</p></div>
      </div>
      ${linksMarkup(entry)}
    </div>`;
    detailPanel.querySelector('.competition-detail-close')?.addEventListener('click', closeCompetition);
    detailPanel.querySelectorAll('[data-carousel]').forEach((button) => button.addEventListener('click', () => changeMedia(entry, button.dataset.carousel === 'next' ? 1 : -1)));
    detailPanel.scrollTop = 0;
  };

  const changeMedia = (entry, direction) => {
    const media = detailPanel.querySelector('.competition-media');
    if (!media || entry.media.length < 2) return;
    const current = Number(media.dataset.mediaIndex || 0);
    const next = (current + direction + entry.media.length) % entry.media.length;
    const image = entry.media[next];
    media.dataset.mediaIndex = String(next);
    media.classList.toggle('is-document', Boolean(image.document));
    media.classList.toggle('is-contain', Boolean(image.contain));
    const img = media.querySelector('img');
    const caption = media.querySelector('.competition-media-caption');
    if (img) { img.src = image.src; img.alt = image.alt; }
    if (caption) caption.textContent = image.caption;
  };

  const placeDetail = () => {
    if (!selectedItem) return;
    if (mobileQuery.matches) {
      selectedItem.querySelector('.competition-inline-slot')?.append(detailPanel);
    } else {
      track.append(detailPanel);
    }
  };

  function openCompetition(key, item) {
    if (!details[key]) return;
    window.clearTimeout(switchTimer);
    const switching = Boolean(selectedKey && selectedKey !== key);
    timeline.querySelectorAll('.is-selected').forEach((node) => node.classList.remove('is-selected'));
    timeline.querySelectorAll('.competition-trigger[aria-expanded="true"]').forEach((node) => node.setAttribute('aria-expanded', 'false'));
    selectedItem = item;
    selectedKey = key;
    selectedItem.classList.add('is-selected');
    selectedItem.querySelector('.competition-trigger')?.setAttribute('aria-expanded', 'true');
    detailPanel.setAttribute('aria-hidden', 'false');
    defaultPanel.setAttribute('aria-hidden', 'true');
    section.classList.add('has-selection');
    placeDetail();

    if (switching && !reducedMotion.matches && !mobileQuery.matches) {
      section.classList.add('is-switching');
      switchTimer = window.setTimeout(() => {
        renderDetail(key);
        requestAnimationFrame(() => section.classList.remove('is-switching'));
      }, 170);
    } else {
      renderDetail(key);
      section.classList.remove('is-switching');
    }

    requestAnimationFrame(() => detailPanel.querySelector('.competition-detail-close')?.focus({ preventScroll: true }));
  }

  function closeCompetition() {
    if (!selectedItem) return;
    window.clearTimeout(switchTimer);
    const trigger = selectedItem.querySelector('.competition-trigger');
    selectedItem.classList.remove('is-selected');
    trigger?.setAttribute('aria-expanded', 'false');
    selectedItem = null;
    selectedKey = '';
    section.classList.remove('has-selection', 'is-switching');
    detailPanel.setAttribute('aria-hidden', 'true');
    defaultPanel.setAttribute('aria-hidden', 'false');
    track.append(detailPanel);
    trigger?.focus({ preventScroll: true });
  }

  const handleLayoutChange = () => {
    if (!selectedItem) return;
    placeDetail();
  };

  buildTriggers();
  mobileQuery.addEventListener?.('change', handleLayoutChange);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && selectedItem) closeCompetition();
  });
})();
