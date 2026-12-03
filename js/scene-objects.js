/*
 * SKYLER — Section-Specific Interactive Physical Objects Controller
 * -----------------------------------------------------------------
 * Transforms generic containers into genuine scene-integrated interactive objects
 * with full Desktop + Mobile Pocket Storybook parity:
 *   1. Experience (#experience): Dual-Monitor Engineering Workstation + Mobile Pocket Workstation
 *   2. Certifications (.credentials-panel): Collectible Credential Passport + Mobile Page-Turn Booklet
 *   3. Education (.academic-recognition): Open Academic Storybook + Mobile Single-Page Storybook
 *   4. Projects (#work): Cloud Exhibition Billboard & Curated Signage classes
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});

  /* =========================================================================
     1. EXPERIENCE — Dual-Monitor Engineering Workstation & Pocket Workstation
     ========================================================================= */
  function initExperienceWorkstation() {
    const expSec = document.querySelector('#experience');
    const expGrid = expSec?.querySelector('.experience-grid');
    if (!expSec || !expGrid || expSec.dataset.wsReady === '1') return;
    expSec.dataset.wsReady = '1';

    // Read verified existing DOM content
    const kicker = expGrid.querySelector('.kicker')?.textContent.trim() || 'OCT 2025 — JAN 2026';
    const company = expGrid.querySelector('h2')?.textContent.trim() || 'Jabil Global Business Services';
    const role = expGrid.querySelector('.role')?.textContent.trim() || 'IT Intern · Bayan Lepas, Malaysia';
    const logItems = [...expGrid.querySelectorAll('.terminal li')].map((li, i) => ({
      num: li.querySelector('b')?.textContent.trim() || String(i + 1).padStart(2, '0'),
      text: li.textContent.replace(/^\s*\d+\s*/, '').trim()
    }));

    // Preserve any mounted scene mascot stage to seat it naturally on the illustrated desk
    const existingMascot = expSec.querySelector('.scene-mascot-stage');

    const FOLDERS = [
      {
        id: 'company',
        icon: '🏢',
        label: 'Company',
        cmd: 'cat ./jabil_profile.md',
        title: company,
        subtitle: `${role} · ${kicker}`,
        body: 'Industrial-scale global manufacturing and enterprise IT environment where I bridged business analysis, Power BI reporting, application development, and agentic AI workflows.'
      },
      {
        id: 'responsibilities',
        icon: '📊',
        label: 'Responsibilities',
        cmd: 'ls ./deliverables/',
        title: 'Business Analysis & App Development',
        subtitle: 'Operational Dashboards & Assessment Systems',
        bullets: logItems.slice(0, 2)
      },
      {
        id: 'ai',
        icon: '🤖',
        label: 'AI & LLM',
        cmd: 'run ./agent_workflows.py',
        title: 'Agentic AI & Safety Prediction',
        subtitle: 'RAG, GenAI & Classification Flows',
        bullets: logItems.slice(2, 4)
      },
      {
        id: 'skills',
        icon: '⚡',
        label: 'All Logs',
        cmd: 'tail -n 4 experience.log',
        title: 'Complete Internship Log',
        subtitle: '4 Verified Contributions',
        bullets: logItems
      }
    ];

    const ws = document.createElement('div');
    ws.className = 'eng-workstation reveal visible';
    ws.innerHTML = `
      <div class="ws-monitors-row">
        <!-- Left Primary Monitor (Desktop + Mobile Interactive Pocket Workstation) -->
        <div class="ws-monitor is-primary">
          <div class="ws-bezel">
            <div class="ws-webcam" aria-hidden="true"><i></i></div>
            <div class="ws-screen">
              <div class="ws-screen-topbar">
                <span class="ws-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="ws-window-title">SKYLER_OS // WORKSTATION</span>
                <span class="ws-status-pill"><i class="ws-led-dot"></i> ACTIVE</span>
              </div>
              <div class="ws-screen-body">
                <p class="kicker ws-period">${kicker}</p>
                <h2 class="ws-company">${company}</h2>
                <p class="role ws-role">${role}</p>
                <div class="ws-dynamic-pane" aria-live="polite"></div>
              </div>
              <div class="ws-taskbar" role="tablist" aria-label="Workstation folders">
                ${FOLDERS.map((f, idx) => `
                  <button type="button" class="ws-folder-btn${idx === 0 ? ' is-active' : ''}" role="tab" aria-selected="${idx === 0}" data-ws-folder="${f.id}">
                    <span class="ws-f-icon" aria-hidden="true">${f.icon}</span>
                    <span class="ws-f-label">${f.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="ws-chin">
              <span class="ws-brand-stamp">SKYLER · LAB-03</span>
              <span class="ws-power-led" aria-hidden="true"></span>
            </div>
          </div>
          <div class="ws-stand" aria-hidden="true"><span class="ws-neck"></span><span class="ws-base"></span></div>
        </div>

        <!-- Right Complementary Terminal Monitor (Desktop Dual-Monitor Setup) -->
        <div class="ws-monitor is-terminal">
          <div class="ws-bezel">
            <div class="ws-screen">
              <div class="ws-screen-topbar">
                <span class="ws-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="ws-window-title">experience.log — bash</span>
                <span class="ws-cmd-echo" data-ws-cmd>cat ./jabil_profile.md</span>
              </div>
              <ul class="ws-log-list">
                ${logItems.map((it, idx) => `
                  <li class="ws-log-row" data-log-idx="${idx}" tabindex="0">
                    <b>${it.num}</b>
                    <span>${it.text}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
            <div class="ws-chin">
              <span class="ws-brand-stamp">SYS.MONITOR // 02</span>
              <span class="ws-power-led" aria-hidden="true"></span>
            </div>
          </div>
          <div class="ws-stand" aria-hidden="true"><span class="ws-neck"></span><span class="ws-base"></span></div>
        </div>
      </div>

      <!-- Illustrated Desk Surface with Keyboard, Mouse & Mascot Perch -->
      <div class="ws-desk-surface">
        <div class="ws-desk-props" aria-hidden="true">
          <span class="ws-keyboard"><i></i><i></i><i></i></span>
          <span class="ws-mouse"></span>
        </div>
        <div class="ws-desk-mascot-slot"></div>
      </div>
    `;

    const dynPane = ws.querySelector('.ws-dynamic-pane');
    const cmdEcho = ws.querySelector('[data-ws-cmd]');
    const logRows = [...ws.querySelectorAll('.ws-log-row')];

    function activateFolder(folderId) {
      const f = FOLDERS.find(item => item.id === folderId) || FOLDERS[0];
      ws.querySelectorAll('.ws-folder-btn').forEach(b => {
        const on = b.dataset.wsFolder === f.id;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      if (cmdEcho) cmdEcho.textContent = f.cmd;

      // Sync highlight on right terminal monitor
      logRows.forEach((row, i) => {
        const hl = (f.id === 'responsibilities' && i < 2) ||
                   (f.id === 'ai' && i >= 2) ||
                   (f.id === 'skills');
        row.classList.toggle('is-highlighted', hl);
      });

      dynPane.classList.remove('is-switching');
      void dynPane.offsetWidth;
      dynPane.classList.add('is-switching');

      if (f.bullets) {
        dynPane.innerHTML = `
          <div class="ws-pane-head"><strong>${f.title}</strong><span>${f.subtitle}</span></div>
          <ul class="ws-pane-list">${f.bullets.map(b => `<li><b>${b.num}</b><span>${b.text}</span></li>`).join('')}</ul>
        `;
      } else {
        dynPane.innerHTML = `
          <div class="ws-pane-head"><strong>${f.title}</strong><span>${f.subtitle}</span></div>
          <p class="ws-pane-copy">${f.body}</p>
        `;
      }
    }

    ws.querySelectorAll('.ws-folder-btn').forEach(btn => {
      btn.addEventListener('click', () => activateFolder(btn.dataset.wsFolder));
    });
    logRows.forEach((row, i) => {
      row.addEventListener('click', () => activateFolder(i < 2 ? 'responsibilities' : 'ai'));
    });

    activateFolder('company');

    if (existingMascot) {
      ws.querySelector('.ws-desk-mascot-slot')?.appendChild(existingMascot);
    }
    expGrid.replaceWith(ws);
  }

  /* =========================================================================
     2. CERTIFICATIONS — Collectible Credential Passport + Mobile Page Turns
     ========================================================================= */
  function initCredentialPassport() {
    const credPanel = document.querySelector('#achievements .credentials-panel');
    const credGrid = credPanel?.querySelector('.credential-grid');
    if (!credPanel || !credGrid || credPanel.dataset.passportReady === '1') return;
    credPanel.dataset.passportReady = '1';

    const rawCreds = [...credGrid.querySelectorAll('article')].map((art, idx) => ({
      id: `cred-${idx}`,
      year: art.querySelector('.credential-year')?.textContent.trim() || '',
      title: art.querySelector('h3')?.textContent.trim() || '',
      issuer: art.querySelector('p')?.textContent.trim() || ''
    }));

    const STAMP_SHAPES = ['circle', 'oval', 'scalloped', 'hex', 'visa', 'crest'];
    const STAMP_CODES = ['AWS-CF', 'MUET-4.5', 'AI-AWR', 'AI-APP', 'ADSE-24', 'PLN-UM'];
    const STAMP_NOTES = [
      'Verified AWS Academy Graduate foundational cloud computing credential covering core AWS services, security, architecture, and pricing.',
      'Malaysian University English Test Band 4.5 certifying strong academic and professional English communication proficiency.',
      'MyDIGITAL and Intel AI for Rakyat foundational artificial intelligence literacy badge.',
      'MyDIGITAL and Intel AI for Rakyat applied AI awareness and practical understanding badge.',
      'ASEAN Data Science Explorers learning credential focused on structured data analytics and visualization.',
      'Programming League National participation credential organised by PEKOM, Universiti Malaya.'
    ];

    const passport = document.createElement('div');
    passport.className = 'cred-passport';
    passport.innerHTML = `
      <div class="cp-header">
        <div class="cp-emblem" aria-hidden="true"><span>✦</span></div>
        <div class="cp-title-block">
          <span class="cp-kicker">SKYLER // LEARNING PASSPORT</span>
          <h3>Verified Credentials &amp; Stamp Collection</h3>
        </div>
        <div class="cp-page-controls" aria-label="Passport page navigation">
          <button type="button" class="cp-page-btn" data-cp-dir="-1" aria-label="Previous passport page">‹</button>
          <span class="cp-page-indicator" data-cp-ind>Page 1 / 3</span>
          <button type="button" class="cp-page-btn" data-cp-dir="1" aria-label="Next passport page">›</button>
        </div>
      </div>

      <div class="cp-spread" data-cp-spread>
        <div class="cp-spine" aria-hidden="true"></div>
        <div class="cp-stamps-grid">
          ${rawCreds.map((c, i) => `
            <button type="button" class="cp-stamp is-shape-${STAMP_SHAPES[i % STAMP_SHAPES.length]}" data-cred-idx="${i}" data-cp-page="${Math.floor(i / 2)}" aria-pressed="false">
              <span class="cp-stamp-ring" aria-hidden="true"></span>
              <span class="cp-stamp-code">${STAMP_CODES[i] || 'CERT'}</span>
              <strong class="cp-stamp-title">${c.title}</strong>
              <span class="cp-stamp-issuer">${c.issuer}</span>
              <span class="cp-stamp-year">${c.year}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="cp-archive-slip" aria-live="polite" hidden>
        <div class="cp-slip-inner">
          <div class="cp-slip-head">
            <span class="cp-slip-badge" data-slip-code></span>
            <span class="cp-slip-year" data-slip-year></span>
            <button type="button" class="cp-slip-close" aria-label="Close credential slip">×</button>
          </div>
          <h4 class="cp-slip-title" data-slip-title></h4>
          <p class="cp-slip-issuer" data-slip-issuer></p>
          <p class="cp-slip-note" data-slip-note></p>
          <p class="cp-slip-disclaimer">Verified entry from Skyler's CV &amp; public academic profile. Decorative passport framing is stylistic.</p>
        </div>
      </div>
    `;

    const stamps = [...passport.querySelectorAll('.cp-stamp')];
    const slip = passport.querySelector('.cp-archive-slip');
    const spread = passport.querySelector('[data-cp-spread]');
    const indEl = passport.querySelector('[data-cp-ind]');
    const totalPages = Math.ceil(rawCreds.length / 2);
    let curPage = 0;

    function updateMobilePage() {
      const mobile = window.innerWidth <= 820;
      stamps.forEach(st => {
        const p = Number(st.dataset.cpPage);
        st.classList.toggle('is-page-hidden', mobile && p !== curPage);
      });
      if (indEl) indEl.textContent = `Page ${curPage + 1} / ${totalPages}`;
    }

    function turnPage(dir) {
      curPage = (curPage + dir + totalPages) % totalPages;
      spread.classList.remove('is-turning');
      void spread.offsetWidth;
      spread.classList.add('is-turning');
      updateMobilePage();
    }

    passport.querySelectorAll('.cp-page-btn').forEach(btn => {
      btn.addEventListener('click', () => turnPage(Number(btn.dataset.cpDir)));
    });

    // Touch swipe left/right on passport spread
    let sx = 0;
    spread.addEventListener('touchstart', e => { sx = e.touches[0]?.clientX || 0; }, { passive: true });
    spread.addEventListener('touchend', e => {
      if (!sx || window.innerWidth > 820) return;
      const dx = (e.changedTouches[0]?.clientX || 0) - sx;
      sx = 0;
      if (Math.abs(dx) > 42) turnPage(dx < 0 ? 1 : -1);
    }, { passive: true });

    stamps.forEach((st, idx) => {
      st.addEventListener('click', () => {
        st.classList.remove('is-stamping');
        void st.offsetWidth;
        st.classList.add('is-stamping');
        stamps.forEach(other => {
          const active = other === st;
          other.classList.toggle('is-selected', active);
          other.setAttribute('aria-pressed', String(active));
        });
        const c = rawCreds[idx];
        slip.querySelector('[data-slip-code]').textContent = STAMP_CODES[idx] || 'CREDENTIAL';
        slip.querySelector('[data-slip-year]').textContent = c.year;
        slip.querySelector('[data-slip-title]').textContent = c.title;
        slip.querySelector('[data-slip-issuer]').textContent = c.issuer;
        slip.querySelector('[data-slip-note]').textContent = STAMP_NOTES[idx] || '';
        slip.hidden = false;
        slip.classList.remove('is-unfolding');
        void slip.offsetWidth;
        slip.classList.add('is-unfolding');
      });
    });

    passport.querySelector('.cp-slip-close')?.addEventListener('click', () => {
      slip.hidden = true;
      stamps.forEach(s => { s.classList.remove('is-selected'); s.setAttribute('aria-pressed', 'false'); });
    });

    window.addEventListener('resize', updateMobilePage, { passive: true });
    updateMobilePage();
    credGrid.replaceWith(passport);
  }

  /* =========================================================================
     3. EDUCATION — Open Academic Storybook + Mobile Single-Page Storybook
     ========================================================================= */
  function initAcademicStorybook() {
    const acad = document.querySelector('#achievements .academic-recognition');
    if (!acad || acad.dataset.bookReady === '1') return;
    acad.dataset.bookReady = '1';

    const transcript = window.ASSETS_INDEX?.documents?.['academic-transcript'];
    const transcriptHref = transcript?.approvedForPublic && transcript.downloadable ? transcript.path : null;
    const resumeDoc = window.ASSETS_INDEX?.documents?.resume;
    const resumeHref = resumeDoc?.path || 'assets/latest cv/Hii Zi Wei CV.pdf';

    const book = document.createElement('div');
    book.className = 'edu-storybook';
    book.innerHTML = `
      <div class="esb-bookmarks" role="tablist" aria-label="Academic storybook pages">
        <button type="button" class="esb-bm is-active" data-esb-page="0" role="tab" aria-selected="true">I. Degree</button>
        <button type="button" class="esb-bm" data-esb-page="1" role="tab" aria-selected="false">II. CGPA 3.96</button>
        <button type="button" class="esb-bm" data-esb-page="2" role="tab" aria-selected="false">III. Transcript</button>
      </div>
      <div class="esb-book-frame" data-esb-frame>
        <div class="esb-spine" aria-hidden="true"></div>
        <div class="esb-ribbon" aria-hidden="true"></div>

        <!-- Left Page (Mobile Page 1) -->
        <article class="esb-page is-left" data-esb-p="0">
          <span class="esb-page-num">CHAPTER I · ACADEMIC BACKGROUND</span>
          <h4>Universiti Tunku Abdul Rahman</h4>
          <p class="esb-degree">Bachelor of Computer Science (Honours)</p>
          <div class="esb-meta-row">
            <span>First-Class Honours</span>
            <span>2023 – 2026</span>
          </div>
          <p class="esb-copy">Awarded the <strong>100% UTAR Top Achiever Scholarship</strong> and named a consistent <strong>President's List</strong> recipient across both Bachelor of Computer Science and Foundation studies.</p>
        </article>

        <!-- Right Page (Mobile Page 2 & 3 combined on desktop, split cleanly on mobile) -->
        <article class="esb-page is-right" data-esb-p="1">
          <span class="esb-page-num">CHAPTER II · HONOURS &amp; TRANSCRIPT</span>
          <div class="esb-cgpa-seal">
            <strong>3.96 <em>/ 4.00</em></strong>
            <span>Cumulative Grade Point Average</span>
          </div>
          <div class="esb-transcript-slip" data-esb-p="2">
            <div class="esb-slip-head">
              <span>OFFICIAL RECORD SLIP</span>
              <b>PDF</b>
            </div>
            <p>${transcriptHref ? 'Verified academic transcript and full engineering résumé available for direct download.' : 'Full engineering résumé available for direct download.'}</p>
            <div class="esb-actions">
              ${transcriptHref ? `<a class="button primary" href="${transcriptHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-Academic-Transcript.pdf">Download Academic Transcript</a>` : ''}
              <a class="button ghost" href="${resumeHref}" target="_blank" rel="noopener" download="Hii-Zi-Wei-Resume.pdf">Download Résumé</a>
            </div>
          </div>
        </article>
      </div>
      <div class="esb-mobile-nav">
        <button type="button" class="esb-nav-btn" data-esb-dir="-1" aria-label="Previous storybook page">‹ Prev Page</button>
        <span class="esb-nav-ind" data-esb-ind>Page 1 / 3</span>
        <button type="button" class="esb-nav-btn" data-esb-dir="1" aria-label="Next storybook page">Next Page ›</button>
      </div>
    `;

    const frame = book.querySelector('[data-esb-frame]');
    const ind = book.querySelector('[data-esb-ind]');
    let curPage = 0;

    function syncBookPage() {
      const mobile = window.innerWidth <= 820;
      book.dataset.mobilePage = String(curPage);
      book.classList.toggle('is-mobile-paged', mobile);
      book.querySelectorAll('.esb-bm').forEach((bm, i) => {
        const on = i === curPage;
        bm.classList.toggle('is-active', on);
        bm.setAttribute('aria-selected', String(on));
      });
      if (ind) ind.textContent = `Page ${curPage + 1} / 3`;
    }

    function setPage(p) {
      curPage = ((p % 3) + 3) % 3;
      frame.classList.remove('is-turning');
      void frame.offsetWidth;
      frame.classList.add('is-turning');
      syncBookPage();
    }

    book.querySelectorAll('.esb-bm').forEach(bm => {
      bm.addEventListener('click', () => setPage(Number(bm.dataset.esbPage)));
    });
    book.querySelectorAll('.esb-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => setPage(curPage + Number(btn.dataset.esbDir)));
    });

    let sx = 0;
    frame.addEventListener('touchstart', e => { sx = e.touches[0]?.clientX || 0; }, { passive: true });
    frame.addEventListener('touchend', e => {
      if (!sx || window.innerWidth > 820) return;
      const dx = (e.changedTouches[0]?.clientX || 0) - sx;
      sx = 0;
      if (Math.abs(dx) > 42) setPage(curPage + (dx < 0 ? 1 : -1));
    }, { passive: true });

    window.addEventListener('resize', syncBookPage, { passive: true });
    syncBookPage();
    acad.replaceWith(book);
  }

  /* =========================================================================
     4. PROJECTS — Cloud Exhibition Billboard & Curated Rhythm Tagging
     ========================================================================= */
  function decorateCloudExhibition() {
    const cards = [...document.querySelectorAll('#work .project-card')];
    cards.forEach((card, i) => {
      if (i === 0 || i === 1) {
        card.classList.add('is-exhibition-flagship');
      } else {
        card.classList.add('is-exhibition-piece');
      }
      if (!card.querySelector('.exh-hanging-tag')) {
        const tag = document.createElement('span');
        tag.className = 'exh-hanging-tag';
        tag.setAttribute('aria-hidden', 'true');
        tag.textContent = i < 2 ? `FLAGSHIP · 0${i + 1}` : `EXHIBIT · ${String(i + 1).padStart(2, '0')}`;
        card.prepend(tag);
      }
    });
  }

  function initAll() {
    initExperienceWorkstation();
    initCredentialPassport();
    initAcademicStorybook();
    decorateCloudExhibition();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
