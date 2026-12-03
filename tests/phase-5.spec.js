const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'tmp', 'test-artifacts', 'phase-5');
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
    afterMetrics: {},
    viewports: [],
    zoomChecks: [],
    mobileChecks: {},
    screenshots: []
  };

  try {
    const shot = async (p, name) => {
      const fp = path.join(OUT_DIR, name);
      await p.screenshot({ path: fp });
      report.screenshots.push(fp);
    };

    // 1. Mobile Touch Emulation Suite (320, 375, 390, 430, 768, 844x390 landscape)
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await mCtx.newPage();
    page.on('pageerror', e => report.pageErrors.push(`mobile: ${e.message}`));

    let requests = 0, totalBytes = 0, jsBytes = 0, cssBytes = 0;
    page.on('response', async res => {
      if (!res.url().startsWith(baseUrl)) return;
      requests++;
      try {
        const buf = await res.body();
        totalBytes += buf.length;
        const ct = res.headers()['content-type'] || '';
        if (ct.includes('javascript')) jsBytes += buf.length;
        else if (ct.includes('css')) cssBytes += buf.length;
      } catch (e) {}
    });

    await page.goto(`${baseUrl}/home.html?intro=0`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    report.afterMetrics = { requests, totalKB: +(totalBytes / 1024).toFixed(1), jsKB: +(jsBytes / 1024).toFixed(1), cssKB: +(cssBytes / 1024).toFixed(1) };

    for (const [w, h, label] of [
      [320, 568, '320x568'],
      [375, 667, '375x667'],
      [390, 844, '390x844'],
      [430, 932, '430x932'],
      [768, 1024, '768x1024'],
      [844, 390, '844x390-landscape']
    ]) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(120);
      const darkOv = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      await page.waitForTimeout(100);
      const lightOv = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
      report.viewports.push({ label, darkOverflow: darkOv, lightOverflow: lightOv, pass: darkOv <= 1 && lightOv <= 1 });
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);

    // Dismiss first-visit invite if present so we test clean mobile viewport
    const closeInv = page.locator('.vj-inv-close');
    if (await closeInv.isVisible()) await closeInv.click();

    // Check Mobile Dock + Hire Me FAB -> Quick-Contact Sheet
    report.mobileChecks.dockVisible = await page.locator('.mobile-dock').isVisible();
    report.mobileChecks.hireFabVisible = await page.locator('.p5-hire-fab').isVisible();
    await page.locator('.p5-hire-fab').click();
    await page.waitForTimeout(200);
    report.mobileChecks.hireSheetOpen = await page.locator('#p5-hire-sheet').isVisible();
    report.mobileChecks.hireSheetResumeUpdated = await page.evaluate(() =>
      (document.querySelector('#p5-hire-sheet a[download]')?.getAttribute('href') || '').includes('assets/latest cv/Hii Zi Wei CV.pdf')
    );
    await shot(page, 'p5-mobile-dark-hire-sheet.png');
    await page.locator('.p5-sheet-close').click();
    await page.waitForTimeout(150);

    // Check Capability Snap Carousel dots & Next button
    await page.locator('.p5-snap-nav').scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await page.locator('[data-snap-dir="1"]').click();
    await page.waitForTimeout(200);
    report.mobileChecks.snapDot2Active = await page.locator('.p5-snap-dot').nth(1).evaluate(el => el.classList.contains('is-active'));

    // Check Sticky Project Filters + Adaptive Mini Header on scroll down
    await page.locator('#work').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    report.mobileChecks.miniHeaderActivated = await page.locator('.site-header').evaluate(el => el.classList.contains('is-mini-header'));
    report.mobileChecks.stickyFiltersApplied = await page.locator('#work .filters').evaluate(el => el.classList.contains('p5-sticky-filters'));
    await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    await page.waitForTimeout(200);
    await shot(page, 'p5-mobile-light-sticky-filters.png');
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });

    // Check More menu -> Lightweight Mode toggle
    await page.locator('[data-dock-id="more"]').click();
    await page.waitForTimeout(200);
    await page.locator('[data-lw-toggle]').click();
    await page.waitForTimeout(120);
    report.mobileChecks.lightweightModeOn = await page.evaluate(() => document.documentElement.classList.contains('is-lightweight-mode'));
    await page.mouse.click(10, 10);
    await mCtx.close();

    // 2. Desktop Baseline (1440x900) + Representative Zoom Checks (67%, 100%, 150%, 200%)
    for (const z of [0.67, 1.00, 1.50, 2.00]) {
      const vw = Math.round(1440 / z);
      const vh = Math.round(900 / z);
      const zCtx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: z });
      const zp = await zCtx.newPage();
      zp.on('pageerror', e => report.pageErrors.push(`zoom-${Math.round(z * 100)}: ${e.message}`));
      await zp.goto(`${baseUrl}/home.html?intro=0`, { waitUntil: 'networkidle' });
      await zp.waitForTimeout(300);
      const ok = await zp.evaluate(() => {
        const ov = document.documentElement.scrollWidth - window.innerWidth;
        const n = document.querySelector('.cinema-name')?.getBoundingClientRect();
        const a = document.querySelector('.hero-avatar-main img')?.getBoundingClientRect();
        const overlap = n && a ? !(n.right - 4 <= a.left || a.right - 4 <= n.left || n.bottom - 4 <= a.top || a.bottom - 4 <= n.top) : false;
        return { overflowPx: ov, heroOverlap: overlap };
      });
      report.zoomChecks.push({ zoom: `${Math.round(z * 100)}%`, ...ok, pass: ok.overflowPx <= 1 && !ok.heroOverlap });
      if (z === 1.00) await shot(zp, 'p5-desktop-dark-baseline.png');
      await zCtx.close();
    }

    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
})();
