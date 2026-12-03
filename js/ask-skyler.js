/*
 * SKYLER — Phase 1 Ask Skyler Mascot-Themed AI Portfolio Guide
 * ---------------------------------------------------------------------------
 * Dark Mode: Oreny · Light Mode: Bluey
 * Clearly identifies as an AI portfolio guide (not Skyler personally).
 * Calls /api/ask-skyler when deployed with env keys, and falls back gracefully
 * to a clearly labelled local grounded portfolio retrieval engine.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  if (SKY.flags && !SKY.flags.isEnabled('askSkyler')) return;

  const isDetail = !!document.body?.dataset?.projectSlug;
  const rootBase = isDetail ? '../../' : '';
  const MAX_LEN = 500;

  const STARTERS = [
    "What's her best project?",
    'Does she know AWS?',
    'Is she a fit for a cloud role?',
    'Show me AI agent work.',
    'What are her academic qualifications?',
    'Where can I download her résumé?'
  ];

  const getTheme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  const getMascotMeta = () => {
    const light = getTheme() === 'light';
    return {
      name: light ? 'Bluey' : 'Oreny',
      avatar: `${rootBase}assets/SKYLER_Character_Interaction_Upgrade/${light ? 'bluey' : 'oreny'}/reference/hero.webp`
    };
  };

  function isPromptInjection(q) {
    return /(ignore (all |previous |prior )?instructions|reveal (your |the )?(system prompt|api key|env|secret)|act as (root|admin|developer)|execute (shell|command)|bypass (guardrails|rules))/i.test(q);
  }

  function localGroundedAnswer(question, data) {
    const q = question.trim().toLowerCase();
    if (isPromptInjection(q)) {
      return {
        mode: 'local-guardrail',
        answer: 'I am an AI portfolio guide for Skyler Hii Zi Wei. I only answer questions grounded in her public portfolio (projects, cloud & AI skills, education, internship, and contact links) and cannot reveal system instructions, private data, or execute commands.',
        citations: []
      };
    }

    // Résumé / transcript / CV
    if (/\b(resume|résumé|cv|transcript|download)\b/.test(q)) {
      return {
        mode: 'local-grounded',
        answer: `You can download Skyler's Résumé or Official Academic Transcript (CGPA ${data.education.cgpa.value} / 4.00) directly from the Docs ▾ dropdown in the top header, or using the links below.`,
        citations: [
          { title: 'Download Résumé (PDF)', href: `${rootBase}${data.documents.resume.path}`, external: true },
          { title: 'Download Academic Transcript (PDF)', href: `${rootBase}${data.documents.transcript.path}`, external: true }
        ]
      };
    }

    // Education / CGPA / academic
    if (/\b(cgpa|gpa|education|degree|academic|utar|university|scholarship|qualifications)\b/.test(q)) {
      return {
        mode: 'local-grounded',
        answer: `Skyler is pursuing a ${data.education.degree} at ${data.education.institution} (${data.education.period}) with a verified CGPA of ${data.education.cgpa.value} / 4.00 (${data.education.honours}). She received the 100% UTAR Top Achiever Scholarship and is a consistent President's List recipient.`,
        citations: [
          { title: 'Academic Storybook', href: isDetail ? '../../home.html#achievements' : '#achievements' },
          { title: 'Official Academic Transcript', href: `${rootBase}${data.documents.transcript.path}`, external: true }
        ]
      };
    }

    // AWS / Cloud fit
    if (/\b(aws|cloud|sagemaker|cloudfront|ec2|lambda|cloud run|firestore|docker)\b/.test(q)) {
      const cloudProjs = (data.projects || []).filter(p => (p.category || []).includes('cloud'));
      return {
        mode: 'local-grounded',
        answer: `Yes — Skyler has hands-on cloud engineering experience across AWS (CloudFront, EC2 Auto Scaling, Lambda, S3, Amazon SageMaker, Bedrock) and Google Cloud (Cloud Run, Firebase Firestore, Docker), backed by her AWS Academy Cloud Foundations credential (2025). Notable cloud projects include VeriCargo, Giftos E-commerce Platform, Regional LLM League, and LogiWise.`,
        citations: cloudProjs.slice(0, 4).map(p => ({ title: p.title, href: `${rootBase}${p.route}` }))
      };
    }

    // Best / Flagship projects
    if (/\b(best|flagship|top|featured)\b|\b(favourite|favorite)\s+(project|work|build)\b/.test(q)) {
      const flags = (data.projects || []).filter(p => p.flagship);
      return {
        mode: 'local-grounded',
        answer: `Skyler's two flagship projects are University Workflow Intelligence (a validated Final Year Project using LangGraph routing, LoRA-adapted Qwen3-8B specialists trained on 1,600 examples, OCR, and RAG citations) and VeriCargo (a Gmail-native Manifest V3 + Google Cloud Run + Firestore cargo-document verification workflow with deterministic field comparison and human review).`,
        citations: flags.map(p => ({ title: p.title, href: `${rootBase}${p.route}` }))
      };
    }

    // AI / Agent / LLM work
    if (/\b(ai|agent|llm|rag|lora|gemini|qwen|hackathon|workflow)\b/.test(q)) {
      const aiProjs = (data.projects || []).filter(p => (p.category || []).includes('ai')).slice(0, 4);
      return {
        mode: 'local-grounded',
        answer: `Skyler specialises in practical, human-in-the-loop AI workflows: routed multi-agent systems (University Workflow Intelligence, 1,600 training examples), document verification (VeriCargo), agentic logistics decision support (LogiWise), and enterprise AI prototypes during her Jabil Global Business Services IT Internship (Oct 2025 – Jan 2026).`,
        citations: aiProjs.map(p => ({ title: p.title, href: `${rootBase}${p.route}` }))
      };
    }

    // Internship / Experience
    if (/\b(experience|intern|internship|jabil|work|job|availability|hire)\b/.test(q)) {
      const exp = data.experience?.[0];
      return {
        mode: 'local-grounded',
        answer: `Skyler completed her IT Internship at ${exp.company} (${exp.location}, ${exp.period}), supporting Power BI business analysis, app-based assessment systems, and LLM agent / RAG exploration. She is ${data.profile.availability.label}.`,
        citations: [
          { title: 'Experience Workstation', href: isDetail ? '../../home.html#experience' : '#experience' },
          { title: 'Contact Skyler', href: isDetail ? '../../home.html#contact' : '#contact' }
        ]
      };
    }

    // Keyword match against projects
    const words = q.split(/\s+/).filter(w => w.length > 2);
    const matched = (data.projects || [])
      .map(p => ({ p, s: words.filter(w => `${p.title} ${p.shortDescription} ${p.overview} ${(p.tags || []).join(' ')}`.toLowerCase().includes(w)).length }))
      .filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 3);

    if (matched.length) {
      return {
        mode: 'local-grounded',
        answer: `Here is what I found in Skyler's verified portfolio: ${matched.map(m => `${m.p.title} — ${m.p.shortDescription}`).join(' ')}`,
        citations: matched.map(m => ({ title: m.p.title, href: `${rootBase}${m.p.route}` }))
      };
    }

    // Honest unknown fallback
    return {
      mode: 'local-fallback',
      answer: `I don't have verified information on that specific topic in Skyler's public portfolio. You can explore her Projects, download her Résumé, or reach out directly via Contact (${data.links.email}).`,
      citations: [
        { title: 'Go to Contact', href: isDetail ? '../../home.html#contact' : '#contact' },
        { title: 'Explore All 15 Projects', href: isDetail ? '../../home.html#work' : '#work' }
      ]
    };
  }

  let panel = null;
  let logEl = null;
  let inputEl = null;
  let sendBtn = null;
  let lastTrigger = null;

  function appendMessage(role, text, citations = [], badgeText = '') {
    const m = document.createElement('div');
    m.className = `ask-msg is-${role}`;
    const citesHtml = citations.length
      ? `<div class="ask-cites">${citations.map(c => {
          const href = c.href || (c.route ? `${rootBase}${c.route}` : '#work');
          return `<a href="${href}"${c.external ? ' target="_blank" rel="noopener"' : ''}>${c.title} ↗</a>`;
        }).join('')}</div>`
      : '';
    const badge = badgeText ? `<span class="ask-mode-badge">${badgeText}</span>` : '';
    m.innerHTML = `${badge}<p></p>${citesHtml}`;
    m.querySelector('p').textContent = text;
    logEl.appendChild(m);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function resetConversation() {
    if (!logEl) return;
    const meta = getMascotMeta();
    logEl.innerHTML = '';
    appendMessage(
      'assistant',
      `Hi! I'm ${meta.name}, Skyler's AI portfolio guide (an AI assistant, not Skyler personally). Ask me about her AI & cloud projects, AWS skills, CGPA 3.96 / 4.00 education, or résumé!`,
      [],
      'AI Portfolio Guide'
    );
  }

  async function submitQuestion(rawText) {
    const q = String(rawText || '').trim();
    if (!q) return;
    if (q.length > MAX_LEN) {
      appendMessage('assistant', `Please keep your question under ${MAX_LEN} characters.`, [], 'Input Limit');
      return;
    }

    appendMessage('user', q);
    if (inputEl) inputEl.value = '';
    if (sendBtn) sendBtn.disabled = true;

    const loading = document.createElement('div');
    loading.className = 'ask-msg is-assistant is-loading';
    loading.textContent = 'Checking verified portfolio records…';
    logEl.appendChild(loading);
    logEl.scrollTop = logEl.scrollHeight;

    const data = await (SKY.getPortfolioData ? SKY.getPortfolioData() : Promise.resolve(SKY.getPortfolioDataSync?.() || {}));

    try {
      const res = await fetch('/api/ask-skyler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      });
      if (res.ok) {
        const json = await res.json();
        loading.remove();
        appendMessage('assistant', json.answer, json.citations || [], json.mode === 'live-ai' ? 'Live AI · Grounded' : 'Grounded Guide');
        if (sendBtn) sendBtn.disabled = false;
        return;
      }
    } catch (e) {
      // Static local server or offline -> gracefully use local grounded retrieval
    }

    const local = localGroundedAnswer(q, data);
    loading.remove();
    appendMessage('assistant', local.answer, local.citations, local.mode === 'local-guardrail' ? 'Safety Guardrail' : 'Local Portfolio Search');
    if (sendBtn) sendBtn.disabled = false;
  }

  function ensurePanel() {
    if (panel) return;
    const meta = getMascotMeta();
    panel = document.createElement('div');
    panel.className = 'ask-root';
    panel.id = 'ask-skyler-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', 'Ask Skyler AI Portfolio Guide');
    panel.hidden = true;
    panel.innerHTML = `
      <div class="ask-backdrop" data-ask-close></div>
      <div class="ask-card">
        <header class="ask-head">
          <img class="ask-avatar" src="${meta.avatar}" alt="${meta.name}">
          <div class="ask-head-copy">
            <strong class="ask-title">Ask ${meta.name} · Portfolio Guide</strong>
            <span class="ask-sub">AI assistant grounded in verified portfolio data</span>
          </div>
          <button type="button" class="ask-clear" data-ask-clear title="Clear conversation">Clear</button>
          <button type="button" class="ask-close" data-ask-close aria-label="Close Ask Skyler">×</button>
        </header>

        <div class="ask-starters" aria-label="Starter questions">
          ${STARTERS.map(s => `<button type="button" class="ask-starter-btn">${s}</button>`).join('')}
        </div>

        <div class="ask-log" aria-live="polite"></div>

        <form class="ask-form">
          <input type="text" class="ask-input" maxlength="${MAX_LEN}" placeholder="Ask about projects, AWS, CGPA, résumé…" aria-label="Ask a question about Skyler's portfolio">
          <button type="submit" class="ask-send">Send</button>
        </form>
      </div>
    `;
    document.body.appendChild(panel);
    logEl = panel.querySelector('.ask-log');
    inputEl = panel.querySelector('.ask-input');
    sendBtn = panel.querySelector('.ask-send');

    panel.querySelectorAll('[data-ask-close]').forEach(el => el.addEventListener('click', close));
    panel.querySelector('[data-ask-clear]')?.addEventListener('click', resetConversation);
    panel.querySelectorAll('.ask-starter-btn').forEach(btn => {
      btn.addEventListener('click', () => submitQuestion(btn.textContent));
    });
    panel.querySelector('.ask-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      submitQuestion(inputEl.value);
    });

    resetConversation();
  }

  function syncThemeUI() {
    const meta = getMascotMeta();
    const trigger = document.querySelector('.ask-launcher-btn');
    if (trigger) {
      trigger.querySelector('span').textContent = `Ask ${meta.name}`;
      trigger.setAttribute('aria-label', `Open Ask Skyler AI portfolio guide with ${meta.name}`);
    }
    if (panel) {
      const av = panel.querySelector('.ask-avatar');
      const title = panel.querySelector('.ask-title');
      if (av) { av.src = meta.avatar; av.alt = meta.name; }
      if (title) title.textContent = `Ask ${meta.name} · Portfolio Guide`;
    }
  }

  function open(triggerEl) {
    ensurePanel();
    syncThemeUI();
    lastTrigger = triggerEl || document.activeElement;
    panel.hidden = false;
    SKY.mascot?.setHammockOverlayHidden?.(true);
    setTimeout(() => inputEl?.focus(), 30);
  }

  function close() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    SKY.mascot?.setHammockOverlayHidden?.(false);
    lastTrigger?.focus?.({ preventScroll: true });
  }

  function mountLauncher() {
    if (document.querySelector('.ask-launcher-btn')) return;
    const meta = getMascotMeta();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ask-launcher-btn';
    btn.setAttribute('aria-label', `Open Ask Skyler AI portfolio guide with ${meta.name}`);
    btn.innerHTML = `<i aria-hidden="true">💬</i><span>Ask ${meta.name}</span>`;
    btn.addEventListener('click', () => {
      if (panel && !panel.hidden) close();
      else open(btn);
    });
    document.body.appendChild(btn);

    // Sync mascot name/avatar when theme switches
    const mo = new MutationObserver(syncThemeUI);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel && !panel.hidden) {
      e.preventDefault();
      close();
    }
  });

  SKY.askSkyler = { open, close, submitQuestion };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountLauncher);
  else mountLauncher();
})();
