/**
 * SKYLER — Phase 7 SEO & Analytics Wiring Generator
 * Generates sitemap.xml and robots.txt from data/portfolio.json,
 * ensures homepage SEO + Open Graph + Twitter + JSON-LD Person + <noscript> fallback,
 * and ensures privacy-friendly analytics.js is wired across all 15 project pages.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://my-portfolio-6kce.vercel.app';
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'portfolio.json'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);

// 1. Generate sitemap.xml & robots.txt
const urls = [
  { loc: `${SITE}/`, priority: '1.0', changefreq: 'monthly' },
  { loc: `${SITE}/home.html`, priority: '1.0', changefreq: 'monthly' }
];

for (const p of data.projects || []) {
  const slug = p.slug || p.id;
  if (!slug) continue;
  const rel = `work/${slug}/index.html`;
  if (fs.existsSync(path.join(ROOT, rel))) {
    urls.push({
      loc: `${SITE}/work/${slug}/`,
      priority: p.flagship ? '0.9' : '0.8',
      changefreq: 'monthly'
    });
  }
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`),
  '</urlset>\n'
].join('\n');

const robots = [
  'User-agent: *',
  'Allow: /',
  'Disallow: /api/',
  'Disallow: /tmp/',
  'Disallow: /tools/',
  'Disallow: /scripts/',
  '',
  `Sitemap: ${SITE}/sitemap.xml`,
  ''
].join('\n');

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots, 'utf8');

// 2. Ensure home.html has canonical, OG, Twitter, preload, JSON-LD Person, and <noscript>
const homePath = path.join(ROOT, 'home.html');
let homeHtml = fs.readFileSync(homePath, 'utf8');
if (!homeHtml.includes('application/ld+json')) {
  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Hii Zi Wei',
    alternateName: 'Skyler Hii Zi Wei',
    jobTitle: 'AI Solutions Engineer',
    url: `${SITE}/home.html`,
    sameAs: [
      'https://www.linkedin.com/in/zi-wei-hii-b651532b0/',
      'https://github.com/sky12ler'
    ],
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Universiti Tunku Abdul Rahman (UTAR)'
    },
    knowsAbout: [
      'AI Solutions Engineering',
      'Multi-Agent AI Systems',
      'Document Intelligence',
      'Cloud Engineering',
      'AWS',
      'Machine Learning',
      'Software Engineering',
      'Workflow Automation'
    ]
  };
  const seoBlock = [
    '<meta name="description" content="Portfolio of Skyler Hii Zi Wei (B.CS Hons, CGPA 3.96) — AI Solutions Engineer, Cloud Engineer and Software Engineer building multi-agent AI, document intelligence, AWS cloud architectures, and workflow systems.">',
    '<title>Skyler Hii Zi Wei · AI Solutions, Cloud &amp; Software Engineer</title>',
    `<link rel="canonical" href="${SITE}/home.html">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="Skyler Hii Zi Wei · AI Solutions, Cloud &amp; Software Engineer">',
    '<meta property="og:description" content="AI Solutions Engineer, Cloud Engineer and Software Engineer — 15 engineering projects across multi-agent AI, document intelligence, AWS cloud, and data systems.">',
    `<meta property="og:url" content="${SITE}/home.html">`,
    `<meta property="og:image" content="${SITE}/assets/project-covers/01-university-workflow-intelligence.png">`,
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="Skyler Hii Zi Wei · AI Solutions, Cloud &amp; Software Engineer">',
    '<meta name="twitter:description" content="AI Solutions Engineer, Cloud Engineer and Software Engineer — multi-agent AI, document intelligence, AWS cloud, and workflow systems.">',
    `<meta name="twitter:image" content="${SITE}/assets/project-covers/01-university-workflow-intelligence.png">`,
    '<link rel="preload" as="image" href="assets/SKYLER_OS_Avatar_Pose_Pack/avatar/poses/neutral.webp" fetchpriority="high">',
    `<script type="application/ld+json">${JSON.stringify(personLd)}</script>`,
    '<noscript><style>.reveal,.about-stagger{opacity:1!important;transform:none!important}html.intro-pending,html.intro-pending body{visibility:visible!important;opacity:1!important;overflow:auto!important}</style></noscript>'
  ].join('');
  homeHtml = homeHtml.replace(/<meta name="description"[^>]*><title>[^<]*<\/title>/, seoBlock);
  fs.writeFileSync(homePath, homeHtml, 'utf8');
}

// 3. Ensure all 15 work/*/index.html pages include analytics.js
let wired = 0;
for (const d of fs.readdirSync(path.join(ROOT, 'work'))) {
  const f = path.join(ROOT, 'work', d, 'index.html');
  if (!fs.existsSync(f)) continue;
  let c = fs.readFileSync(f, 'utf8');
  if (!c.includes('analytics.js')) {
    c = c.replace(
      '<script src="../../js/motion-phase6.js" defer></script>',
      '<script src="../../js/motion-phase6.js" defer></script><script src="../../js/analytics.js" defer></script>'
    );
    fs.writeFileSync(f, c, 'utf8');
    wired++;
  }
}

console.log(`SEO ready: sitemap.xml (${urls.length} URLs), robots.txt, home.html JSON-LD+OG, analytics.js wired on ${wired} work pages`);
