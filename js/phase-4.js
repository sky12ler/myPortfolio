/*
 * SKYLER — Phase 4: Connected Skills, Interactive Jabil Terminal,
 * Leadership Impact, Achievement Medals & Credential Passport Progress
 * ---------------------------------------------------------------------------
 * Extends existing controllers cleanly behind independent feature flags.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  if (document.body?.dataset?.projectSlug) return;

  const isEnabled = (f) => (typeof SKY.flags?.isEnabled === 'function' ? SKY.flags.isEnabled(f) : true);
  const techStack = window.TECH_STACK || [];
  const projects = window.PROJECTS || [];

  /* =========================================================================
     1. BIDIRECTIONAL SKILL CONSTELLATION (Project -> Technologies Used)
     ========================================================================= */
  function initBidirectionalConstellation() {
    if (!isEnabled('bidirectionalConstellation')) return;
    const sc = document.querySelector('#stack .skill-constellation');
    if (!sc || sc.querySelector('.p4-proj-picker')) return;

    // Build verified project -> tech indices map strictly from window.TECH_STACK
    const projToTechs = new Map();
    projects.forEach(p => {
      const matchedIdx = [];
      techStack.forEach((t, idx) => {
        const hit = (t.projects || []).some(tp => {
          const low = tp.toLowerCase();
          const pt = p.title.toLowerCase();
          return low === pt || pt.includes(low) || low.includes(pt) || (low.includes('nypd') && p.slug === 'nypd-crime-pattern-analysis');
        });
        if (hit) matchedIdx.push(idx);
      });
      if (matchedIdx.length > 0) projToTechs.set(p.slug, { project: p, techIndices: matchedIdx });
    });

    const picker = document.createElement('div');
    picker.className = 'p4-proj-picker';
    picker.innerHTML = `
      <label class="p4-picker-label" for="p4-constellation-project">Show a Project's Stack:</label>
      <select id="p4-constellation-project" class="p4-proj-select" aria-label="Show a Project's Stack in Skill Constellation">
        <option value="">Select a project to highlight its verified tools…</option>
        ${[...projToTechs.values()].map(entry => `<option value="${entry.project.slug}">${entry.project.title} (${entry.techIndices.length} tools)</option>`).join('')}
      </select>
      <button type="button" class="p4-clear-proj" hidden>Reset Graph</button>
    `;
    sc.querySelector('.sc-header')?.after(picker);

    const selectEl = picker.querySelector('select');
    const clearBtn = picker.querySelector('.p4-clear-proj');
    const starEls = [...sc.querySelectorAll('.sc-star')];
    const lineEls = [...sc.querySelectorAll('.sc-line')];
    const mChips = [...sc.querySelectorAll('.sc-m-chip')];
    const catLabel = sc.querySelector('[data-sc-cat-label]');
    const nameEl = sc.querySelector('[data-sc-name]');
    const descEl = sc.querySelector('[data-sc-desc]');
    const linksEl = sc.querySelector('[data-sc-links]');

    function clearProjectMode() {
      selectEl.value = '';
      clearBtn.hidden = true;
      starEls.forEach(el => el.classList.remove('is-dimmed', 'is-proj-lit'));
      lineEls.forEach(el => el.classList.remove('is-dimmed', 'is-lit'));
      mChips.forEach(el => el.classList.remove('is-proj-lit'));
    }

    function applyProjectStack(slug) {
      if (!slug || !projToTechs.has(slug)) {
        clearProjectMode();
        return;
      }
      const { project, techIndices } = projToTechs.get(slug);
      const set = new Set(techIndices);
      const litCats = new Set(techIndices.map(i => techStack[i]?.category));
      clearBtn.hidden = false;

      starEls.forEach(el => {
        const idx = Number(el.dataset.starIdx);
        const on = set.has(idx);
        el.classList.toggle('is-selected', on);
        el.classList.toggle('is-proj-lit', on);
        el.classList.toggle('is-dimmed', !on);
      });
      mChips.forEach(el => {
        const idx = Number(el.dataset.starIdx);
        el.classList.toggle('is-selected', set.has(idx));
        el.classList.toggle('is-proj-lit', set.has(idx));
      });
      lineEls.forEach(l => {
        const on = (l.classList.contains('is-star-line') && set.has(Number(l.dataset.starIdx))) ||
                   (l.classList.contains('is-hub-line') && litCats.has(l.dataset.cat));
        l.classList.toggle('is-lit', on);
        l.classList.toggle('is-dimmed', !on);
      });

      const toolNames = techIndices.map(i => techStack[i].name);
      if (catLabel) catLabel.textContent = `PROJECT STACK · ${project.meta}`;
      if (nameEl) nameEl.textContent = project.title;
      if (descEl) descEl.textContent = `${project.description} Verified stack combination: ${toolNames.join(', ')}.`;
      if (linksEl) {
        linksEl.innerHTML = `
          <a class="sc-proj-link" href="work/${project.slug}/#p3-arch" data-cloud-portal-link>Explore Architecture ↗</a>
          ${toolNames.map(n => `<span class="sc-proj-tag">${n}</span>`).join('')}
        `;
      }
    }

    selectEl.addEventListener('change', () => applyProjectStack(selectEl.value));
    clearBtn.addEventListener('click', () => {
      clearProjectMode();
      sc.querySelector('.sc-star[data-star-idx="0"]')?.dispatchEvent(new Event('click'));
    });

    // Reset select if user clicks an individual star or category pill
    sc.querySelectorAll('.sc-star, .sc-m-chip, .sc-pill').forEach(el => {
      el.addEventListener('click', () => {
        if (selectEl.value) { selectEl.value = ''; clearBtn.hidden = true; }
      });
    });
  }

  /* =========================================================================
     2. SKILL DEPTH LABELS (Evidence-Backed, Restrained — 10 Prominent Tools)
     ========================================================================= */
  function initSkillDepthLabels() {
    if (!isEnabled('skillDepthLabels')) return;
    // Only supported evidence labels (never claiming production for academic/hackathon work)
    const DEPTH_MAP = {
      'Python': 'Used in projects',
      'LangGraph': 'Used in projects',
      'RAG': 'Used in projects',
      'LoRA': 'Learning',
      'AWS': 'Used in projects',
      'Google Cloud Run': 'Used in projects',
      'Firebase Firestore': 'Used in projects',
      'Power BI': 'Used in projects',
      'JavaScript': 'Used in projects',
      'Next.js': 'Used in projects'
    };

    document.querySelectorAll('#stack .tool-capsule').forEach(item => {
      if (item.querySelector('.p4-depth-tag')) return;
      const name = item.querySelector('strong')?.textContent?.trim();
      const label = DEPTH_MAP[name];
      if (!label) return;
      const tag = document.createElement('span');
      tag.className = `p4-depth-tag${label === 'Learning' ? ' is-learning' : ''}`;
      tag.textContent = label;
      item.appendChild(tag);
    });
  }

  /* =========================================================================
     3. JABIL INTERACTIVE TERMINAL + DAY IN THE LIFE (#experience)
     ========================================================================= */
  function initExperiencePhase4() {
    const expSec = document.querySelector('#experience');
    const ws = expSec?.querySelector('.eng-workstation');
    if (!expSec || !ws) return;

    // 3A. Simulated Local Terminal inside the Workstation Monitor
    if (isEnabled('experienceTerminal') && !ws.querySelector('[data-p4-term-toggle]')) {
      const taskbar = ws.querySelector('.ws-taskbar');
      const dynPane = ws.querySelector('.ws-dynamic-pane');
      if (taskbar && dynPane) {
        const termBtn = document.createElement('button');
        termBtn.type = 'button';
        termBtn.className = 'ws-folder-btn p4-term-toggle';
        termBtn.dataset.p4TermToggle = '1';
        termBtn.innerHTML = `<span class="ws-f-icon" aria-hidden="true">⌨️</span><span class="ws-f-label">Terminal</span>`;
        taskbar.appendChild(termBtn);

        const FILES = {
          'experience.log': [
            'Jabil Global Business Services · IT Intern (Oct 2025 – Jan 2026)',
            'Location: Bayan Lepas, Malaysia',
            '01 Supported business analysis and Power BI dashboard work.',
            '02 Contributed to app-based assessment system development.',
            '03 Explored LLM agent flows for classification and safety prediction.',
            '04 Built exposure to RAG, GenAI and agentic AI patterns.'
          ].join('\n'),
          'tools.txt': 'Verified Tools: Power BI · Python · RAG · LLM Agent Flows · Business Analysis · App Assessment Workflows',
          'contributions.md': [
            '# Verified Internship Contributions',
            '- Business analysis & Power BI operational reporting support',
            '- App-based assessment system development',
            '- Exploratory LLM agent flows for classification & safety prediction',
            '- Practical exposure to RAG & agentic AI workflow patterns'
          ].join('\n')
        };

        const COMMAND_CHIPS = ['help', 'ls', 'cat experience.log', 'cat tools.txt', 'cat contributions.md', 'clear', 'exit'];

        function openTerminal() {
          taskbar.querySelectorAll('.ws-folder-btn').forEach(b => b.classList.remove('is-active'));
          termBtn.classList.add('is-active');
          dynPane.innerHTML = `
            <div class="p4-terminal">
              <div class="p4-term-chips" aria-label="Quick terminal commands">
                ${COMMAND_CHIPS.map(c => `<button type="button" class="p4-cmd-chip" data-p4-cmd="${c}">${c}</button>`).join('')}
              </div>
              <pre class="p4-term-out" aria-live="polite">SKYLER_OS simulated portfolio shell. Type "help" or tap a command chip.\n</pre>
              <form class="p4-term-form">
                <span class="p4-prompt" aria-hidden="true">$</span>
                <input type="text" class="p4-term-input" placeholder="help, ls, cat experience.log…" autocomplete="off" aria-label="Simulated terminal command input">
                <button type="submit" class="p4-term-run">Run</button>
              </form>
            </div>
          `;

          const out = dynPane.querySelector('.p4-term-out');
          const inp = dynPane.querySelector('.p4-term-input');

          function runCmd(raw) {
            const cmd = String(raw || '').trim();
            if (!cmd) return;
            const low = cmd.toLowerCase();
            if (low === 'clear') {
              out.textContent = '';
              return;
            }
            if (low === 'exit') {
              ws.querySelector('.ws-folder-btn[data-ws-folder="company"]')?.click();
              return;
            }
            let reply = '';
            if (low === 'help') {
              reply = 'Available commands: help, ls, cat experience.log, cat tools.txt, cat contributions.md, clear, exit';
            } else if (low === 'ls') {
              reply = 'experience.log   tools.txt   contributions.md';
            } else if (low.startsWith('cat ')) {
              const fname = cmd.slice(4).trim();
              reply = FILES[fname] || `cat: ${fname}: No such portfolio file. Try "ls".`;
            } else {
              reply = `Simulated shell: command not supported ("${cmd}"). Type "help" for allowed read-only portfolio commands.`;
            }
            // Safe textContent rendering (never innerHTML / never eval)
            out.textContent += `$ ${cmd}\n${reply}\n\n`;
            out.scrollTop = out.scrollHeight;
          }

          dynPane.querySelectorAll('[data-p4-cmd]').forEach(btn => {
            btn.addEventListener('click', () => runCmd(btn.dataset.p4Cmd));
          });
          dynPane.querySelector('.p4-term-form').addEventListener('submit', (e) => {
            e.preventDefault();
            runCmd(inp.value);
            inp.value = '';
          });
        }

        termBtn.addEventListener('click', openTerminal);
      }
    }

    // 3B. Day in the Life — Illustrative Summary of Verified Jabil Activities
    if (isEnabled('experienceActivities') && !expSec.querySelector('.p4-day-strip')) {
      const ACTIVITIES = [
        { icon: '📊', title: 'Power BI Dashboards', detail: 'Supported business analysis and Power BI dashboard reporting to clarify operational metrics.' },
        { icon: '📋', title: 'Business Analysis', detail: 'Translated operational requirements into structured decision criteria and workflow specs.' },
        { icon: '🤖', title: 'LLM Agent Flows', detail: 'Explored RAG, GenAI, and agentic AI workflow patterns for structured enterprise tasks.' },
        { icon: '🛡️', title: 'Safety Classification', detail: 'Prototyped LLM-assisted classification and safety prediction flows on simulated/approved scenarios.' },
        { icon: '📱', title: 'Assessment App Dev', detail: 'Contributed to app-based assessment system development alongside the IT team.' }
      ];

      const strip = document.createElement('div');
      strip.className = 'p4-day-strip reveal visible';
      strip.innerHTML = `
        <div class="p4-day-head">
          <span class="p4-kicker">DAY IN THE LIFE · VERIFIED INTERNSHIP ACTIVITIES</span>
          <small>Illustrative summary of verified work areas (Oct 2025 – Jan 2026) — not a literal daily timetable.</small>
        </div>
        <div class="p4-day-pills" role="tablist">
          ${ACTIVITIES.map((a, i) => `<button type="button" class="p4-day-btn${i === 0 ? ' is-active' : ''}" data-day-idx="${i}" role="tab" aria-selected="${i === 0}">${a.icon} ${a.title}</button>`).join('')}
        </div>
        <p class="p4-day-readout" aria-live="polite">${ACTIVITIES[0].detail}</p>
      `;
      ws.after(strip);

      const readout = strip.querySelector('.p4-day-readout');
      strip.querySelectorAll('[data-day-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.dayIdx);
          strip.querySelectorAll('[data-day-idx]').forEach((b, idx) => {
            b.classList.toggle('is-active', idx === i);
            b.setAttribute('aria-selected', String(idx === i));
          });
          if (readout) readout.textContent = ACTIVITIES[i].detail;
        });
      });
    }
  }

  /* =========================================================================
     4. LEADERSHIP IMPACT NUMBERS (Verified Sources Only — Preserves Flip & Exit)
     ========================================================================= */
  function initLeadershipImpact() {
    if (!isEnabled('leadershipImpact')) return;
    const METRICS = [
      '7 Documented Events · 2-Year Tenure',
      '4 Documented Events · National & Industry',
      '5 AI Product & Hackathon Teams',
      'Team of 10 Led · STEM & Outreach'
    ];
    document.querySelectorAll('#leadership .leadership-card').forEach((card, i) => {
      const front = card.querySelector('.lead-front');
      if (!front || front.querySelector('.p4-impact-pill') || !METRICS[i]) return;
      const pill = document.createElement('span');
      pill.className = 'p4-impact-pill';
      pill.textContent = METRICS[i];
      const tags = front.querySelector('.leadership-tags');
      if (tags) tags.before(pill);
      else front.appendChild(pill);
    });
  }

  /* =========================================================================
     5. ACHIEVEMENT MEDAL MARKERS & SUMMARY STATISTICS (#achievements)
     ========================================================================= */
  function initAchievementsPhase4() {
    const ach = document.querySelector('#achievements');
    if (!ach) return;

    // Verified classification derived strictly from the 8 competition entries
    const MEDAL_BY_KEY = {
      'logiwise': { tier: 'blue', label: 'Participation' },
      'jabil': { tier: 'gold', label: 'Award & Top 5 Finalist' },
      'chin-hin': { tier: 'gold', label: 'Most Practical Award' },
      'signifyai': { tier: 'silver', label: 'Finalist' },
      'llm-league': { tier: 'blue', label: 'Participation' },
      'ihax': { tier: 'gold', label: 'Best Pitching Award' },
      'hackattack': { tier: 'blue', label: '11th Place · Participation' },
      'codenection': { tier: 'silver', label: 'Top 25 Finalist' }
    };

    const ORDER_KEYS = ['logiwise', 'jabil', 'chin-hin', 'signifyai', 'llm-league', 'ihax', 'hackattack', 'codenection'];
    if (isEnabled('achievementMedals')) {
      ach.querySelectorAll('.at-item').forEach((li, idx) => {
        const key = li.dataset.competition || li.dataset.key || ORDER_KEYS[idx];
        const m = MEDAL_BY_KEY[key];
        const card = li.querySelector('.at-card-open, .at-trigger, .at-card');
        if (!m || !card || card.querySelector('.p4-medal-badge')) return;
        li.classList.add(`is-medal-${m.tier}`);
        const badge = document.createElement('span');
        badge.className = `p4-medal-badge is-${m.tier}`;
        badge.textContent = `${m.tier === 'gold' ? '🥇' : m.tier === 'silver' ? '🥈' : '🔵'} ${m.label}`;
        card.prepend(badge);
      });
    }

    if (isEnabled('achievementSummary') && !ach.querySelector('.p4-ach-summary')) {
      const strip = document.createElement('div');
      strip.className = 'p4-ach-summary reveal visible';
      strip.setAttribute('aria-label', 'Verified competition summary statistics');
      strip.innerHTML = `
        <div class="p4-stat-row">
          <article><strong>8</strong><span>Verified Competitions</span></article>
          <article class="is-gold"><strong>3</strong><span>Awards Won</span></article>
          <article class="is-silver"><strong>3</strong><span>Finalist Finishes</span></article>
          <article class="is-blue"><strong>3</strong><span>Participation &amp; Submissions</span></article>
        </div>
        <p class="p4-stat-note">Transparent counting rule: Jabil IT ECP Bootcamp 3.0 earned both a Top 5 Finalist placement and a Consolation Award, so Award (3) and Finalist (3) counts reflect verified overlapping recognitions across the 8 unique competitions.</p>
      `;
      const head = ach.querySelector('.section-head');
      if (head) head.after(strip);
    }
  }

  /* =========================================================================
     6. CREDENTIAL PASSPORT PROGRESS (Deduplicated localStorage)
     ========================================================================= */
  function initCredentialProgress() {
    if (!isEnabled('credentialProgress')) return;
    const passport = document.querySelector('#achievements .cred-passport');
    if (!passport || passport.querySelector('.p4-cred-progress')) return;

    const stamps = [...passport.querySelectorAll('.cp-stamp')];
    if (!stamps.length) return;
    const total = stamps.length;
    const KEY = 'skyler-cred-stamps';

    let collected = new Set();
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(raw)) collected = new Set(raw.filter(n => Number.isInteger(n) && n >= 0 && n < total));
    } catch (e) {}

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...collected])); } catch (e) {} };

    const bar = document.createElement('div');
    bar.className = 'p4-cred-progress';
    bar.innerHTML = `
      <span class="p4-cred-count" data-cred-count>🛂 ${collected.size} / ${total} stamps collected</span>
      <button type="button" class="p4-cred-reset">Reset</button>
    `;
    passport.querySelector('.cp-header')?.after(bar);

    const countEl = bar.querySelector('[data-cred-count]');
    function sync() {
      if (countEl) countEl.textContent = `🛂 ${collected.size} / ${total} stamps collected`;
      stamps.forEach((st, idx) => st.classList.toggle('is-collected', collected.has(idx)));
    }

    stamps.forEach((st, idx) => {
      st.addEventListener('click', () => {
        if (!collected.has(idx)) {
          collected.add(idx);
          save();
          sync();
        }
      });
    });

    bar.querySelector('.p4-cred-reset').addEventListener('click', () => {
      collected.clear();
      save();
      sync();
    });

    sync();
    SKY.credentialProgress = { getCollected: () => [...collected], getTotal: () => total };
  }

  function boot() {
    // Run shortly after scene-objects & interactive-enhancements mount
    setTimeout(() => {
      initBidirectionalConstellation();
      initSkillDepthLabels();
      initExperiencePhase4();
      initLeadershipImpact();
      initAchievementsPhase4();
      initCredentialProgress();
    }, 180);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
