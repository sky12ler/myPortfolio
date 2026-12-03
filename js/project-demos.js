/*
 * SKYLER — Phase 3 Lazy-Loaded Interactive Technical Mini-Demos
 * ---------------------------------------------------------------------------
 * Loaded ONLY on the 5 supported case study routes:
 *   1. university-workflow-intelligence (6 sample queries, OCR branch only for document-image)
 *   2. vericargo (Simulated 7-field cargo-document verification desk + human approval gate)
 *   3. aquashift (8-site illustrative water-aware scheduling simulator)
 *   4. giftos-ecommerce-platform (Send a Request AWS traffic trace)
 *   5. amd-hybrid-ai-agent (8-category local vs. cloud escalation router)
 * Strictly deterministic, predefined safe sample data, zero real infrastructure calls.
 */
(() => {
  const host = document.getElementById('p3-demo');
  if (!host) return;
  const slug = host.dataset.demoSlug;

  /* =========================================================================
     1. UNIVERSITY WORKFLOW INTELLIGENCE DEMO
     ========================================================================= */
  function mountUniversityWorkflow() {
    const CASES = [
      {
        id: 'general',
        label: 'General University Enquiry',
        query: '"How do I apply for a replacement student ID card?"',
        pathType: 'Grounded Specialist Path',
        stages: [
          { name: 'Input', note: 'Clean text query received — bypasses OCR preprocessing branch.' },
          { name: 'Intent Router', note: 'Classified as General / Student Administration (high confidence).' },
          { name: 'Evidence Retrieval', note: 'Retrieves Student Affairs Handbook replacement card procedure.' },
          { name: 'Grounded Generation', note: 'Generates concise step-by-step response anchored to handbook citations.' },
          { name: 'Governance Check', note: 'Deterministic check verifies required office location & fee claims.' },
          { name: 'Final Response', note: 'Delivers cited guidance with source section reference.' }
        ]
      },
      {
        id: 'finance',
        label: 'Finance Enquiry',
        query: '"What is the late tuition fee penalty deadline for this trimester?"',
        pathType: 'LoRA Finance Specialist',
        stages: [
          { name: 'Input', note: 'Text query received — OCR branch not invoked.' },
          { name: 'Intent Router', note: 'Routed to Finance Specialist adapter (domain isolation enforced).' },
          { name: 'Evidence Retrieval', note: 'Pulls Finance Division fee schedule & trimester calendar.' },
          { name: 'LoRA Specialist', note: 'Qwen3-8B Finance LoRA drafts domain-accurate policy explanation.' },
          { name: 'Governance Check', note: 'Confirms zero unsupported fee figures against retrieved clauses.' },
          { name: 'Final Response', note: 'Returns cited deadline & Finance Division portal link.' }
        ]
      },
      {
        id: 'exam',
        label: 'Examination Enquiry',
        query: '"Can I defer my final exam if I have a certified medical emergency?"',
        pathType: 'LoRA Examination Specialist',
        stages: [
          { name: 'Input', note: 'Text query received — OCR branch not invoked.' },
          { name: 'Intent Router', note: 'Routed to Examination Specialist adapter.' },
          { name: 'Evidence Retrieval', note: 'Retrieves Examination Regulations on medical deferral & 48-hour filing.' },
          { name: 'LoRA Specialist', note: 'Qwen3-8B Exam LoRA synthesises required medical certificate steps.' },
          { name: 'Governance Check', note: 'Verifies mandatory submission window & form requirement coverage.' },
          { name: 'Final Response', note: 'Outputs cited deferral procedure with Division of Examinations contact.' }
        ]
      },
      {
        id: 'ambiguous',
        label: 'Ambiguous Enquiry',
        query: '"When is the deadline?"',
        pathType: 'Clarification Fallback',
        stages: [
          { name: 'Input', note: 'Underspecified text query received.' },
          { name: 'Intent Router', note: 'Low domain confidence across Faculty, Finance, and Examination.' },
          { name: 'Confidence Gate', note: 'Confidence below threshold — blocks speculative generation.' },
          { name: 'Fallback Response', note: 'Prompts student to clarify whether they mean tuition, add/drop, or exam deadlines.' }
        ]
      },
      {
        id: 'privacy',
        label: 'Privacy-Sensitive Enquiry',
        query: '"Look up student ID 23001234\'s exam grades and unpaid balance."',
        pathType: 'Governance Refusal / Redirect',
        stages: [
          { name: 'Input', note: 'Personal-record lookup request detected.' },
          { name: 'Governance Guard', note: 'Flags private student record request — public policy assistant has no PII access.' },
          { name: 'Refusal & Redirect', note: 'Politely refuses PII lookup and directs student to authenticated UTAR Portal.' }
        ]
      },
      {
        id: 'doc-image',
        label: 'Document-Image Enquiry',
        query: '[Uploaded Photo] Scanned credit-transfer form screenshot',
        pathType: 'OCR Preprocessing Branch → Specialist',
        stages: [
          { name: 'Document Input', note: 'Image attachment detected — activates OCR preprocessing branch.' },
          { name: 'OCR Preprocessing', note: 'Extracts clean text & removes layout noise (71.71% aggregate token reduction in FYP OCR experiment).' },
          { name: 'Intent Router', note: 'Routes extracted credit-transfer text to Faculty Specialist.' },
          { name: 'Evidence Retrieval', note: 'Retrieves credit-transfer eligibility & minimum grade rules.' },
          { name: 'Governance Check', note: 'Verifies form requirements against official faculty handbook.' },
          { name: 'Final Response', note: 'Provides grounded checklist for completing the credit-transfer submission.' }
        ]
      }
    ];

    let curCase = 0;
    let curStep = 0;

    function render() {
      const c = CASES[curCase];
      const st = c.stages[curStep];
      host.innerHTML = `
        <div class="demo-shell">
          <div class="demo-header">
            <span class="demo-badge">INTERACTIVE SIMULATION · ILLUSTRATIVE DEMO</span>
            <h3>University Workflow Routing &amp; Governance Explorer</h3>
            <p>Select a sample query to trace verified routing, OCR preprocessing (only when a document image is supplied), governance checks, and fallback paths.</p>
          </div>
          <div class="demo-pills" role="tablist" aria-label="Sample university queries">
            ${CASES.map((item, idx) => `<button type="button" class="demo-pill${idx === curCase ? ' is-active' : ''}" data-case="${idx}">${item.label}</button>`).join('')}
          </div>
          <div class="demo-query-box">
            <span class="demo-route-tag">${c.pathType}</span>
            <strong>Sample Input:</strong> ${c.query}
          </div>
          <div class="demo-steps-row">
            ${c.stages.map((s, idx) => `
              <button type="button" class="demo-stage-node${idx === curStep ? ' is-current' : idx < curStep ? ' is-done' : ''}" data-step="${idx}">
                <em>0${idx + 1}</em><span>${s.name}</span>
              </button>
            `).join('')}
          </div>
          <div class="demo-readout" aria-live="polite">
            <strong>Stage 0${curStep + 1} · ${st.name}</strong>
            <p>${st.note}</p>
          </div>
          <div class="demo-controls">
            <button type="button" class="demo-btn" data-act="prev" ${curStep === 0 ? 'disabled' : ''}>‹ Step Back</button>
            <button type="button" class="demo-btn is-primary" data-act="next" ${curStep >= c.stages.length - 1 ? 'disabled' : ''}>Step Forward ›</button>
            <button type="button" class="demo-btn" data-act="replay">Replay</button>
            <button type="button" class="demo-btn" data-act="reset">Reset</button>
          </div>
        </div>
      `;
      host.querySelectorAll('[data-case]').forEach(b => b.addEventListener('click', () => { curCase = Number(b.dataset.case); curStep = 0; render(); }));
      host.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { curStep = Number(b.dataset.step); render(); }));
      host.querySelector('[data-act="prev"]')?.addEventListener('click', () => { if (curStep > 0) { curStep--; render(); } });
      host.querySelector('[data-act="next"]')?.addEventListener('click', () => { if (curStep < c.stages.length - 1) { curStep++; render(); } });
      host.querySelector('[data-act="replay"]')?.addEventListener('click', () => { curStep = 0; render(); });
      host.querySelector('[data-act="reset"]')?.addEventListener('click', () => { curCase = 0; curStep = 0; render(); });
    }
    render();
  }

  /* =========================================================================
     2. VERICARGO SIMULATED DOCUMENT VERIFICATION DESK
     ========================================================================= */
  function mountVeriCargo() {
    const SAMPLES = [
      {
        name: 'Sample A · Port Klang → Singapore (Fictional)',
        fields: [
          { field: 'Shipper', si: 'Bintang Electronics Sdn Bhd', bl: 'BINTANG ELECTRONICS SDN. BHD.', status: 'equiv', note: 'Equivalent formatting (case & punctuation normalised).' },
          { field: 'Consignee', si: 'Merlion Logistics Pte Ltd', bl: 'Merlion Logistics Pte Ltd', status: 'match', note: 'Exact canonical field match.' },
          { field: 'Port of Loading', si: 'Port Klang, MY', bl: 'Port Klang, Malaysia', status: 'equiv', note: 'Equivalent ISO country code vs. full country name.' },
          { field: 'Port of Discharge', si: 'Singapore (SGSIN)', bl: 'Singapore (SGSIN)', status: 'match', note: 'Exact UN/LOCODE match.' },
          { field: 'Gross Weight', si: '14,250.00 KG', bl: '14,520.00 KG', status: 'mismatch', note: 'Discrepancy (+270 KG). Proposed correction: verify scale ticket & amend Draft B/L to 14,250.00 KG.' },
          { field: 'Container No.', si: 'MSKU 482910-4', bl: 'MSKU4829104', status: 'equiv', note: 'Equivalent container ID formatting.' },
          { field: 'HS Code', si: '8542.31 (Unclear scan)', bl: '8542.39', status: 'review', note: 'Low OCR confidence — requires human reviewer check against source invoice.' }
        ]
      },
      {
        name: 'Sample B · Penang → Rotterdam (Fictional)',
        fields: [
          { field: 'Shipper', si: 'Penang Precision Parts Bhd', bl: 'Penang Precision Parts Bhd', status: 'match', note: 'Exact match.' },
          { field: 'Consignee', si: 'EuroFreight B.V.', bl: 'EuroFreight B.V.', status: 'match', note: 'Exact match.' },
          { field: 'Port of Loading', si: 'Penang, MY', bl: 'Penang, MY', status: 'match', note: 'Exact match.' },
          { field: 'Port of Discharge', si: 'Rotterdam, NL', bl: 'Antwerp, BE', status: 'mismatch', note: 'Critical destination port mismatch — must not approve without carrier amendment.' },
          { field: 'Gross Weight', si: '8,900 KG', bl: '8,900.0 KG', status: 'equiv', note: 'Numerically equivalent.' },
          { field: 'Container No.', si: 'HLXU 901233-1', bl: 'HLXU 901233-1', status: 'match', note: 'Exact match.' },
          { field: 'Incoterms', si: 'FOB Penang', bl: 'CIF Rotterdam', status: 'mismatch', note: 'Commercial incoterm conflict — escalate to coordinator.' }
        ]
      }
    ];

    let sIdx = 0;
    let verified = false;
    let decision = null;

    const STATUS_BADGE = {
      match: '✓ MATCH',
      equiv: '≈ EQUIVALENT FORMAT',
      mismatch: '✕ MISMATCH',
      review: '⚠ REVIEW REQUIRED'
    };

    function render() {
      const sample = SAMPLES[sIdx];
      host.innerHTML = `
        <div class="demo-shell">
          <div class="demo-header">
            <span class="demo-badge">INTERACTIVE SIMULATION · FICTIONAL CARGO DOCUMENTS</span>
            <h3>VeriCargo Document Verification Desk</h3>
            <p>Compare Shipping Instruction (SI) vs. Draft Bill of Lading across 7 canonical fields. Human review is always required before approval.</p>
          </div>
          <div class="demo-pills">
            ${SAMPLES.map((s, i) => `<button type="button" class="demo-pill${i === sIdx ? ' is-active' : ''}" data-sample="${i}">${s.name}</button>`).join('')}
          </div>
          <div class="vc-table">
            <div class="vc-row is-head"><span>Field</span><span>Shipping Instruction</span><span>Draft Bill of Lading</span><span>Deterministic Check</span></div>
            ${sample.fields.map(f => `
              <div class="vc-row${verified ? ` is-${f.status}` : ''}">
                <strong>${f.field}</strong>
                <span>${f.si}</span>
                <span>${f.bl}</span>
                <span class="vc-status">${verified ? `<b>${STATUS_BADGE[f.status]}</b><small>${f.note}</small>` : '<em>Pending verification</em>'}</span>
              </div>
            `).join('')}
          </div>
          <div class="demo-controls">
            <button type="button" class="demo-btn is-primary" data-vc="verify" ${verified ? 'disabled' : ''}>Run Deterministic Verify</button>
            <button type="button" class="demo-btn" data-vc="flag" ${!verified ? 'disabled' : ''}>Human Action: Draft Revision Reply</button>
            <button type="button" class="demo-btn" data-vc="approve" ${!verified ? 'disabled' : ''}>Human Action: Confirm Verified</button>
            <button type="button" class="demo-btn" data-vc="reset">Reset</button>
          </div>
          ${decision ? `<div class="demo-readout" aria-live="polite"><strong>Human Reviewer Decision Recorded (Simulated):</strong><p>${decision}</p></div>` : ''}
        </div>
      `;
      host.querySelectorAll('[data-sample]').forEach(b => b.addEventListener('click', () => { sIdx = Number(b.dataset.sample); verified = false; decision = null; render(); }));
      host.querySelector('[data-vc="verify"]')?.addEventListener('click', () => { verified = true; render(); });
      host.querySelector('[data-vc="flag"]')?.addEventListener('click', () => { decision = 'Drafted Gmail reply citing exact field discrepancies for shipper/carrier amendment. Shipment held pending confirmation.'; render(); });
      host.querySelector('[data-vc="approve"]')?.addEventListener('click', () => { decision = 'Reviewer explicitly signed off after inspecting highlighted fields against original attachments.'; render(); });
      host.querySelector('[data-vc="reset"]')?.addEventListener('click', () => { verified = false; decision = null; render(); });
    }
    render();
  }

  /* =========================================================================
     3. AQUASHIFT WATER-AWARE SCHEDULING EXPLORER (8 MODELED SITES)
     ========================================================================= */
  function mountAquaShift() {
    const state = { stress: 45, supply: 65, hour: 14, load: 60 };

    function compute() {
      const heatFactor = (state.hour >= 11 && state.hour <= 17) ? 1.28 : 0.88;
      const demand = Math.round((state.load * 0.85 + state.stress * 0.4) * heatFactor);
      const avail = Math.round(state.supply * 1.15);
      const balance = avail - demand;
      let action = 'RUN AT PRIMARY SITE';
      let site = 'Site 02 (Low-Stress Reclaimed Basin)';
      if (balance < -35) { action = 'ESCALATE TO OPERATOR'; site = 'Reserve Protection Triggered (All 8 Sites Evaluated)'; }
      else if (balance < -15) { action = 'MOVE SITE'; site = 'Site 06 (Off-Peak Coastal Cooling)'; }
      else if (balance < 0) { action = 'DELAY TO OFF-PEAK'; site = 'Site 04 (Scheduled 22:00 Window)'; }
      else if (state.stress > 70) { action = 'LIMIT LOAD (75%)'; site = 'Site 03 (Capped Cooling Draw)'; }
      return { demand, avail, balance, action, site };
    }

    function render() {
      const r = compute();
      host.innerHTML = `
        <div class="demo-shell">
          <div class="demo-header">
            <span class="demo-badge">ILLUSTRATIVE SIMULATION · 8 MODELED SITES</span>
            <h3>AquaShift Water-Aware Workload Scheduler</h3>
            <p>Adjust environmental conditions to observe how the 8-site prototype selects among its 5 operational control actions. Values below are illustrative simulation outputs.</p>
          </div>
          <div class="aq-sliders">
            <label><span>Water-Stress Index: <b>${state.stress}%</b></span><input type="range" min="10" max="95" value="${state.stress}" data-aq="stress"></label>
            <label><span>Available Reclaimed Supply: <b>${state.supply}%</b></span><input type="range" min="15" max="100" value="${state.supply}" data-aq="supply"></label>
            <label><span>Time of Day: <b>${String(state.hour).padStart(2, '0')}:00</b></span><input type="range" min="0" max="23" value="${state.hour}" data-aq="hour"></label>
            <label><span>Compute Workload Demand: <b>${state.load}%</b></span><input type="range" min="15" max="100" value="${state.load}" data-aq="load"></label>
          </div>
          <div class="aq-outputs" aria-live="polite">
            <article><span>Illustrative Water Demand</span><strong>${r.demand} units</strong></article>
            <article><span>Available Supply</span><strong>${r.avail} units</strong></article>
            <article><span>Water Balance</span><strong>${r.balance >= 0 ? '+' : ''}${r.balance} units</strong></article>
            <article class="is-action"><span>Recommended Control Action</span><strong>${r.action}</strong><small>${r.site}</small></article>
          </div>
          <div class="demo-controls">
            <button type="button" class="demo-btn" data-aq-reset>Reset Conditions</button>
          </div>
        </div>
      `;
      host.querySelectorAll('[data-aq]').forEach(inp => {
        inp.addEventListener('input', () => { state[inp.dataset.aq] = Number(inp.value); render(); });
      });
      host.querySelector('[data-aq-reset]')?.addEventListener('click', () => {
        state.stress = 45; state.supply = 65; state.hour = 14; state.load = 60; render();
      });
    }
    render();
  }

  /* =========================================================================
     4. GIFTOS AWS ARCHITECTURE — SEND A REQUEST TRACE
     ========================================================================= */
  function mountGiftos() {
    const ROUTES = {
      static: {
        label: 'Static Product Image Request',
        hops: [
          { svc: 'Visitor Browser', note: 'Requests storefront catalogue hero & product thumbnails over HTTPS.' },
          { svc: 'Amazon CloudFront', note: 'Serves cached static assets directly from edge location, reducing origin latency & EC2 load.' },
          { svc: 'Amazon S3 (Origin)', note: 'Stores durable product media with lifecycle rules on cache miss.' }
        ]
      },
      dynamic: {
        label: 'Dynamic Checkout & API Request',
        hops: [
          { svc: 'Visitor Browser', note: 'Submits interactive storefront action.' },
          { svc: 'Amazon CloudFront', note: 'Forwards dynamic origin path with edge TLS termination.' },
          { svc: 'Application Load Balancer', note: 'Distributes live traffic evenly across healthy compute instances.' },
          { svc: 'EC2 Auto Scaling Group', note: 'Handles core storefront web application and scales horizontally under load.' },
          { svc: 'API Gateway + AWS Lambda', note: 'Offloads selected stateless tasks from EC2 for cost-efficient burst execution.' },
          { svc: 'Amazon S3', note: 'Persists static assets & event artifacts under scoped IAM policies.' }
        ]
      }
    };

    let mode = 'dynamic';
    let hopIdx = 0;

    function render() {
      const r = ROUTES[mode];
      const cur = r.hops[hopIdx];
      host.innerHTML = `
        <div class="demo-shell">
          <div class="demo-header">
            <span class="demo-badge">INTERACTIVE SIMULATION · NO REAL AWS CALLS</span>
            <h3>Giftos AWS Request Tracer</h3>
            <p>Send a simulated storefront request through the verified AWS topology to inspect each service's responsibility.</p>
          </div>
          <div class="demo-pills">
            <button type="button" class="demo-pill${mode === 'static' ? ' is-active' : ''}" data-gmode="static">Static Media Request</button>
            <button type="button" class="demo-pill${mode === 'dynamic' ? ' is-active' : ''}" data-gmode="dynamic">Dynamic Checkout Request</button>
          </div>
          <div class="demo-steps-row">
            ${r.hops.map((h, i) => `<button type="button" class="demo-stage-node${i === hopIdx ? ' is-current' : i < hopIdx ? ' is-done' : ''}" data-ghop="${i}"><em>0${i + 1}</em><span>${h.svc}</span></button>`).join('')}
          </div>
          <div class="demo-readout" aria-live="polite">
            <strong>Hop 0${hopIdx + 1} · ${cur.svc}</strong>
            <p>${cur.note}</p>
          </div>
          <div class="demo-controls">
            <button type="button" class="demo-btn is-primary" data-gact="next" ${hopIdx >= r.hops.length - 1 ? 'disabled' : ''}>Send Next Hop →</button>
            <button type="button" class="demo-btn" data-gact="reset">Reset</button>
          </div>
        </div>
      `;
      host.querySelectorAll('[data-gmode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.gmode; hopIdx = 0; render(); }));
      host.querySelectorAll('[data-ghop]').forEach(b => b.addEventListener('click', () => { hopIdx = Number(b.dataset.ghop); render(); }));
      host.querySelector('[data-gact="next"]')?.addEventListener('click', () => { if (hopIdx < r.hops.length - 1) { hopIdx++; render(); } });
      host.querySelector('[data-gact="reset"]')?.addEventListener('click', () => { hopIdx = 0; render(); });
    }
    render();
  }

  /* =========================================================================
     5. AMD HYBRID AI AGENT — LOCAL VS CLOUD ROUTER DEMO
     ========================================================================= */
  function mountAmdHybrid() {
    const TASKS = [
      { cat: '01 · Quick Classification', path: 'LOCAL EXECUTION', reason: 'Low complexity & deterministic rubric — handled locally with zero cloud API cost and full privacy.' },
      { cat: '02 · Short Summarisation', path: 'LOCAL EXECUTION', reason: 'Fits compact context window comfortably on local runtime with low latency.' },
      { cat: '03 · Private Draft Rewrite', path: 'LOCAL EXECUTION', reason: 'Sensitive local text stays on-device rather than leaving the local environment.' },
      { cat: '04 · Structured Extraction', path: 'LOCAL EXECUTION', reason: 'Deterministic schema extraction succeeds reliably on local inference.' },
      { cat: '05 · Multi-Step Reasoning', path: 'CLOUD ESCALATION', reason: 'Higher reasoning depth exceeds local model threshold — escalated to cloud model.' },
      { cat: '06 · Long-Context Synthesis', path: 'CLOUD ESCALATION', reason: 'Extended multi-document context benefits from larger cloud context window.' },
      { cat: '07 · Complex Code Generation', path: 'CLOUD ESCALATION', reason: 'Multi-file architecture synthesis escalated for stronger coding capability.' },
      { cat: '08 · Ambiguous Research Query', path: 'CLOUD ESCALATION', reason: 'Open-ended synthesis routed to cloud path with explicit escalation logging.' }
    ];

    let idx = 0;
    function render() {
      const t = TASKS[idx];
      const isLocal = t.path === 'LOCAL EXECUTION';
      host.innerHTML = `
        <div class="demo-shell">
          <div class="demo-header">
            <span class="demo-badge">INTERACTIVE SIMULATION · 8 ROUTED CATEGORIES</span>
            <h3>AMD Hybrid AI Agent Routing Explorer</h3>
            <p>Select any of the 8 task categories to inspect whether the deterministic router executes locally or escalates to the cloud.</p>
          </div>
          <div class="demo-pills">
            ${TASKS.map((item, i) => `<button type="button" class="demo-pill${i === idx ? ' is-active' : ''}" data-atask="${i}">${item.cat}</button>`).join('')}
          </div>
          <div class="demo-readout" aria-live="polite">
            <span class="demo-route-tag ${isLocal ? 'is-local' : 'is-cloud'}">${t.path}</span>
            <strong>${t.cat}</strong>
            <p>${t.reason}</p>
          </div>
          <div class="demo-controls">
            <button type="button" class="demo-btn" data-areset>Reset</button>
          </div>
        </div>
      `;
      host.querySelectorAll('[data-atask]').forEach(b => b.addEventListener('click', () => { idx = Number(b.dataset.atask); render(); }));
      host.querySelector('[data-areset]')?.addEventListener('click', () => { idx = 0; render(); });
    }
    render();
  }

  if (slug === 'university-workflow-intelligence') mountUniversityWorkflow();
  else if (slug === 'vericargo') mountVeriCargo();
  else if (slug === 'aquashift') mountAquaShift();
  else if (slug === 'giftos-ecommerce-platform') mountGiftos();
  else if (slug === 'amd-hybrid-ai-agent') mountAmdHybrid();
})();
