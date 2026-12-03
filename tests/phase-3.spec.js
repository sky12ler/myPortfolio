const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'tmp', 'test-artifacts', 'phase-3');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(ROOT, cleanUrl === '/' ? 'home.html' : cleanUrl);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
      if (!fs.existsSync(filePath)) { res.writeHead(404); res.end('Not Found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

(async () => {
  const { server, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    headless: true
  });

  const report = {
    pageErrors: [],
    vericargoMetrics: {},
    demos: {},
    caseStudyChecks: {},
    responsive: [],
    screenshots: []
  };

  try {
    const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await dCtx.newPage();
    page.on('pageerror', e => { console.error('PAGEERROR:', e.message); report.pageErrors.push(`desktop: ${e.message}`); });

    const shot = async (p, name) => {
      const fp = path.join(OUT_DIR, name);
      await p.screenshot({ path: fp });
      report.screenshots.push(fp);
    };

    // 1. VeriCargo (Desktop Dark + Light) — Metrics, Evidence, 5-Chapter Story, Demo, Share, Reading Progress, Static OG
    let vcReqs = 0, vcBytes = 0;
    page.on('response', async res => {
      if (!res.url().startsWith(baseUrl)) return;
      vcReqs++;
      try { vcBytes += (await res.body()).length; } catch (e) {}
    });

    await page.goto(`${baseUrl}/work/vericargo/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);
    report.vericargoMetrics = { requests: vcReqs, totalKB: +(vcBytes / 1024).toFixed(1) };

    report.caseStudyChecks = await page.evaluate(() => ({
      ogTitle: document.querySelector('meta[property="og:title"]')?.content,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      metricsCount: document.querySelectorAll('.p3-metric-card').length,
      evidenceLabels: [...document.querySelectorAll('.p3-ev-badge')].map(e => e.textContent.trim()),
      chapters: [...document.querySelectorAll('.dn-tab')].map(e => e.textContent.trim()),
      techChipsCount: document.querySelectorAll('.p3-tech-chip').length,
      prevNextThumbnails: document.querySelectorAll('.p3-pn-card img').length
    }));

    // Test VeriCargo Demo
    await page.locator('#p3-demo').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.locator('[data-vc="verify"]').click();
    await page.waitForTimeout(150);
    await page.locator('[data-vc="flag"]').click();
    await page.waitForTimeout(150);
    report.demos.vericargo = {
      mismatchRows: await page.locator('.vc-row.is-mismatch').count(),
      humanDecisionShown: await page.locator('#p3-demo .demo-readout').isVisible(),
      readingProgressPct: await page.evaluate(() => parseFloat(document.querySelector('[data-p3-fill]')?.style.width || '0'))
    };
    await shot(page, 'p3-desktop-dark-vericargo-demo.png');

    await page.locator('[data-vc="reset"]').click();
    report.demos.vericargoReset = (await page.locator('.vc-row.is-mismatch').count()) === 0;

    // 2. University Workflow Intelligence Demo (OCR only on Document-Image)
    await page.goto(`${baseUrl}/work/university-workflow-intelligence/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await page.locator('#p3-demo').scrollIntoViewIfNeeded();
    await page.locator('[data-case="1"]').click(); // Finance
    const financeHasOcr = /OCR Preprocessing/i.test(await page.locator('#p3-demo .demo-steps-row').innerText());
    await page.locator('[data-case="5"]').click(); // Document-Image
    await page.locator('[data-act="next"]').click();
    const docImageHasOcr = /OCR Preprocessing/i.test(await page.locator('#p3-demo .demo-steps-row').innerText());
    report.demos.universityWorkflow = { financeHasOcr, docImageHasOcr, metricsCount: await page.locator('.p3-metric-card').count() };
    await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    await page.waitForTimeout(200);
    await shot(page, 'p3-desktop-light-fyp-demo.png');
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });

    // 3. AquaShift Demo (8 sites + slider update + reset)
    await page.goto(`${baseUrl}/work/aquashift/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    await page.locator('#p3-demo').scrollIntoViewIfNeeded();
    await page.locator('input[data-aq="stress"]').fill('90');
    await page.locator('input[data-aq="stress"]').dispatchEvent('input');
    await page.locator('input[data-aq="supply"]').fill('20');
    await page.locator('input[data-aq="supply"]').dispatchEvent('input');
    report.demos.aquashiftHighStressAction = await page.locator('.aq-outputs .is-action strong').innerText();

    // 4. Giftos AWS Demo
    await page.goto(`${baseUrl}/work/giftos-ecommerce-platform/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    await page.locator('[data-gact="next"]').click();
    report.demos.giftosHop2 = await page.locator('#p3-demo .demo-readout strong').innerText();

    // 5. AMD Hybrid AI Agent Demo
    await page.goto(`${baseUrl}/work/amd-hybrid-ai-agent/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    const localTag = await page.locator('#p3-demo .demo-route-tag').innerText();
    await page.locator('[data-atask="4"]').click();
    const cloudTag = await page.locator('#p3-demo .demo-route-tag').innerText();
    report.demos.amdHybrid = { localTag, cloudTag };

    // 6. Non-demo project (confirm lazy demo script NOT loaded)
    await page.goto(`${baseUrl}/work/nypd-crime-pattern-analysis/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    report.demos.nonDemoLazySkipped = (await page.locator('script[src*="project-demos.js"]').count()) === 0;
    await dCtx.close();

    // 7. Mobile Responsive Suite (375, 390, 768, 1440 Dark & Light) on VeriCargo
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const mPage = await mCtx.newPage();
    mPage.on('pageerror', e => report.pageErrors.push(`mobile: ${e.message}`));
    await mPage.goto(`${baseUrl}/work/vericargo/index.html`, { waitUntil: 'networkidle' });
    await mPage.waitForTimeout(400);

    for (const w of [375, 390, 768, 1440]) {
      await mPage.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
      await mPage.waitForTimeout(110);
      const darkOv = await mPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      await mPage.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      await mPage.waitForTimeout(100);
      const lightOv = await mPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      await mPage.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
      report.responsive.push({ width: w, darkOverflow: darkOv, lightOverflow: lightOv, pass: darkOv <= 1 && lightOv <= 1 });
    }

    await mPage.setViewportSize({ width: 390, height: 844 });
    await mPage.locator('#p3-demo').scrollIntoViewIfNeeded();
    await mPage.locator('[data-vc="verify"]').click();
    await mPage.waitForTimeout(200);
    await shot(mPage, 'p3-mobile-dark-vericargo-demo.png');
    await mCtx.close();

    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
})();
