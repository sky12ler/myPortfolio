(() => {
  const slug = document.body.dataset.projectSlug;
  const projects = window.PROJECTS || [];
  const index = projects.findIndex(project => project.slug === slug);
  const project = projects[index];
  const mount = document.getElementById('project-detail');
  if (!project || !mount) return;

  document.title = `${project.title} · SKYLER`;
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const assets = window.ASSETS_INDEX?.projects?.[project.slug];
  const galleryItems = [];
  if (assets) {
    (assets.architecture || []).forEach(src => galleryItems.push({ src, kind: 'Architecture Diagram', label: src.split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') }));
    (assets.screenshots || []).forEach(src => galleryItems.push({ src, kind: 'Application Screenshot', label: src.split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') }));
  }

  /* =========================================================================
     P1 — INTERACTIVE SYSTEM ARCHITECTURE SPECIFICATIONS (VERIFIED DATA ONLY)
     ========================================================================= */
  const ARCHITECTURES = {
    'vericargo': {
      theme: 'arch-theme-logistics',
      envLabel: 'LOGISTICS VERIFICATION DESK',
      heading: 'Interactive Cargo-Document Verification Architecture',
      sub: 'Select any system component to trace verified data flows across Gmail, Gemini extraction, Cloud Run, Firestore, and human review.',
      contextNote: 'Verified Manifest V3 + Cloud Run + Firestore architecture. Earlier Next.js UI prototype uses fixture data for development tests.',
      nodes: [
        { id: 'gmail', code: '01', x: 95, y: 120, label: 'Gmail Side Panel', tech: ['Chrome MV3', 'JavaScript'], role: 'Runs alongside Gmail to classify incoming logistics threads and surface Shipping Instructions & Draft Bills of Lading.', decision: 'Side-panel UX keeps coordinators inside their existing email workflow instead of forcing tool switching.' },
        { id: 'gemini', code: '02', x: 280, y: 68, label: 'Gemini Extraction', tech: ['Gemini', 'Document AI'], role: 'Extracts seven canonical shipping fields from attached cargo documents into structured JSON with source evidence.', decision: 'Constrained schema extraction prevents free-form hallucinations during downstream comparison.' },
        { id: 'check', code: '03', x: 470, y: 120, label: 'Deterministic Check', tech: ['Node.js', 'Cloud Run'], role: 'Performs rule-based cross-document field comparison between Shipping Instruction and Draft Bill of Lading.', decision: 'Deterministic rules guarantee repeatable discrepancy detection rather than relying on probabilistic LLM judgement.' },
        { id: 'store', code: '04', x: 280, y: 185, label: 'Firestore State', tech: ['Firebase Firestore', 'Cloud Run'], role: 'Synchronises authorised inbox status, extracted evidence pointers, and review queue states.', decision: 'Document-oriented state allows per-shipment audit trails and resumable human review.' },
        { id: 'review', code: '05', x: 655, y: 120, label: 'Human Review', tech: ['Evidence UI', 'Reply Drafts'], role: 'Highlights discrepancies with source evidence and drafts replies for reviewer sign-off before sending.', decision: 'Human-in-the-loop gate ensures reviewers verify extracted fields against original documents.' }
      ],
      edges: [
        { from: 'gmail', to: 'gemini', label: 'Attachments' },
        { from: 'gemini', to: 'check', label: '7 Canonical Fields' },
        { from: 'check', to: 'store', label: 'Evidence & State' },
        { from: 'store', to: 'gmail', label: 'Live Sync' },
        { from: 'check', to: 'review', label: 'Discrepancies' }
      ]
    },
    'university-workflow-intelligence': {
      theme: 'arch-theme-agent',
      envLabel: 'AI AGENT ROUTING NETWORK',
      heading: 'Interactive Multi-Agent University Routing Architecture',
      sub: 'Inspect how student and administrative queries route through OCR preprocessing, LoRA specialists, RAG citations, and confidence-aware fallbacks.',
      contextNote: 'Validated Final Year Project (1,600 training examples). Implemented features are clearly distinguished from future extension proposals.',
      nodes: [
        { id: 'input', code: '01', x: 88, y: 122, label: 'Query & OCR Prep', tech: ['OCR', 'Next.js'], role: 'Normalises student/admin queries and extracts clean text from university handbooks and forms with token reduction.', decision: 'OCR token reduction lowers inference overhead and removes noisy layout artefacts before routing.' },
        { id: 'router', code: '02', x: 255, y: 122, label: 'Intent Router', tech: ['LangGraph', 'Python'], role: 'Classifies domain intent and dispatches requests to Faculty, Finance, or Examination specialist paths.', decision: 'Explicit routing isolates policy boundaries so financial rules never bleed into examination rules.' },
        { id: 'lora', code: '03', x: 435, y: 66, label: 'LoRA Specialists', tech: ['Qwen3-8B', 'LoRA'], role: 'Domain-adapted Qwen3-8B specialist adapters trained on 1,600 curated university workflow examples.', decision: 'Parameter-efficient LoRA adapters deliver domain fluency without retraining full base weights.' },
        { id: 'rag', code: '04', x: 435, y: 184, label: 'RAG Grounding', tech: ['RAG', 'LangChain'], role: 'Retrieves relevant policy clauses and attaches verifiable source citations to generated guidance.', decision: 'Citation grounding reduces hallucination risk on strict academic deadlines and regulations.' },
        { id: 'fallback', code: '05', x: 645, y: 122, label: 'Confidence Gate', tech: ['Governance', 'Fallback'], role: 'Evaluates answer confidence and triggers safe human-escalation or clarification when evidence is insufficient.', decision: 'Governed fallback prioritises procedural accuracy over always producing a speculative answer.' }
      ],
      edges: [
        { from: 'input', to: 'router', label: 'Clean Prompt' },
        { from: 'router', to: 'lora', label: 'Domain Route' },
        { from: 'router', to: 'rag', label: 'Policy Lookup' },
        { from: 'lora', to: 'fallback', label: 'Specialist Draft' },
        { from: 'rag', to: 'fallback', label: 'Source Citations' }
      ]
    },
    'aquashift': {
      theme: 'arch-theme-water',
      envLabel: 'WATER-MONITORING CONSOLE',
      heading: 'Interactive Water-Aware Data-Centre Scheduling Architecture',
      sub: 'Explore how site telemetry, ML water forecasting, risk gates, and 24 deterministic scenarios govern sustainable workload placement.',
      contextNote: 'Interactive browser simulation prototype (8 modeled sites, 24 deterministic test scenarios) + proposed MILP optimisation formulation.',
      nodes: [
        { id: 'telemetry', code: '01', x: 92, y: 122, label: 'Site Telemetry', tech: ['8 Modeled Sites', 'Simulation'], role: 'Models weather, municipal tank levels, reclaimed-water supply, leak alerts, and compute workload across 8 sites.', decision: 'Explicit environmental parameters allow operators to stress-test water scarcity conditions safely.' },
        { id: 'forecast', code: '02', x: 270, y: 70, label: 'ML Forecast', tech: ['Python', 'ML Workflow'], role: 'Predicts near-term cooling water demand and reserve trajectory under incoming compute workloads.', decision: 'Separating forecasting from scheduling lets deterministic rules audit every placement decision.' },
        { id: 'risk', code: '03', x: 270, y: 182, label: 'Water-Balance Gate', tech: ['Risk Analysis', 'Reserves'], role: 'Evaluates protected water reserves, cooling capacity, and local drought risk thresholds.', decision: 'Protected reserve constraints prevent compute jobs from depleting critical municipal water.' },
        { id: 'scheduler', code: '04', x: 465, y: 122, label: 'Test Lab Scheduler', tech: ['24 Scenarios', 'MILP Proposal'], role: 'Runs 24 deterministic scenarios to evaluate site eligibility, deadlines, and water-aware load shifting.', decision: 'Deterministic scenario suite guarantees reproducible verification across all five control actions.' },
        { id: 'actions', code: '05', x: 652, y: 122, label: '5 Control Actions', tech: ['Run / Delay', 'Move / Limit / Escalate'], role: 'Outputs one of five operational actions: Run, Delay, Move Site, Limit Load, or Escalate to operator.', decision: 'Graduated actions balance SLA deadlines against sustainability constraints.' }
      ],
      edges: [
        { from: 'telemetry', to: 'forecast', label: 'Weather & Load' },
        { from: 'telemetry', to: 'risk', label: 'Tank & Supply' },
        { from: 'forecast', to: 'scheduler', label: 'Demand Curve' },
        { from: 'risk', to: 'scheduler', label: 'Reserve Limits' },
        { from: 'scheduler', to: 'actions', label: 'Verified Action' }
      ]
    },
    'logiwise': {
      theme: 'arch-theme-logistics',
      envLabel: 'LOGISTICS DECISION WORKFLOW',
      heading: 'Interactive Shipment & Incident Triage Architecture',
      sub: 'Inspect the two coordinated AWS Bedrock workflows supporting SME courier selection and delivery exception triage.',
      contextNote: 'Built for the AWS Cendekiawan National Bedrock Hackathon (Team Leader, AI Developer & Solution Designer).',
      nodes: [
        { id: 'intake', code: '01', x: 95, y: 122, label: 'Quotes & Incidents', tech: ['Document AI', 'Intake'], role: 'Ingests unstandardised SME courier quotation documents and incoming delivery exception reports.', decision: 'Unified intake normalises messy operational inputs into structured decision records.' },
        { id: 'extract', code: '02', x: 280, y: 70, label: 'SME Quote Agent', tech: ['AWS Bedrock', 'Extraction'], role: 'Extracts pricing, transit time, and constraints to compare courier options for SME shippers.', decision: 'Side-by-side structured comparison removes manual spreadsheet transcription.' },
        { id: 'triage', code: '03', x: 280, y: 182, label: 'Incident Classifier', tech: ['Agentic AI', 'Priority Queue'], role: 'Classifies delivery exceptions by severity and groups batch tickets into actionable priority queues.', decision: 'Batch prioritisation helps coordinators resolve high-impact delays first.' },
        { id: 'review', code: '04', x: 520, y: 122, label: 'Operational Review', tech: ['Human Review', 'Decision Support'], role: 'Presents ranked recommendations and draft customer updates for human approval before dispatch.', decision: 'Human sign-off maintains accountability for commercial quotes and customer messaging.' }
      ],
      edges: [
        { from: 'intake', to: 'extract', label: 'Quotations' },
        { from: 'intake', to: 'triage', label: 'Exception Logs' },
        { from: 'extract', to: 'review', label: 'Courier Ranking' },
        { from: 'triage', to: 'review', label: 'Priority Queue' }
      ]
    },
    'giftos-ecommerce-platform': {
      theme: 'arch-theme-cloud',
      envLabel: 'CLOUD INFRASTRUCTURE CONTROL ROOM',
      heading: 'Interactive AWS E-Commerce Architecture Explorer',
      sub: 'Trace edge caching, load-balanced compute, serverless offloading, and object lifecycle management across AWS.',
      contextNote: 'Verified multi-tier AWS cloud architecture designed for resilience and cost optimisation.',
      nodes: [
        { id: 'cf', code: '01', x: 95, y: 122, label: 'CloudFront Edge', tech: ['AWS CloudFront', 'CDN'], role: 'Delivers cached storefront media and static assets globally with low latency.', decision: 'Edge caching reduces origin load and improves page speed for media-heavy product catalogues.' },
        { id: 'alb', code: '02', x: 280, y: 74, label: 'ALB + EC2 ASG', tech: ['EC2', 'Auto Scaling'], role: 'Application Load Balancer distributes storefront traffic across an EC2 Auto Scaling group.', decision: 'Horizontal auto-scaling absorbs traffic spikes without over-provisioning baseline servers.' },
        { id: 'lambda', code: '03', x: 280, y: 182, label: 'API GW + Lambda', tech: ['AWS Lambda', 'Serverless'], role: 'Offloads selected stateless API requests from EC2 into pay-per-invocation serverless functions.', decision: 'Hybrid serverless offloading trims idle EC2 capacity costs.' },
        { id: 's3', code: '04', x: 540, y: 122, label: 'S3 + Lifecycle', tech: ['Amazon S3', 'Security'], role: 'Stores product imagery and assets with automated lifecycle transitions and scoped IAM access.', decision: 'Lifecycle policies keep long-term storage costs predictable.' }
      ],
      edges: [
        { from: 'cf', to: 'alb', label: 'Dynamic Traffic' },
        { from: 'cf', to: 's3', label: 'Static Assets' },
        { from: 'alb', to: 'lambda', label: 'Offloaded APIs' },
        { from: 'lambda', to: 's3', label: 'Asset Events' }
      ]
    },
    'regional-llm-league': {
      theme: 'arch-theme-cloud',
      envLabel: 'CLOUD MODEL LIFECYCLE ROOM',
      heading: 'Interactive SageMaker LLM Fine-Tuning Pipeline',
      sub: 'Inspect dataset curation, Amazon SageMaker training runs, and disciplined LLaMA 3.2 evaluation stages.',
      contextNote: 'AWS Regional LLM League workflow. Evaluation evidence pending publication — no fabricated benchmark numbers.',
      nodes: [
        { id: 'data', code: '01', x: 105, y: 122, label: 'Dataset Prep', tech: ['Python', 'Data Prep'], role: 'Structures and validates instruction pairs for reproducible open-weight model adaptation.', decision: 'Clean formatting prevents silent tokenisation drift during cloud training runs.' },
        { id: 'train', code: '02', x: 320, y: 122, label: 'SageMaker Training', tech: ['Amazon SageMaker', 'LLaMA 3.2'], role: 'Executes managed fine-tuning jobs on AWS GPU compute with tracked hyperparameters.', decision: 'Managed training jobs ensure reproducible experiment checkpoints.' },
        { id: 'eval', code: '03', x: 545, y: 122, label: 'Model Evaluation', tech: ['LoRA', 'Evaluation'], role: 'Compares adapted LLaMA 3.2 outputs against baseline responses across structured qualitative checks.', decision: 'Multi-criteria evaluation catches regressions missed by single aggregate scores.' }
      ],
      edges: [
        { from: 'data', to: 'train', label: 'Curated Splits' },
        { from: 'train', to: 'eval', label: 'Checkpoints' }
      ]
    },
    'edubridge-career-os': {
      theme: 'arch-theme-edu',
      envLabel: 'ACADEMIC KNOWLEDGE NETWORK',
      heading: 'Interactive Three-Sided Career OS Relationship Model',
      sub: 'Explore how EduBridge connects Students, Employers, and University stakeholders through a shared workflow.',
      contextNote: 'Private project — displays verified conceptual stakeholder workflow without confidential data.',
      nodes: [
        { id: 'students', code: '01', x: 110, y: 74, label: 'Students', tech: ['Skill Profiles', 'Readiness'], role: 'Build verified competency portfolios and receive structured career-readiness guidance.', decision: 'Competency mapping bridges classroom projects with real job descriptions.' },
        { id: 'core', code: '02', x: 350, y: 122, label: 'Agentic Career Core', tech: ['Agentic AI', 'Workflow'], role: 'Aligns student skills, employer role requirements, and university curriculum feedback loops.', decision: 'Central orchestration prevents fragmented communication between the three stakeholder groups.' },
        { id: 'employers', code: '03', x: 590, y: 74, label: 'Employers', tech: ['Role Signals', 'Talent Match'], role: 'Define practical role competencies and review aligned early-career candidates.', decision: 'Structured competency signals reduce screening friction.' },
        { id: 'uni', code: '04', x: 350, y: 205, label: 'Universities', tech: ['Curriculum Insights', 'Career Services'], role: 'Track graduate readiness trends and coordinate industry engagement programmes.', decision: 'Closing the feedback loop keeps academic training aligned with industry shifts.' }
      ],
      edges: [
        { from: 'students', to: 'core', label: 'Portfolios' },
        { from: 'employers', to: 'core', label: 'Role Needs' },
        { from: 'core', to: 'uni', label: 'Readiness Signals' },
        { from: 'uni', to: 'students', label: 'Guidance' }
      ]
    },
    'nypd-crime-pattern-analysis': {
      theme: 'arch-theme-analytics',
      envLabel: 'DATA ANALYTICS CONSOLE',
      heading: 'Interactive Multi-Million-Record Crime Analytics Pipeline',
      sub: 'Trace how public NYPD records move from ingestion and cleaning to temporal patterns and spatial hotspot analysis.',
      contextNote: 'Public NYPD dataset exploratory analysis built with Python and Pandas.',
      nodes: [
        { id: 'ingest', code: '01', x: 100, y: 122, label: 'Dataset Ingestion', tech: ['Python', 'Public Data'], role: 'Loads multi-million-record public crime tables with memory-conscious type casting.', decision: 'Explicit schema dtypes keep large-scale notebook analysis responsive.' },
        { id: 'clean', code: '02', x: 290, y: 122, label: 'Pandas Cleaning', tech: ['Pandas', 'Feature Prep'], role: 'Normalises timestamps, borough codes, offense categories, and missing coordinates.', decision: 'Standardised temporal bins prevent distorted hour-of-day or seasonal comparisons.' },
        { id: 'temporal', code: '03', x: 485, y: 72, label: 'Temporal Patterns', tech: ['Time Series', 'Analytics'], role: 'Surfaces recurring hourly, weekly, and seasonal incident distributions across offense types.', decision: 'Separating temporal trends from geographic density clarifies operational drivers.' },
        { id: 'hotspot', code: '04', x: 485, y: 182, label: 'Spatial Hotspots', tech: ['Borough Analysis', 'Visualisation'], role: 'Maps concentration clusters across NYC boroughs for clear comparative reporting.', decision: 'Visual aggregations make multi-million-row patterns immediately interpretable.' }
      ],
      edges: [
        { from: 'ingest', to: 'clean', label: 'Raw Records' },
        { from: 'clean', to: 'temporal', label: 'Time Features' },
        { from: 'clean', to: 'hotspot', label: 'Geo Features' }
      ]
    }
  };

  const defaultArch = {
    theme: 'arch-theme-engineering',
    envLabel: 'SYSTEM ARCHITECTURE BLUEPRINT',
    heading: `Interactive ${project.title} System Explorer`,
    sub: 'Select any stage to inspect verified problem framing, system architecture, and engineering delivery.',
    contextNote: `Verified portfolio entry (${project.outcome}).`,
    nodes: [
      { id: 'problem', code: '01', x: 115, y: 122, label: 'Problem & Inputs', tech: project.tags.slice(0, 2), role: project.problem, decision: 'Clarified real operational constraints before selecting model or software components.' },
      { id: 'engine', code: '02', x: 350, y: 122, label: 'Core Workflow', tech: project.tags, role: project.solution, decision: project.architecture || 'Engineered a modular, maintainable pipeline aligned with the verified project scope.' },
      { id: 'outcome', code: '03', x: 585, y: 122, label: 'Delivery & Validation', tech: [project.role], role: project.contributions, decision: project.evaluation || project.implementation || `Validated outcome: ${project.outcome}.` }
    ],
    edges: [
      { from: 'problem', to: 'engine', label: 'Structured Spec' },
      { from: 'engine', to: 'outcome', label: 'Verified Output' }
    ]
  };

  const arch = ARCHITECTURES[project.slug] || defaultArch;

  const flagOn = (k) => (typeof window.SKY?.flags?.isEnabled === 'function' ? window.SKY.flags.isEnabled(k) : true);

  /* =========================================================================
     PHASE 3 — VERIFIED METRICS, EVIDENCE LABELS & 5-CHAPTER STORY DATA
     ========================================================================= */
  const VERIFIED_METRICS = {
    'university-workflow-intelligence': [
      { value: '100%', label: 'Specialist Routing Accuracy', ctx: 'Development benchmark' },
      { value: '76.98% → 88.29%', label: 'Required-Claim Coverage', ctx: 'Identical evidence conditions' },
      { value: '0.163 → 0.019', label: 'Unsupported Claims / Answer', ctx: 'Controlled governance comparison' },
      { value: '71.71%', label: 'Input-Token Reduction', ctx: 'OCR preprocessing experiment' },
      { value: '1,600', label: 'Training Examples', ctx: 'Validated FYP final report' }
    ],
    'vericargo': [
      { value: '~3 min', label: 'Per Comparison Case', ctx: 'Prototype evaluation' },
      { value: '70–80%', label: 'Manual Review Time Saved', ctx: 'Source documentation estimate' },
      { value: '95%', label: 'Match Detection Accuracy', ctx: 'Prototype test cases' },
      { value: '90–95%', label: 'Mismatch Detection Accuracy', ctx: 'Prototype test cases' },
      { value: '7 Fields', label: 'Canonical Shipping Schema', ctx: 'SI vs. Draft B/L check' }
    ],
    'aquashift': [
      { value: '8 Sites', label: 'Modeled Data-Centre Sites', ctx: 'Browser simulation prototype' },
      { value: '24', label: 'Deterministic Test Scenarios', ctx: 'Scheduler Test Lab' },
      { value: '5 Actions', label: 'Control Outcomes', ctx: 'Run / Delay / Move / Limit / Escalate' }
    ],
    'amd-hybrid-ai-agent': [
      { value: '8', label: 'Routed Task Categories', ctx: 'Deterministic local vs. cloud policy' },
      { value: 'Hybrid', label: 'Inference Strategy', ctx: 'Local-first with cloud escalation' }
    ],
    'it-salary-prediction': [
      { value: '8 Models', label: 'Classical ML Comparison', ctx: 'Structured career dataset' }
    ]
  };

  function getEvidenceLabels(p) {
    const labels = [];
    if ((p.repositories || []).length > 0) labels.push({ kind: 'repo', text: 'Repository', title: 'Public approved source repository available' });
    if (/private/i.test(p.outcome || '')) labels.push({ kind: 'private', text: 'Private', title: 'Supporting implementation exists but cannot be publicly disclosed' });
    if (/concept|proposal/i.test(p.outcome || '') || /concept/i.test(p.description || '')) labels.push({ kind: 'concept', text: 'Concept', title: 'Proposed architecture or exploratory concept' });
    if (/pending/i.test(p.outcome || '')) labels.push({ kind: 'pending', text: 'Evidence Pending', title: 'Additional evaluation evidence pending publication' });
    if (!labels.length) labels.push({ kind: 'verified', text: 'Documented', title: 'Verified portfolio & report documentation' });
    return labels;
  }

  const DEMO_SLUGS = new Set([
    'university-workflow-intelligence',
    'vericargo',
    'aquashift',
    'giftos-ecommerce-platform',
    'amd-hybrid-ai-agent'
  ]);

  const repositoryButtons = (project.repositories || []).length
    ? project.repositories.map(repo => `<a class="button primary" href="${repo.url}" target="_blank" rel="noopener">${repo.label} ↗</a>`).join('')
    : `<span class="detail-pill">${project.outcome}</span>`;

  const shareBtnHtml = flagOn('projectSharing')
    ? `<button type="button" class="button ghost p3-share-btn" data-p3-share aria-label="Share ${project.title} case study">🔗 Share Case Study</button>`
    : '';

  const evidenceHtml = flagOn('evidenceLabels')
    ? `<div class="p3-evidence-row" aria-label="Project evidence status">${getEvidenceLabels(project).map(e => `<span class="p3-ev-badge is-${e.kind}" title="${e.title}">${e.text}</span>`).join('')}</div>`
    : '';

  const metricsList = VERIFIED_METRICS[project.slug] || [];
  const metricsHtml = (flagOn('caseStudyMetrics') && metricsList.length)
    ? `<section class="p3-metrics-strip" aria-label="Verified project metrics">
         <div class="p3-metrics-head">
           <span class="detail-meta">VERIFIED METRICS &amp; EVALUATION CONTEXT</span>
           <small>Measured under documented benchmark/prototype scope — not universal production claims.</small>
         </div>
         <div class="p3-metrics-grid">
           ${metricsList.map(m => `<article class="p3-metric-card"><strong>${m.value}</strong><span>${m.label}</span><em>${m.ctx}</em></article>`).join('')}
         </div>
       </section>`
    : '';

  const techChipsHtml = flagOn('connectedTechChips')
    ? `<section class="p3-tech-used" aria-label="Technologies used in this project">
         <span class="detail-meta">TECH USED · CLICK TO EXPLORE IN STACK</span>
         <div class="p3-tech-chips">
           ${(project.tags || []).map(tag => {
             const tid = tag.toLowerCase().replace(/[^a-z0-9]+/g, '-');
             return `<a class="p3-tech-chip" href="../../home.html?tech=${encodeURIComponent(tid)}#stack">${tag} ↗</a>`;
           }).join('')}
         </div>
       </section>`
    : '';

  const chapters = [
    { id: 'problem', label: '1. Problem', body: project.problem },
    { id: 'constraints', label: '2. Constraints', body: project.limitations || 'Designed around real operational boundaries, data privacy, reproducibility, and human-in-the-loop accountability.' },
    { id: 'decisions', label: '3. Key Decisions', body: `${project.solution}${project.architecture ? ' ' + project.architecture : ''}` },
    { id: 'result', label: '4. Result', body: `${project.contributions} Verified outcome: ${project.outcome}.${project.evaluation ? ' ' + project.evaluation : ''}` },
    { id: 'next', label: "5. What I'd Do Next", body: project.implementation ? `Expand beyond current scope (${project.implementation}) with automated regression suites, expanded real-world edge-case testing, and continuous monitoring.` : 'Expand automated evaluation coverage, harden edge-case fallbacks, and run longitudinal user testing before production rollout.' }
  ];
  if (project.architecture) chapters.push({ id: 'arch', label: 'Architecture', body: project.architecture });
  if (project.implementation) chapters.push({ id: 'impl', label: 'Implementation', body: project.implementation });
  if (project.evaluation) chapters.push({ id: 'eval', label: 'Evaluation', body: project.evaluation });

  const readingProgressHtml = flagOn('readingProgress')
    ? `<div class="p3-progress-bar" aria-hidden="true"><span class="p3-progress-fill" data-p3-fill></span></div>
       <nav class="p3-chapter-bar" aria-label="Jump to case study section">
         <a href="#p3-arch">Architecture</a>
         ${DEMO_SLUGS.has(project.slug) ? '<a href="#p3-demo">Interactive Demo</a>' : ''}
         <a href="#p3-notebook">5-Chapter Story</a>
         ${galleryItems.length ? '<a href="#p3-gallery">Diagrams</a>' : ''}
       </nav>`
    : '';

  const demoMountHtml = (flagOn('interactiveDemos') && DEMO_SLUGS.has(project.slug))
    ? `<section class="p3-demo-host" id="p3-demo" data-demo-slug="${project.slug}" aria-label="Interactive simulation demo"></section>`
    : '';

  const peelInsights = [
    { k: 'Engineering Decision', v: project.architecture || project.solution },
    { k: 'Validation Context', v: project.evaluation || project.implementation || project.outcome },
    { k: 'Scope & Limitations', v: project.limitations || 'Verified against documented repository & project report scope without fabricating live production claims.' }
  ];

  const galleryHTML = galleryItems.length ? `
    <section class="detail-gallery-spread" aria-label="Project diagrams and screenshots">
      <div class="dgs-head">
        <p class="detail-meta">VISUAL ARCHIVE &amp; TECHNICAL DIAGRAMS</p>
        <h2>Swipe or tap any diagram to inspect with Magnifier</h2>
      </div>
      <div class="detail-gallery-strip" role="list">
        ${galleryItems.map(item => `
          <button type="button" class="dgs-frame" role="listitem" data-zoom-src="../../${item.src}" data-zoom-alt="${item.label}" aria-label="Inspect ${item.label}">
            <img src="../../${item.src}" alt="${item.label}" loading="lazy" decoding="async">
            <span class="dgs-caption"><em>${item.kind}</em><strong>${item.label}</strong></span>
          </button>
        `).join('')}
      </div>
    </section>
  ` : '';

  const nodeMap = new Map(arch.nodes.map(n => [n.id, n]));
  const edgesSvg = arch.edges.map((e, i) => {
    const a = nodeMap.get(e.from);
    const b = nodeMap.get(e.to);
    if (!a || !b) return '';
    const mx = Math.round((a.x + b.x) / 2);
    const my = Math.round((a.y + b.y) / 2 - (a.y === b.y ? 14 : 0));
    const d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
    return `
      <g class="arch-edge-group" data-edge-idx="${i}" data-from="${e.from}" data-to="${e.to}">
        <path class="arch-edge-base" d="${d}" />
        <path class="arch-edge-flow" d="${d}" />
        <text class="arch-edge-label" x="${mx}" y="${my - 4}" text-anchor="middle">${e.label}</text>
      </g>
    `;
  }).join('');

  const nodesSvg = arch.nodes.map((n, i) => `
    <g class="arch-svg-node${i === 0 ? ' is-active' : ''}" data-arch-idx="${i}" data-node-id="${n.id}" tabindex="0" role="button" aria-label="Stage ${n.code}: ${n.label}">
      <rect class="arch-node-box" x="${n.x - 68}" y="${n.y - 26}" width="136" height="52" rx="14" />
      <text class="arch-node-code" x="${n.x}" y="${n.y - 7}" text-anchor="middle">${n.code}</text>
      <text class="arch-node-title" x="${n.x}" y="${n.y + 12}" text-anchor="middle">${n.label}</text>
    </g>
  `).join('');

  mount.innerHTML = `
    ${readingProgressHtml}
    <a class="back-link" href="../../home.html#work" data-cloud-portal-back>← Back to all projects</a>
    <section class="detail-hero">
      <div>
        <p class="detail-meta">${project.meta}</p>
        ${evidenceHtml}
        <h1>${project.title}</h1>
        <p class="detail-lead">${project.overview}</p>
        <div class="detail-actions">${repositoryButtons}${shareBtnHtml}</div>
      </div>
      <button class="detail-cover" type="button" data-zoom-src="../../${project.cover}" data-zoom-alt="${project.alt}" aria-label="Expand ${project.title} cover image">
        <img src="../../${project.cover}" alt="${project.alt}" style="view-transition-name:project-${project.slug}">
        <span>Tap to inspect ↗</span>
      </button>
    </section>

    ${metricsHtml}

    <section class="detail-grid" aria-label="Project summary">
      <article><span>ROLE</span><strong>${project.role}</strong></article>
      <article><span>VERIFIED OUTCOME</span><strong>${project.outcome}</strong></article>
      <article><span>TECHNICAL FOCUS</span><div class="detail-tags">${project.tags.map(tag => `<em>${tag}</em>`).join('')}</div></article>
    </section>

    ${techChipsHtml}

    <section class="detail-workflow-explorer arch-explorer ${arch.theme}" id="p3-arch" aria-label="${arch.heading}">
      <div class="dwe-head">
        <p class="detail-meta">${arch.envLabel}</p>
        <h2>${arch.heading}</h2>
        <p class="dwe-sub">${arch.sub}</p>
      </div>

      <div class="arch-canvas-wrap" aria-label="Interactive system architecture diagram">
        <svg class="arch-svg" viewBox="0 0 740 245" role="img" aria-label="${arch.heading}">
          <defs>
            <marker id="archArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
            </marker>
          </defs>
          ${edgesSvg}
          ${nodesSvg}
        </svg>
      </div>

      <div class="dwe-nodes" role="tablist" aria-label="Architecture components">
        ${arch.nodes.map((n, i) => `
          <button type="button" class="dwe-node-btn${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-wf-idx="${i}">
            <span class="dwe-code">${n.code}</span>
            <strong>${n.label}</strong>
          </button>
        `).join('')}
      </div>

      <div class="dwe-stage arch-inspector" aria-live="polite">
        <div class="arch-inspector-top">
          <span class="dwe-stage-tag" data-wf-tag>STAGE 01 · ${arch.nodes[0].label}</span>
          <div class="arch-step-nav">
            <button type="button" class="arch-step-btn" data-arch-dir="-1" aria-label="Previous architecture component">‹ Prev</button>
            <span class="arch-step-count" data-arch-count>1 / ${arch.nodes.length}</span>
            <button type="button" class="arch-step-btn" data-arch-dir="1" aria-label="Next architecture component">Next ›</button>
          </div>
        </div>
        <p class="dwe-stage-text" data-wf-text>${arch.nodes[0].role}</p>
        <p class="arch-decision" data-wf-decision><strong>Technical Decision:</strong> ${arch.nodes[0].decision}</p>
        <div class="arch-tech-pills" data-wf-tech>${arch.nodes[0].tech.map(t => `<span>${t}</span>`).join('')}</div>
        <p class="arch-context-note">${arch.contextNote}</p>
      </div>
    </section>

    ${demoMountHtml}

    <section class="detail-narrative detail-notebook" id="p3-notebook">
      <div class="dn-header">
        <p class="detail-meta">CASE STUDY FIELD NOTEBOOK</p>
        <h2>From problem to working workflow.</h2>
        <div class="dn-tabs" role="tablist" aria-label="Case study sections">
          <button type="button" class="dn-tab is-active" data-dn-tab="all" role="tab" aria-selected="true">Read All</button>
          ${chapters.map(ch => `<button type="button" class="dn-tab" data-dn-tab="${ch.id}" role="tab" aria-selected="false">${ch.label}</button>`).join('')}
        </div>
      </div>
      <div class="detail-case-blocks">
        ${chapters.map(ch => `<div class="dn-block" data-dn-block="${ch.id}"><h3>${ch.label}</h3><p>${ch.body}</p></div>`).join('')}
      </div>
    </section>

    <!-- P5E — Selective Interactive Paper Peel (Engineering Decisions & Scope Notes) -->
    <section class="paper-peel-card" data-paper-peel aria-label="Engineering notes paper peel">
      <div class="pp-underlay">
        <p class="detail-meta">PEEL REVEALED · VERIFIED ENGINEERING NOTES</p>
        <div class="pp-notes-grid">
          ${peelInsights.map(item => `<div><strong>${item.k}</strong><p>${item.v}</p></div>`).join('')}
        </div>
      </div>
      <button type="button" class="pp-cover" aria-expanded="false">
        <span class="pp-corner" aria-hidden="true"></span>
        <span class="pp-kicker">INTERACTIVE PAPER PEEL</span>
        <strong>Peel corner to reveal engineering decisions &amp; scope notes</strong>
        <span class="pp-hint">Click or tap to peel ↘</span>
      </button>
      <button type="button" class="pp-toggle-btn" aria-expanded="false">Peel Engineering Note</button>
    </section>

    ${galleryHTML}

    <nav class="project-pagination p3-prev-next" aria-label="Adjacent projects">
      <a class="p3-pn-card" href="../${previous.slug}/" data-cloud-portal-link>
        <img src="../../${previous.cover}" alt="" loading="lazy">
        <span><small>← Previous · ${previous.meta}</small><strong>${previous.title}</strong></span>
      </a>
      <a class="p3-pn-card is-next" href="../${next.slug}/" data-cloud-portal-link>
        <span><small>Next · ${next.meta} →</small><strong>${next.title}</strong></span>
        <img src="../../${next.cover}" alt="" loading="lazy">
      </a>
    </nav>

    <dialog class="image-dialog">
      <div class="id-toolbar">
        <button type="button" class="id-mag-btn" aria-pressed="false" title="Toggle Magnifying Lens">🔍 Magnifier: Off</button>
        <a class="id-raw-link" href="../../${project.cover}" target="_blank" rel="noopener">Open Full Resolution ↗</a>
        <button type="button" class="id-close-btn" aria-label="Close expanded image">Close ×</button>
      </div>
      <div class="id-stage">
        <img src="../../${project.cover}" alt="${project.alt}">
        <div class="id-mag-lens" aria-hidden="true"></div>
      </div>
    </dialog>`;

  /* ---- Wire P1 Interactive Architecture Explorer ---- */
  let activeArchIdx = 0;
  const wfBtns = [...mount.querySelectorAll('[data-wf-idx]')];
  const svgNodes = [...mount.querySelectorAll('.arch-svg-node')];
  const svgEdges = [...mount.querySelectorAll('.arch-edge-group')];
  const wfTag = mount.querySelector('[data-wf-tag]');
  const wfText = mount.querySelector('[data-wf-text]');
  const wfDecision = mount.querySelector('[data-wf-decision]');
  const wfTech = mount.querySelector('[data-wf-tech]');
  const wfCount = mount.querySelector('[data-arch-count]');

  function selectArchNode(i) {
    activeArchIdx = ((i % arch.nodes.length) + arch.nodes.length) % arch.nodes.length;
    const node = arch.nodes[activeArchIdx];
    wfBtns.forEach((b, idx) => {
      const on = idx === activeArchIdx;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    svgNodes.forEach((g, idx) => g.classList.toggle('is-active', idx === activeArchIdx));
    svgEdges.forEach(edge => {
      const linked = edge.dataset.from === node.id || edge.dataset.to === node.id;
      edge.classList.toggle('is-lit', linked);
    });
    if (wfTag) wfTag.textContent = `STAGE ${node.code} · ${node.label}`;
    if (wfText) wfText.textContent = node.role;
    if (wfDecision) wfDecision.innerHTML = `<strong>Technical Decision:</strong> ${node.decision}`;
    if (wfTech) wfTech.innerHTML = node.tech.map(t => `<span>${t}</span>`).join('');
    if (wfCount) wfCount.textContent = `${activeArchIdx + 1} / ${arch.nodes.length}`;
  }

  wfBtns.forEach(btn => btn.addEventListener('click', () => selectArchNode(Number(btn.dataset.wfIdx))));
  svgNodes.forEach(g => {
    g.addEventListener('click', () => selectArchNode(Number(g.dataset.archIdx)));
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectArchNode(Number(g.dataset.archIdx)); }
    });
  });
  mount.querySelectorAll('[data-arch-dir]').forEach(btn => {
    btn.addEventListener('click', () => selectArchNode(activeArchIdx + Number(btn.dataset.archDir)));
  });
  selectArchNode(0);

  /* ---- Wire Case-Study Notebook Tabs ---- */
  const dnTabs = [...mount.querySelectorAll('[data-dn-tab]')];
  const dnBlocks = [...mount.querySelectorAll('[data-dn-block]')];
  dnTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.dnTab;
      dnTabs.forEach(t => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      dnBlocks.forEach(bl => { bl.hidden = target !== 'all' && bl.dataset.dnBlock !== target; });
    });
  });

  /* ---- Wire P5E Interactive Paper Peel ---- */
  const peelCard = mount.querySelector('[data-paper-peel]');
  if (peelCard) {
    const cover = peelCard.querySelector('.pp-cover');
    const toggleBtn = peelCard.querySelector('.pp-toggle-btn');
    const togglePeel = () => {
      const peeled = peelCard.classList.toggle('is-peeled');
      cover?.setAttribute('aria-expanded', String(peeled));
      toggleBtn?.setAttribute('aria-expanded', String(peeled));
      if (toggleBtn) toggleBtn.textContent = peeled ? 'Fold Sticker Back' : 'Peel Engineering Note';
    };
    cover?.addEventListener('click', togglePeel);
    toggleBtn?.addEventListener('click', togglePeel);
  }

  /* ---- Wire P5A Zoom & Magnifying Lens Dialog ---- */
  const dialog = mount.querySelector('.image-dialog');
  const dialogImg = dialog?.querySelector('.id-stage img');
  const rawLink = dialog?.querySelector('.id-raw-link');
  const magBtn = dialog?.querySelector('.id-mag-btn');
  const magLens = dialog?.querySelector('.id-mag-lens');
  const stage = dialog?.querySelector('.id-stage');
  let magOn = false;

  const setMag = (on) => {
    magOn = !!on;
    dialog?.classList.toggle('is-mag-on', magOn);
    magBtn?.setAttribute('aria-pressed', String(magOn));
    if (magBtn) magBtn.textContent = magOn ? '🔍 Magnifier: On' : '🔍 Magnifier: Off';
    if (!magOn && magLens) magLens.style.opacity = '0';
  };

  magBtn?.addEventListener('click', () => setMag(!magOn));

  stage?.addEventListener('pointermove', (e) => {
    if (!magOn || !dialogImg || !magLens || e.pointerType === 'touch') return;
    const rect = dialogImg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      magLens.style.opacity = '0';
      return;
    }
    const zoom = 2.2;
    magLens.style.opacity = '1';
    magLens.style.left = `${x}px`;
    magLens.style.top = `${y}px`;
    magLens.style.backgroundImage = `url("${dialogImg.src}")`;
    magLens.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
    magLens.style.backgroundPosition = `${-(x * zoom - 78)}px ${-(y * zoom - 78)}px`;
  });
  stage?.addEventListener('pointerleave', () => { if (magLens) magLens.style.opacity = '0'; });

  const openZoom = (src, alt) => {
    if (!dialog || !dialogImg) return;
    dialogImg.src = src;
    dialogImg.alt = alt || project.title;
    if (rawLink) rawLink.href = src;
    setMag(false);
    window.SKY?.mascot?.setHammockOverlayHidden?.(true);
    dialog.showModal();
  };
  const closeZoom = () => {
    setMag(false);
    dialog?.close();
    window.SKY?.mascot?.setHammockOverlayHidden?.(false);
  };
  mount.querySelectorAll('[data-zoom-src]').forEach(btn => {
    btn.addEventListener('click', () => openZoom(btn.dataset.zoomSrc, btn.dataset.zoomAlt));
  });
  dialog?.querySelector('.id-close-btn')?.addEventListener('click', closeZoom);
  dialog?.addEventListener('close', () => window.SKY?.mascot?.setHammockOverlayHidden?.(false));
  dialog?.addEventListener('click', event => { if (event.target === dialog) closeZoom(); });

  /* ---- Wire Phase 3 Share Button, Reading Progress & Lazy Mini-Demos ---- */
  const shareBtn = mount.querySelector('[data-p3-share]');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const canonical = document.querySelector('link[rel="canonical"]')?.href || window.location.href;
      const notify = (msg) => {
        let t = document.querySelector('.p1-toast');
        if (!t) { t = document.createElement('div'); t.className = 'p1-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
        t.textContent = msg;
        t.classList.add('is-visible');
        clearTimeout(t._timer);
        t._timer = setTimeout(() => t.classList.remove('is-visible'), 2400);
      };
      try {
        if (navigator.share) {
          await navigator.share({ title: `${project.title} · SKYLER`, text: project.description, url: canonical });
          notify('Shared case study!');
          return;
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(canonical);
          notify('Canonical case-study link copied!');
          return;
        }
      } catch (e) {}
      notify(`Copy link: ${canonical}`);
    });
  }

  const fillEl = mount.querySelector('[data-p3-fill]');
  if (fillEl) {
    const updateProgress = () => {
      const rect = mount.getBoundingClientRect();
      const total = Math.max(1, mount.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      const pct = Math.max(0, Math.min(100, (scrolled / total) * 100));
      fillEl.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  const demoHost = mount.querySelector('#p3-demo');
  if (demoHost && DEMO_SLUGS.has(project.slug)) {
    const s = document.createElement('script');
    s.src = '../../js/project-demos.js';
    s.defer = true;
    document.head.appendChild(s);
  }

  /* ---- Wire P6 Lightweight Cloud Portal Arrival & Return ---- */
  try {
    if (sessionStorage.getItem('skyler-cloud-portal') === '1') {
      sessionStorage.removeItem('skyler-cloud-portal');
      document.body.classList.add('is-portal-entering');
      setTimeout(() => document.body.classList.remove('is-portal-entering'), 460);
    }
  } catch (e) {}

  mount.querySelectorAll('[data-cloud-portal-back], [data-cloud-portal-link]').forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      const href = link.getAttribute('href');
      let veil = document.querySelector('.cloud-portal-veil');
      if (!veil) {
        veil = document.createElement('div');
        veil.className = 'cloud-portal-veil';
        veil.setAttribute('aria-hidden', 'true');
        document.body.appendChild(veil);
      }
      try { sessionStorage.setItem('skyler-cloud-portal', '1'); } catch (err) {}
      veil.classList.add('is-active');
      setTimeout(() => { window.location.href = href; }, 260);
    });
  });
})();
