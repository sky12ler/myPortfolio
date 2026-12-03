/*
 * SKYLER — Phase 1 Global Searchable Command Palette
 * ---------------------------------------------------------------------------
 * Desktop: Ctrl+K / Cmd+K + compact Search icon in .header-controls
 * Mobile:  Search entry in #mobile-more-panel opening a thumb-friendly sheet
 * Searches authoritative data/portfolio.json with fuzzy + alias matching.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  if (SKY.flags && !SKY.flags.isEnabled('commandPalette')) return;

  const isDetail = !!document.body?.dataset?.projectSlug;
  const homeBase = isDetail ? '../../home.html' : '';
  const rootBase = isDetail ? '../../' : '';

  const ALIASES = {
    aws: ['amazon', 'sagemaker', 'cloudfront', 'ec2', 'lambda', 'bedrock', 'giftos', 'logiwise', 'cloud'],
    ai: ['llm', 'agent', 'rag', 'lora', 'gemini', 'qwen', 'ml', 'machine learning'],
    cv: ['resume', 'résumé', 'curriculum vitae', 'pdf'],
    gpa: ['cgpa', '3.96', 'transcript', 'utar', 'education', 'degree'],
    cloud: ['aws', 'gcp', 'google cloud', 'cloud run', 'docker', 'firestore', 'sagemaker'],
    email: ['contact', 'mail', 'hire', 'reach']
  };

  function fuzzyScore(query, text) {
    const q = query.trim().toLowerCase();
    const t = String(text || '').toLowerCase();
    if (!q) return 1;
    if (t.includes(q)) return 100 - t.indexOf(q) * 0.2;

    // Expand aliases
    const words = q.split(/\s+/).filter(Boolean);
    let score = 0;
    for (const w of words) {
      if (t.includes(w)) { score += 45; continue; }
      const expanded = ALIASES[w] || [];
      if (expanded.some(al => t.includes(al))) { score += 32; continue; }
      // Subsequence / 1-edit tolerance for typos (e.g. "vericrgo", "aquashft")
      let qi = 0;
      for (let ti = 0; ti < t.length && qi < w.length; ti++) {
        if (t[ti] === w[qi]) qi++;
      }
      if (qi >= Math.max(2, w.length - 1)) score += 22;
      else return 0;
    }
    return score;
  }

  let dialog = null;
  let input = null;
  let listEl = null;
  let items = [];
  let visibleItems = [];
  let activeIdx = 0;
  let lastTrigger = null;

  async function buildIndex() {
    const data = await (SKY.getPortfolioData ? SKY.getPortfolioData() : Promise.resolve(SKY.getPortfolioDataSync?.() || {}));
    const idx = [];

    // 1. Sections
    (data.sections || []).forEach(s => {
      idx.push({
        group: 'Sections',
        title: s.label,
        sub: 'Navigate to section',
        keywords: `${s.label} ${s.id}`,
        run: () => {
          if (isDetail) { window.location.href = `${homeBase}${s.selector.startsWith('#') ? s.selector : '#achievements'}`; return; }
          const target = document.querySelector(s.selector);
          target?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    // 2. Projects
    (data.projects || []).forEach(p => {
      idx.push({
        group: 'Projects',
        title: p.title,
        sub: `${p.meta} · ${(p.tags || []).slice(0, 3).join(', ')}`,
        keywords: `${p.title} ${p.meta} ${p.shortDescription} ${(p.tags || []).join(' ')} ${(p.category || []).join(' ')} ${p.outcome}`,
        run: () => { window.location.href = `${rootBase}${p.route}`; }
      });
    });

    // 3. Technologies
    (data.technologies || []).forEach(t => {
      idx.push({
        group: 'Technologies',
        title: t.name,
        sub: `${t.category.toUpperCase()} · ${(t.projects || []).slice(0, 2).join(', ')}`,
        keywords: `${t.name} ${t.category} ${t.application} ${(t.projects || []).join(' ')}`,
        run: () => {
          if (isDetail) { window.location.href = `${homeBase}#stack`; return; }
          document.querySelector('#stack')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          const star = [...document.querySelectorAll('.sc-m-chip')].find(b => b.textContent.trim().toLowerCase() === t.name.toLowerCase());
          star?.click();
        }
      });
    });

    // 4. Achievements & Credentials & Leadership
    (data.achievements || []).forEach(a => {
      idx.push({
        group: 'Achievements',
        title: a.title,
        sub: `${a.date} · ${a.detail}`,
        keywords: `${a.title} ${a.date} ${a.detail}`,
        run: () => {
          if (isDetail) { window.location.href = `${homeBase}#achievements`; return; }
          document.querySelector('#achievements')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    (data.credentials || []).forEach(c => {
      idx.push({
        group: 'Achievements',
        title: c.title,
        sub: `Credential (${c.year}) · ${c.issuer}`,
        keywords: `${c.title} ${c.issuer} ${c.year} certification credential`,
        run: () => {
          if (isDetail) { window.location.href = `${homeBase}#achievements`; return; }
          document.querySelector('.cred-passport, #achievements')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    (data.leadership || []).forEach((cat, cIdx) => {
      (cat.events || []).forEach(ev => {
        idx.push({
          group: 'Achievements',
          title: `${ev.title} (${cat.role})`,
          sub: `${ev.date} · ${ev.org}`,
          keywords: `leadership ${cat.role} ${cat.org} ${ev.title} ${ev.contribution}`,
          run: () => {
            if (isDetail) { window.location.href = `${homeBase}#leadership`; return; }
            document.querySelector('#leadership')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            SKY.leadership?.openCategory?.(cIdx);
          }
        });
      });
    });

    // 5. Actions
    const resumePath = `${rootBase}${data.documents?.resume?.path || 'assets/latest cv/Hii Zi Wei CV.pdf'}`;
    const transcriptPath = `${rootBase}${data.documents?.transcript?.path || 'assets/documents/academic-transcript/academicTranscript end.pdf'}`;
    const email = data.links?.email || 'cziwei0112@gmail.com';
    const linkedin = data.links?.linkedin || 'https://www.linkedin.com/in/zi-wei-hii-b651532b0/';
    const github = data.links?.github || 'https://github.com/sky12ler';

    idx.push(
      {
        group: 'Actions',
        title: 'Toggle Dark / Light Theme',
        sub: 'Switch between Oreny Night & Bluey Day themes',
        keywords: 'theme dark light mode switch oreny bluey',
        run: () => { document.querySelector('[data-theme-switch]')?.click(); }
      },
      {
        group: 'Actions',
        title: 'Open Résumé (PDF)',
        sub: 'Download Skyler Hii Zi Wei CV',
        keywords: 'resume cv pdf download hire',
        run: () => { window.open(resumePath, '_blank', 'noopener'); }
      },
      {
        group: 'Actions',
        title: 'Open Academic Transcript (PDF)',
        sub: 'Verified CGPA 3.96 / 4.00 · First-Class Honours',
        keywords: 'transcript cgpa 3.96 pdf utar academic',
        run: () => { window.open(transcriptPath, '_blank', 'noopener'); }
      },
      {
        group: 'Actions',
        title: 'Copy Contact Email',
        sub: email,
        keywords: 'copy email contact mail reach',
        run: () => {
          navigator.clipboard?.writeText(email).catch(() => {});
          showToast(`Copied ${email}`);
        }
      },
      {
        group: 'Actions',
        title: 'Open Adventure Map',
        sub: 'Explore the 10-destination illustrated world map',
        keywords: 'adventure map compass explore world',
        run: () => { document.querySelector('.map-trigger-btn')?.click(); }
      },
      {
        group: 'Actions',
        title: 'Open LinkedIn Profile',
        sub: 'Connect on LinkedIn ↗',
        keywords: 'linkedin social profile contact',
        run: () => { window.open(linkedin, '_blank', 'noopener'); }
      },
      {
        group: 'Actions',
        title: 'Open GitHub Profile',
        sub: 'View public repositories ↗',
        keywords: 'github code repos repositories',
        run: () => { window.open(github, '_blank', 'noopener'); }
      },
      {
        group: 'Actions',
        title: 'Surprise Me — Random Project',
        sub: 'Jump into a random verified case study',
        keywords: 'surprise random project explore lucky',
        run: () => {
          const projs = data.projects || [];
          if (!projs.length) return;
          const pick = projs[Math.floor(Math.random() * projs.length)];
          window.location.href = `${rootBase}${pick.route}`;
        }
      },
      {
        group: 'Actions',
        title: 'Help — Discover Portfolio Easter Eggs',
        sub: 'Reveal playful Oreny & Bluey secrets and the Paw Print Hunt',
        keywords: 'help easter eggs secrets meow paw hunt cat',
        run: () => {
          if (SKY.easterEggs?.showHelp) SKY.easterEggs.showHelp();
          else showToast('Secrets: Tap Oreny/Bluey 5×, type "meow", or collect all 8 hidden Paw Prints!');
        }
      }
    );

    items = idx;
  }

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
    t._timer = setTimeout(() => t.classList.remove('is-visible'), 2200);
  }

  function ensureDialog() {
    if (dialog) return;
    dialog = document.createElement('div');
    dialog.className = 'cmdp-root';
    dialog.id = 'skyler-command-palette';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', 'Search SKYLER portfolio');
    dialog.hidden = true;
    dialog.innerHTML = `
      <div class="cmdp-backdrop" data-cmdp-close></div>
      <div class="cmdp-sheet">
        <div class="cmdp-search-bar">
          <span class="cmdp-ico" aria-hidden="true">🔍</span>
          <input type="search" class="cmdp-input" placeholder="Search projects, AWS, skills, actions…" autocomplete="off" aria-label="Search portfolio">
          <kbd class="cmdp-kbd">ESC</kbd>
          <button type="button" class="cmdp-close" data-cmdp-close aria-label="Close search">×</button>
        </div>
        <div class="cmdp-results" role="listbox" aria-label="Search results"></div>
        <div class="cmdp-foot">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>ESC Close</span>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
    input = dialog.querySelector('.cmdp-input');
    listEl = dialog.querySelector('.cmdp-results');

    dialog.querySelectorAll('[data-cmdp-close]').forEach(el => el.addEventListener('click', close));
    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (visibleItems.length) { activeIdx = (activeIdx + 1) % visibleItems.length; highlightActive(); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (visibleItems.length) { activeIdx = (activeIdx - 1 + visibleItems.length) % visibleItems.length; highlightActive(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        execute(activeIdx);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    });
  }

  function renderResults(query) {
    const scored = items
      .map(it => ({ it, score: fuzzyScore(query, `${it.title} ${it.sub} ${it.keywords}`) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 18);

    visibleItems = scored.map(x => x.it);
    activeIdx = 0;

    if (!visibleItems.length) {
      listEl.innerHTML = `<p class="cmdp-empty">No matching items found for "${query.replace(/</g, '&lt;')}". Try "AWS", "VeriCargo", "Résumé", or "Theme".</p>`;
      return;
    }

    const groups = ['Projects', 'Sections', 'Technologies', 'Achievements', 'Actions'];
    let html = '';
    let flatIdx = 0;
    const ordered = [];
    groups.forEach(g => {
      const subset = visibleItems.filter(it => it.group === g);
      if (!subset.length) return;
      html += `<div class="cmdp-group-label">${g}</div>`;
      subset.forEach(it => {
        const myIdx = flatIdx++;
        ordered.push(it);
        html += `
          <button type="button" class="cmdp-item${myIdx === 0 ? ' is-active' : ''}" role="option" aria-selected="${myIdx === 0}" data-cmdp-idx="${myIdx}">
            <strong>${it.title}</strong>
            <span>${it.sub}</span>
          </button>
        `;
      });
    });
    visibleItems = ordered;
    listEl.innerHTML = html;
    listEl.querySelectorAll('.cmdp-item').forEach(btn => {
      btn.addEventListener('click', () => execute(Number(btn.dataset.cmdpIdx)));
    });
  }

  function highlightActive() {
    listEl.querySelectorAll('.cmdp-item').forEach((btn, i) => {
      const on = i === activeIdx;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
      if (on) btn.scrollIntoView({ block: 'nearest' });
    });
  }

  function execute(idx) {
    const target = visibleItems[idx];
    if (!target) return;
    close();
    target.run();
  }

  async function open(triggerEl) {
    ensureDialog();
    if (!items.length) await buildIndex();
    lastTrigger = triggerEl || document.activeElement;
    dialog.hidden = false;
    document.body.classList.add('p1-modal-open');
    SKY.mascot?.setHammockOverlayHidden?.(true);
    input.value = '';
    renderResults('');
    setTimeout(() => input.focus(), 20);
  }

  function close() {
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    document.body.classList.remove('p1-modal-open');
    SKY.mascot?.setHammockOverlayHidden?.(false);
    lastTrigger?.focus?.({ preventScroll: true });
  }

  function mountTriggers() {
    // Desktop compact search icon in .header-controls
    const controls = document.querySelector('.site-header .header-controls, .detail-nav .header-controls');
    if (controls && !controls.querySelector('.cmdp-trigger-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmdp-trigger-btn';
      btn.setAttribute('aria-label', 'Search portfolio (Ctrl+K)');
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><kbd>⌘K</kbd>`;
      controls.prepend(btn);
      btn.addEventListener('click', () => open(btn));
    }

    // Mobile More menu Search entry
    const morePanel = document.getElementById('mobile-more-panel');
    if (morePanel && !morePanel.querySelector('[data-more-search]')) {
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'mobile-more-search-btn';
      mBtn.setAttribute('data-more-search', '1');
      mBtn.innerHTML = `<span>🔍 Search Portfolio</span><span aria-hidden="true">⌘K</span>`;
      morePanel.prepend(mBtn);
      mBtn.addEventListener('click', () => {
        document.querySelector('.mobile-more-backdrop')?.click();
        open(mBtn);
      });
    }
  }

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog && !dialog.hidden) close();
      else open();
    } else if (e.key === 'Escape' && dialog && !dialog.hidden) {
      e.preventDefault();
      close();
    }
  });

  SKY.commandPalette = { open, close };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountTriggers);
  else mountTriggers();
})();
