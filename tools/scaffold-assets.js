#!/usr/bin/env node
/*
 * Scaffolds the personalised SKYLER asset directory tree, per-project
 * descriptions/checklists/manifests, leadership role & event folders,
 * achievements, education, experience, certificates, documents, and _templates/.
 *
 * Safe & idempotent: never overwrites existing user-edited descriptions or
 * media files; only creates missing directories and starter files.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');

function ensureDir(rel) {
  const full = path.join(ASSETS, rel);
  fs.mkdirSync(full, { recursive: true });
  return full;
}
function writeIfMissing(rel, content) {
  const full = path.join(ASSETS, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  if (!fs.existsSync(full)) fs.writeFileSync(full, content);
}
function gitkeep(rel) {
  writeIfMissing(path.join(rel, '.gitkeep'), '');
}

const PROJECT_DIRS = ['cover', 'logo', 'screenshots', 'architecture', 'demo', 'results', 'presentations', 'documents', 'evidence', 'gallery'];

const PROJECTS = [
  {
    slug: 'university-workflow-intelligence',
    folder: 'multi-agent-ai-routing',
    title: 'University Workflow Intelligence (Multi-Agent AI Routing FYP)',
    published: true,
    existingCover: 'assets/project-covers/01-university-workflow-intelligence.png',
    overview: 'A governed multi-agent university assistant combining intent routing, LoRA-fine-tuned specialist models (Qwen3-8B), RAG citation grounding, OCR document processing, and confidence-aware fallback workflows.',
    problem: 'University students and staff navigate fragmented academic, finance, faculty, and examination policies where generic LLM responses risk hallucinations or unsupported claims.',
    solution: 'Built a routed multi-agent pipeline with dedicated domain specialists, OCR token reduction, structured source citations, and deterministic fallback thresholds.',
    role: 'AI Solution & Workflow Engineer (Final Year Project) — designed the routing architecture, LoRA/QLoRA fine-tuning pipeline, OCR preprocessing, and evaluation harness.',
    results: '1,600 training examples prepared; final FYP report validated. Development benchmark metrics (80-question routing, OCR token reduction, field preservation) require verified final public-safe export before publishing exact benchmark charts.',
    checklist: [
      ['cover/fyp-cover.webp', 'Required', true, 'Main project thumbnail (existing: 01-university-workflow-intelligence.png)'],
      ['screenshots/student-chat-ui.webp', 'Required', false, 'Student chat interface with routing indicator'],
      ['screenshots/specialist-citations.webp', 'Required', false, 'Faculty/Finance/Exam specialist response with source citations'],
      ['screenshots/confidence-fallback.webp', 'Optional', false, 'Low-confidence fallback handling screenshot'],
      ['architecture/multi-agent-rag-lora.png', 'Required', false, 'Multi-agent routing, RAG, and LoRA/QLoRA training architecture'],
      ['results/routing-accuracy-benchmark.png', 'High-Value', false, '80-question development routing & coverage comparison chart'],
      ['results/ocr-token-reduction.png', 'High-Value', false, 'OCR token reduction & field-preservation chart'],
      ['demo/fyp-demo.mp4', 'Optional', false, 'Approved public-safe walkthrough video'],
      ['presentations/fyp-slides-public.pdf', 'Optional', false, 'Public-safe presentation deck (no confidential university docs)']
    ]
  },
  {
    slug: 'vericargo',
    folder: 'vericargo',
    title: 'VeriCargo',
    published: true,
    existingCover: 'assets/project-covers/02-vericargo.png',
    overview: 'A Gmail-native cargo-document verification workflow combining Gemini extraction, deterministic cross-document field comparison, discrepancy detection, and human-in-the-loop review.',
    problem: 'Freight and logistics teams manually cross-check bills of lading, invoices, and packing lists across email threads, causing slow reviews and missed discrepancies.',
    solution: 'Created a Chrome/Gmail extension backed by Google Cloud Run and Firestore that extracts key shipping fields, highlights mismatches with evidence, and drafts verification replies.',
    role: 'AI Solution & Workflow Engineer — designed the document verification workflow, cross-document comparison rules, and Cloud Run integration.',
    results: 'Public repository available; prototype benchmark charts (review-time reduction, field-matching & discrepancy accuracy) pending anonymised verification export.',
    checklist: [
      ['cover/vericargo-cover.webp', 'Required', true, 'Main project thumbnail (existing: 02-vericargo.png)'],
      ['logo/vericargo-logo.png', 'Required', false, 'Original VeriCargo logo'],
      ['screenshots/gmail-integration.webp', 'Required', false, 'Gmail-native extension sidebar & email integration'],
      ['screenshots/verification-dashboard.webp', 'Required', false, 'Cross-document field matching & discrepancy detection UI'],
      ['screenshots/ai-correction-email.webp', 'Optional', false, 'AI-assisted correction & email drafting interface'],
      ['architecture/google-cloud-architecture.png', 'High-Value', false, 'Cloud Run, Firestore, Gemini & OAuth architecture diagram'],
      ['results/accuracy-review-time.png', 'High-Value', false, 'Verified review-time & field-matching benchmark (synthetic shipping docs only)'],
      ['demo/vericargo-demo.mp4', 'High-Value', false, 'End-to-end demonstration video'],
      ['presentations/vericargo-pitch-public.pdf', 'Optional', false, 'Public-safe pitch deck']
    ]
  },
  {
    slug: 'logiwise',
    folder: 'logiwise',
    title: 'LogiWise',
    published: true,
    existingCover: 'assets/project-covers/03-logiwise.png',
    overview: 'An agentic logistics workflow built for AWS Cendekiawan National Bedrock Hackathon supporting SME shipment quotation comparison and logistics incident classification/resolution.',
    problem: 'SMEs and logistics operators spend excessive time comparing unstandardised courier quotations and triaging incoming incident reports.',
    solution: 'Built two coordinated Bedrock/PartyRock agent flows: an SME Shipping Assistant for quotation extraction & courier recommendation, and a Logistics Incident Assistant for batch priority queueing and customer-reply drafting.',
    role: 'Team Leader · AI Developer · Solution Designer — led architecture, document extraction workflow, and incident prioritisation logic.',
    results: 'Submitted to AWS Cendekiawan National Bedrock Hackathon (Nov 2026).',
    checklist: [
      ['cover/logiwise-cover.webp', 'Required', true, 'Main project cover (existing: 03-logiwise.png)'],
      ['logo/logiwise-logo.png', 'Optional', false, 'LogiWise logo'],
      ['screenshots/sme-quotation-compare.webp', 'Required', false, 'SME courier quotation upload & recommendation UI'],
      ['screenshots/incident-priority-queue.webp', 'Required', false, 'Logistics incident batch upload & priority queue'],
      ['architecture/bedrock-partyrock-flow.png', 'High-Value', false, 'Document extraction & incident prioritisation workflow'],
      ['demo/sme-assistant-demo.mp4', 'Optional', false, 'SME Shipping Assistant demo video'],
      ['demo/logistics-incident-demo.mp4', 'Optional', false, 'Logistics Incident Assistant demo video'],
      ['presentations/logiwise-pitch.pdf', 'Optional', false, 'Public pitch deck']
    ]
  },
  {
    slug: 'aquashift',
    folder: 'aquashift',
    title: 'AquaShift',
    published: true,
    existingCover: 'assets/project-covers/04-aquashift.png',
    overview: 'A water-aware AI data-centre workload scheduler combining XGBoost water-demand forecasting, water-balance risk modeling, and MILP scheduling across 8 modeled sites and 24 deterministic scenarios.',
    problem: 'Data-centre cooling consumes substantial municipal water during peak stress periods without workload-level water-awareness.',
    solution: 'Built a prototype forecasting and MILP optimisation pipeline paired with an ESP32 sensor concept to shift flexible compute toward water-efficient sites and windows.',
    role: 'AI Solution & Workflow Engineer (Machine Learning) — developed forecasting and scheduling simulation workflows.',
    results: 'Public repository available; 8 modeled sites and 24 deterministic scenarios.',
    checklist: [
      ['cover/aquashift-cover.webp', 'Required', true, 'Main banner (existing: 04-aquashift.png)'],
      ['logo/aquashift-logo.png', 'Optional', false, 'AquaShift logo'],
      ['screenshots/smart-water-monitor.webp', 'Required', false, 'Smart Water Monitor & Forecast Engine UI'],
      ['screenshots/scheduler-risk.webp', 'Required', false, 'Water Balance Risk & MILP Scheduler UI'],
      ['architecture/xgboost-milp-architecture.png', 'High-Value', false, 'Forecasting + MILP scheduling system diagram'],
      ['gallery/esp32-prototype.jpg', 'Optional', false, 'ESP32 hardware sensor prototype photo'],
      ['results/water-demand-scenarios.png', 'High-Value', false, 'Illustrative scenario comparison charts'],
      ['demo/aquashift-demo.mp4', 'Optional', false, 'Prototype demonstration video']
    ]
  },
  {
    slug: 'regional-llm-league',
    folder: 'aws-regional-llm-league',
    title: 'Regional LLM League',
    published: true,
    existingCover: 'assets/project-covers/05-regional-llm-league.png',
    overview: 'Cloud-based LLM fine-tuning and evaluation workflow built on Amazon SageMaker using LLaMA 3.2.',
    problem: 'Adapting foundation models for domain tasks requires disciplined training pipelines, bias/quality checks, and reproducible evaluation.',
    solution: 'Configured SageMaker JumpStart training and structured evaluation runs to iterate on LLaMA 3.2 performance.',
    role: 'Machine Learning / LLM Developer — prepared training data, fine-tuning configuration, and evaluation comparisons.',
    results: 'Competition submission (May 2025); evaluation screenshots pending publication.',
    checklist: [
      ['cover/llm-league-cover.webp', 'Required', true, 'Main cover (existing: 05-regional-llm-league.png)'],
      ['screenshots/sagemaker-jumpstart.webp', 'High-Value', false, 'SageMaker JumpStart training & config screenshot'],
      ['screenshots/leaderboard-eval.webp', 'High-Value', false, 'Model evaluation / leaderboard screenshot'],
      ['architecture/sagemaker-pipeline.png', 'Optional', false, 'LLM development pipeline diagram']
    ]
  },
  {
    slug: 'giftos-ecommerce-platform',
    folder: 'giftos',
    title: 'Giftos E-commerce Platform',
    published: true,
    existingCover: 'assets/project-covers/06-giftos-ecommerce.png',
    overview: 'A scalable AWS cloud e-commerce architecture spanning CloudFront content delivery, EC2 compute, S3 storage, Lambda serverless functions, and security controls.',
    problem: 'Growing e-commerce storefronts require high availability, low-latency asset delivery, and cost-effective scaling.',
    solution: 'Designed and deployed a multi-tier AWS architecture balancing performance, security, and operational cost.',
    role: 'Cloud Solution Engineer — architected AWS services, deployment pipeline, and cost-optimisation strategy.',
    results: 'Public GitHub repository available.',
    checklist: [
      ['cover/giftos-cover.webp', 'Required', true, 'Main cover (existing: 06-giftos-ecommerce.png)'],
      ['screenshots/giftos-storefront.webp', 'Required', false, 'Storefront homepage & core shopping flow'],
      ['architecture/aws-architecture.png', 'High-Value', false, 'EC2, CloudFront, Lambda & DB architecture diagram'],
      ['demo/giftos-walkthrough.mp4', 'Optional', false, 'Platform walkthrough']
    ]
  },
  {
    slug: 'jabil-tariff-copilot',
    folder: 'jabil-tariff-copilot',
    title: 'Jabil Tariff Co-Pilot',
    published: true,
    existingCover: 'assets/project-covers/07-jabil-tariff-copilot.png',
    overview: 'An 8-step human-in-the-loop tariff classification and risk-assessment workflow concept developed for Jabil IT ECP Bootcamp 3.0 using simulated shipment data.',
    problem: 'Manual tariff classification and shipment risk checks across complex trade rules are time-consuming and error-prone.',
    solution: 'Designed a governed co-pilot workflow with structured classification, risk scoring, analyst approval gates, and audit logging.',
    role: 'Team Leader · AI Developer · System Workflow Designer — led problem framing, 8-step workflow design, and final pitch.',
    results: 'Top 5 Finalist & Consolation Award at Jabil IT ECP Bootcamp 3.0 (Jul 2026). All public materials must use simulated/sanitised data only.',
    checklist: [
      ['cover/jabil-copilot-cover.webp', 'Required', true, 'Main cover (existing: 07-jabil-tariff-copilot.png)'],
      ['screenshots/sanitised-workflow-ui.webp', 'High-Value', false, 'Sanitised dashboard & analyst approval UI (no confidential Jabil data)'],
      ['architecture/eight-step-hitl-flow.png', 'High-Value', false, '8-step human-in-the-loop architecture diagram'],
      ['evidence/bootcamp-award-photo.jpg', 'High-Value', false, 'Bootcamp pitching / award photograph (approved public-safe)']
    ]
  },
  {
    slug: 'chin-hin-ai-hackathon',
    folder: 'chin-hin-ai-hackathon',
    title: 'Chin Hin AI Hackathon',
    published: true,
    existingCover: 'assets/project-covers/08-chin-hin-ai-hackathon.png',
    overview: 'Two connected enterprise AI decision-support products built for Chin Hin AI Hackathon: an AI Key Account Manager (RFM segmentation & churn indicators) and an Intelligent Procurement Planning Agent.',
    problem: 'Enterprise sales and procurement teams need actionable dealer-health insights and proactive stock-replenishment recommendations.',
    solution: 'Built two linked AI products: dealer health/visit prioritisation and inventory alert/requisition planning.',
    role: 'Team Leader · AI Developer · Solution Designer — architected both workflows and led delivery.',
    results: 'Most Practical Award (Mar 2026). Public repositories available for both solutions.',
    subfolders: ['solutions/ai-key-account-manager', 'solutions/intelligent-procurement-planning-agent'],
    checklist: [
      ['cover/chin-hin-cover.webp', 'Required', true, 'Main cover (existing: 08-chin-hin-ai-hackathon.png)'],
      ['solutions/ai-key-account-manager/dealer-dashboard.webp', 'High-Value', false, 'RFM segmentation & account health dashboard'],
      ['solutions/intelligent-procurement-planning-agent/inventory-alerts.webp', 'High-Value', false, 'Stock alerts & procurement requisition UI'],
      ['evidence/most-practical-award.jpg', 'High-Value', false, 'Award certificate / team photo']
    ]
  },
  {
    slug: 'signifyai',
    folder: 'signifyai',
    title: 'SignifyAI',
    published: true,
    existingCover: 'assets/project-covers/09-signifyai.png',
    overview: 'A Tech4Good 2025 Healthcare track finalist proposal for multimodal distress detection and assistive communication using MediaPipe, TensorFlow Lite, and Raspberry Pi.',
    problem: 'Individuals with speech or mobility barriers need responsive, privacy-preserving edge-AI distress detection.',
    solution: 'Proposed an edge-AI multimodal pipeline combining lightweight pose/gesture/audio cues on Raspberry Pi.',
    role: 'Team Leader · AI Solution & Workflow Developer (Team No Sleep No Gain).',
    results: 'Healthcare Track Finalist at Tech4Good 2025 (existing finalist listing: img/vitrox.jpg).',
    checklist: [
      ['cover/signifyai-cover.webp', 'Required', true, 'Main cover (existing: 09-signifyai.png)'],
      ['evidence/tech4good-finalist.jpg', 'Required', true, 'Finalist listing (existing: img/vitrox.jpg)'],
      ['architecture/edge-ai-pipeline.png', 'High-Value', false, 'MediaPipe + TFLite + Raspberry Pi workflow diagram'],
      ['presentations/signifyai-pitch-public.pdf', 'Optional', false, 'Public-safe pitch deck']
    ]
  },
  {
    slug: 'edubridge-career-os',
    folder: 'edubridge',
    title: 'EduBridge Career OS',
    published: true,
    existingCover: 'assets/project-covers/10-edubridge-career-os.png',
    overview: 'A three-sided agentic career workflow connecting students (adaptive profiles & pathway guidance), employers (smart matching), and universities (curriculum alignment).',
    problem: 'Students, employers, and curriculum planners operate in disconnected silos with slow feedback loops.',
    solution: 'Designed a unified agentic career platform aligning student skill graphs with live employer demand.',
    role: 'AI Solution & Workflow Engineer — designed adaptive profile and matching workflows.',
    results: 'Private product prototype.',
    checklist: [
      ['cover/edubridge-cover.webp', 'Required', true, 'Main cover (existing: 10-edubridge-career-os.png)'],
      ['screenshots/student-adaptive-profile.webp', 'High-Value', false, 'Student Adaptive Profile & AI Career Assistant'],
      ['screenshots/employer-matching.webp', 'Optional', false, 'Employer Smart Matching & University Curriculum Engine'],
      ['architecture/three-sided-ecosystem.png', 'High-Value', false, 'Student-Employer-University AWS architecture']
    ]
  },
  {
    slug: 'nypd-crime-pattern-analysis',
    folder: 'nypd-data-analytics',
    title: 'NYPD Crime Pattern Analysis',
    published: true,
    existingCover: 'assets/project-covers/11-nypd-crime-analysis.png',
    overview: 'Large-scale exploratory data analysis, temporal profiling, and spatial hotspot clustering across a multi-million-record NYPD public crime dataset.',
    problem: 'Raw multi-million-row civic incident logs are too noisy for direct operational or spatial pattern interpretation.',
    solution: 'Built a Python/Pandas preprocessing, missing-data audit, and geospatial hotspot clustering pipeline.',
    role: 'Data Analyst — implemented data cleaning, statistical breakdown, and hotspot visualisations.',
    results: 'Public GitHub repository available.',
    checklist: [
      ['cover/nypd-cover.webp', 'Required', true, 'Main cover (existing: 11-nypd-crime-analysis.png)'],
      ['results/spatial-hotspot-map.png', 'High-Value', false, 'Borough comparison & spatial hotspot cluster map'],
      ['results/temporal-trends.png', 'Optional', false, 'Temporal crime distribution chart'],
      ['documents/nypd-analysis-report.pdf', 'Optional', false, 'Public analysis report']
    ]
  },
  {
    slug: 'it-salary-prediction',
    folder: 'it-salary-prediction',
    title: 'IT Salary Prediction',
    published: true,
    existingCover: 'assets/project-covers/12-it-salary-prediction.png',
    overview: 'An eight-algorithm machine-learning benchmark predicting IT salary categories across structured career, role, and experience attributes.',
    problem: 'Compensation ranges vary nonlinearly across experience, geography, and specialisation.',
    solution: 'Engineered structured features and evaluated eight classifiers with hyperparameter tuning and weighted-F1 comparison.',
    role: 'Machine Learning Developer — built preprocessing, model training, and evaluation comparison.',
    results: 'Public GitHub repository available.',
    checklist: [
      ['cover/salary-cover.webp', 'Required', true, 'Main cover (existing: 12-it-salary-prediction.png)'],
      ['results/algorithm-comparison.png', 'High-Value', false, '8-algorithm accuracy & weighted-F1 comparison chart'],
      ['results/confusion-matrix.png', 'Optional', false, 'Final selected model confusion matrix']
    ]
  },
  {
    slug: 'promotion-dbms',
    folder: 'promotion-loyalty-dbms',
    title: 'Promotion DBMS',
    published: true,
    existingCover: 'assets/project-covers/13-promotion-dbms.png',
    overview: 'An Oracle and PL/SQL promotion and loyalty database management system implementing relational schemas, stored procedures, triggers, and voucher rules.',
    problem: 'Retail promotion and loyalty campaigns require strict transactional integrity and automated rule enforcement.',
    solution: 'Designed a normalised Oracle schema with PL/SQL procedures and triggers for promotion validation and reporting.',
    role: 'Database Developer — authored ERD/EERD, SQL queries, PL/SQL procedures, and triggers.',
    results: 'Public GitHub repository available.',
    checklist: [
      ['cover/promotion-dbms-cover.webp', 'Required', true, 'Main cover (existing: 13-promotion-dbms.png)'],
      ['architecture/oracle-erd-eerd.png', 'High-Value', false, 'Relational ERD / EERD diagram'],
      ['screenshots/plsql-query-output.webp', 'Optional', false, 'SQL & PL/SQL execution output']
    ]
  },
  {
    slug: 'automated-leave-system',
    folder: 'leave-application-system',
    title: 'Automated Leave System',
    published: true,
    existingCover: 'assets/project-covers/14-automated-leave-system.png',
    overview: 'An end-to-end leave application and approval workflow system covering employee submission, manager review, and administrative tracking.',
    problem: 'Manual leave tracking across spreadsheets and emails leads to balance errors and slow approvals.',
    solution: 'Built a structured web application with role-based submission, approval routing, and leave-balance auditing.',
    role: 'Software Developer — implemented core workflow logic, UI views, and testing.',
    results: 'Public GitHub repository available.',
    checklist: [
      ['cover/leave-system-cover.webp', 'Required', true, 'Main cover (existing: 14-automated-leave-system.png)'],
      ['screenshots/employee-leave-ui.webp', 'High-Value', false, 'Employee submission & approval workflow UI']
    ]
  },
  {
    slug: 'amd-hybrid-ai-agent',
    folder: 'amd-hybrid-ai-agent',
    title: 'AMD Hybrid AI Agent',
    published: true,
    existingCover: 'assets/project-covers/15-amd-hybrid-ai-agent.png',
    overview: 'A hybrid AI inference agent combining local deterministic routing with selective cloud escalation across eight task categories.',
    problem: 'Sending every agent request to large cloud models wastes tokens and increases latency on routine tasks.',
    solution: 'Implemented local task classification and routing in Docker that resolves routine tasks locally and escalates complex queries.',
    role: 'AI Solution & Workflow Engineer (AI Engineer) — built task-routing logic and hybrid escalation flow.',
    results: 'Public GitHub repository available.',
    checklist: [
      ['cover/amd-agent-cover.webp', 'Required', true, 'Main cover (existing: 15-amd-hybrid-ai-agent.png)'],
      ['architecture/hybrid-routing.png', 'High-Value', false, 'Local deterministic + cloud escalation diagram'],
      ['results/token-latency-comparison.png', 'High-Value', false, 'Token & API-call reduction chart (with evaluation scope)']
    ]
  },
  {
    slug: 'token-factory',
    folder: 'token-factory',
    title: 'Token Factory (Draft / Unpublished)',
    published: false,
    existingCover: null,
    overview: 'GPU inference serving and benchmarking environment (RTX 5000 Ada server). Kept unpublished until verified screenshots and benchmark results are added.',
    problem: 'TODO: Add verified problem statement.',
    solution: 'TODO: Add verified serving architecture.',
    role: 'AI Infrastructure / Inference Engineer (TODO: confirm exact role).',
    results: 'Draft — not published on portfolio until confirmed.',
    checklist: [
      ['cover/token-factory-cover.webp', 'Required', false, 'Project cover'],
      ['gallery/rtx-5000-ada-server.jpg', 'Optional', false, 'RTX 5000 Ada server setup photo'],
      ['results/tps-ttft-benchmarks.png', 'High-Value', false, 'Tokens/s, TTFT, and concurrency benchmark charts']
    ]
  }
];

for (const p of PROJECTS) {
  const base = `projects/${p.folder}`;
  for (const sub of PROJECT_DIRS) gitkeep(`${base}/${sub}`);
  if (p.subfolders) p.subfolders.forEach(s => gitkeep(`${base}/${s}`));

  writeIfMissing(`${base}/README.md`, `# ${p.title}\n\n- Slug: \`${p.slug}\`\n- Published: \`${p.published}\`\n- Place approved assets in the subfolders (\`cover/\`, \`screenshots/\`, \`architecture/\`, \`results/\`, \`demo/\`, \`presentations/\`) and update \`manifest.json\`.\n`);
  writeIfMissing(`${base}/project-description.md`, `# ${p.title}\n\n## Project Overview\n${p.overview}\n\n## Problem Statement\n${p.problem}\n\n## Proposed Solution\n${p.solution}\n\n## My Role and Contributions\n${p.role}\n\n## Results and Impact\n${p.results}\n\n## Notes\n<!-- TODO: Add verified metrics, screenshots, and architecture notes before setting approvedForPublic: true -->\n`);
  writeIfMissing(`${base}/sources.md`, `# Sources — ${p.title}\n\n- Existing portfolio entry: \`js/projects-data.js\` (\`${p.slug}\`)\n- Existing cover: ${p.existingCover || 'None yet'}\n`);
  const cl = p.checklist.map(([f, pri, ex, desc]) => `- [${ex ? 'x' : ' '}] \`${f}\` (${pri}) — ${desc}`).join('\n');
  writeIfMissing(`${base}/asset-checklist.md`, `# Asset Checklist — ${p.title}\n\n${cl}\n`);
  writeIfMissing(`${base}/manifest.json`, JSON.stringify({
    slug: p.slug,
    title: p.title,
    published: p.published,
    cover: p.existingCover,
    assets: p.existingCover ? [{
      id: `${p.slug}-cover`,
      path: p.existingCover,
      type: 'image',
      title: `${p.title} Cover`,
      alt: `${p.title} project cover`,
      order: 1,
      cover: true,
      approvedForPublic: true,
      downloadable: false,
      relatedEntries: [p.slug]
    }] : []
  }, null, 2) + '\n');
}

// Top-level directories
['branding', 'avatars/casual', 'avatars/formal', 'personal/real-me', 'personal/professional-portraits', 'personal/graduation', 'icons', 'fonts', 'shared'].forEach(gitkeep);

// Leadership roles & events
const LEAD_ROLES = [
  {
    slug: 'utar-kampar-computer-society',
    title: 'Vice Chairman & Chairman — UTAR Kampar Computer Society',
    period: 'Jul 2024 – Oct 2026',
    events: [
      'deloitte-recruitment-day',
      'enlight-6-0',
      'enlight-6-0/company-visits/hilti-asia-it-services',
      'amd-vitrox-industry-visitation-2026',
      'amd-vitrox-industry-visitation-2026/company-visits/amd',
      'amd-vitrox-industry-visitation-2026/company-visits/vitrox',
      'google-devfest-penang-2025',
      'hackattack-2-0-3-0',
      'ai-workshop',
      'blockchain-workshop',
      '_event-template'
    ]
  },
  {
    slug: 'mbot-student-chapter-kampar',
    title: 'Assistant Secretary — MBOT Student Chapter, Kampar',
    period: 'Jul 2024 – Oct 2025',
    events: ['top-coders-2024', 'hands-on-mbot-training', 'dnb-industry-visit', '_event-template', '_pending-event-information']
  },
  {
    slug: 'ai-team-workflow-lead',
    title: 'AI Team & Workflow Lead',
    period: '2025 – 2026',
    events: ['ihax-2024', 'tech4good-2025', 'chin-hin-ai-hackathon-2026', 'jabil-it-ecp-bootcamp-3-0', 'aws-cendekiawan-bedrock-2026']
  },
  {
    slug: 'stem-community-facilitator',
    title: 'STEM & Community Facilitator',
    period: '2024',
    events: ['stem-sjkc-bukit-pagar', 'stem-sjkc-choong-hua', 'stem-japanese-culture-kedah', 'new-village-survey-buntong']
  }
];

for (const r of LEAD_ROLES) {
  const rb = `leadership/${r.slug}`;
  ['cover', 'organisation-logo', 'profile', 'appointment-evidence', 'committee', 'documents', 'certificates', 'gallery'].forEach(s => gitkeep(`${rb}/${s}`));
  writeIfMissing(`${rb}/README.md`, `# ${r.title}\n\nPeriod: ${r.period}\n`);
  writeIfMissing(`${rb}/leadership-description.md`, `# ${r.title}\n\nPeriod: ${r.period}\n\n<!-- TODO: Confirm exact appointment letters and event details -->\n`);
  writeIfMissing(`${rb}/manifest.json`, JSON.stringify({ roleId: r.slug, title: r.title, period: r.period, events: r.events.filter(e => !e.startsWith('_')), assets: [] }, null, 2) + '\n');
  for (const ev of r.events) {
    const eb = `${rb}/events/${ev}`;
    ['cover', 'photos', 'videos', 'posters', 'documents', 'certificates'].forEach(s => gitkeep(`${eb}/${s}`));
    writeIfMissing(`${eb}/event-description.md`, `# ${ev}\n\n<!-- TODO: Verify date, organiser, my role, and approved photo captions -->\n`);
    writeIfMissing(`${eb}/manifest.json`, JSON.stringify({ eventSlug: ev, approvedForPublic: !ev.startsWith('_'), assets: [] }, null, 2) + '\n');
  }
}

writeIfMissing('leadership/mbot-student-chapter-kampar/MBOT-EVENT-INVENTORY.md', `# MBOT Student Chapter Kampar — Editable Event Inventory\n\nUse this inventory to record verified MBOT events before publishing.\n\n| Event Title | Date | Location | Organiser | My Role | Approved Photos | Public Approval |\n|---|---|---|---|---|---|---|\n| Top Coders National Coding Challenge | 22 Nov 2024 | UTAR Kampar (KB207) | MBOT Student Chapter | Assistant Secretary / Coordinator | \`assets/leadership/mbot-top-coder-1.jpg\`, \`mbot-top-coder-2.jpg\` | Yes |\n| Hands-on MBOT Training | 2024 – 2025 | UTAR Kampar | MBOT | Assistant Secretary | Pending | Pending |\n| Digital Nasional Berhad Industry Visit | 2024 – 2025 | Kuala Lumpur | MBOT Student Chapter | Assistant Secretary | Pending | Pending |\n`);

// Achievements, Education, Experience, Certificates, Documents
const COMP_SLUGS = ['vericargo', 'amd-developer-hackathon', 'jabil-it-ecp-bootcamp-3-0', 'chin-hin-ai-hackathon-2026', 'aws-regional-llm-league-2025', 'aws-cendekiawan-bedrock-hackathon-2026', 'tech4good-2025', 'aquashift', 'logiwise', 'ihax-2024', 'hackattack-2024', 'codenection-2024'];
for (const c of COMP_SLUGS) {
  ['cover', 'photos', 'certificates', 'evidence'].forEach(s => gitkeep(`achievements/competitions/${c}/${s}`));
  writeIfMissing(`achievements/competitions/${c}/manifest.json`, JSON.stringify({ id: c, approvedForPublic: false, assets: [] }, null, 2) + '\n');
}
gitkeep('achievements/awards');
gitkeep('achievements/academic-recognition');

['university-logo', 'graduation', 'degree', 'foundation', 'academic-recognition', 'certificates'].forEach(s => gitkeep(`education/utar/${s}`));
writeIfMissing('education/utar/education-description.md', `# Universiti Tunku Abdul Rahman (UTAR)\n\n- Programme: Bachelor of Computer Science (Honours)\n- Standing: First-Class Honours · CGPA 3.96 / 4.00\n- Recognition: 100% UTAR Top Achiever Scholarship · President's List recipient\n`);

['logo', 'photos', 'certificates', 'screenshots', 'architecture'].forEach(s => gitkeep(`experience/jabil-gbs/${s}`));
writeIfMissing('experience/jabil-gbs/experience-description.md', `# Jabil Global Business Services — IT Intern\n\n- Period: Oct 2025 – Jan 2026 · Bayan Lepas, Malaysia\n- Scope: Business analysis, Power BI dashboards, app-based assessment development, and LLM agent workflow exploration.\n- Security: Only sanitised, company-approved summaries may be published.\n`);

['aws-academy-cloud-foundations', 'muet-band-4-5', 'ai-aware-badge', 'ai-appreciate-badge', 'asean-data-science-explorers', 'programming-league-national'].forEach(cert => {
  ['image', 'pdf', 'evidence'].forEach(s => gitkeep(`certificates/${cert}/${s}`));
  writeIfMissing(`certificates/${cert}/manifest.json`, JSON.stringify({ slug: cert, approvedForPublic: false, assets: [] }, null, 2) + '\n');
});

// Documents: Resume (existing) & Academic Transcript (pending user-supplied redacted PDF)
writeIfMissing('documents/resume/README.md', `# Resume Document\n\nCurrent public file: \`assets/Hii Zi Wei CV.pdf\` (also mirrored/aliased target: \`Hii-Zi-Wei-Resume.pdf\`).\n`);
writeIfMissing('documents/resume/manifest.json', JSON.stringify({
  id: 'resume',
  label: 'Download Résumé',
  path: 'assets/Hii Zi Wei CV.pdf',
  recommendedFilename: 'Hii-Zi-Wei-Resume.pdf',
  approvedForPublic: true,
  downloadable: true
}, null, 2) + '\n');

writeIfMissing('documents/academic-transcript/README.md', `# Academic Transcript (Public-Safe Redacted Copy)\n\n1. Redact Student ID, NRIC/Passport, Date of Birth, residential address, and private verification QR codes (actual PDF redaction, not visual boxes).\n2. Save the approved public-safe PDF as:\n   \`assets/documents/academic-transcript/Hii-Zi-Wei-Academic-Transcript.pdf\`\n3. Set \`"approvedForPublic": true\` in \`manifest.json\` and run \`npm run assets:sync\`.\n\n**Do NOT commit unredacted transcripts or sensitive identifiers.**\n`);
writeIfMissing('documents/academic-transcript/manifest.json', JSON.stringify({
  id: 'academic-transcript',
  label: 'Download Academic Transcript',
  path: 'assets/documents/academic-transcript/Hii-Zi-Wei-Academic-Transcript.pdf',
  recommendedFilename: 'Hii-Zi-Wei-Academic-Transcript.pdf',
  approvedForPublic: false,
  downloadable: false
}, null, 2) + '\n');

// Reusable unpublished _templates/
['project', 'leadership-role', 'leadership-event', 'company-visit', 'achievement', 'certificate', 'public-document', 'experience'].forEach(tpl => {
  const tb = `_templates/${tpl}`;
  gitkeep(tb);
  writeIfMissing(`${tb}/README.md`, `# Template: ${tpl}\n\nCopy this folder to create a new \`${tpl}\` entry. Templates remain unpublished.\n`);
  writeIfMissing(`${tb}/manifest.json`, JSON.stringify({ template: tpl, published: false, approvedForPublic: false, assets: [] }, null, 2) + '\n');
  writeIfMissing(`${tb}/asset-checklist.md`, `# Asset Checklist (${tpl})\n\n- [ ] Add required media\n- [ ] Verify public approval\n`);
});

console.log('Scaffolded organised assets/ directory tree.');
