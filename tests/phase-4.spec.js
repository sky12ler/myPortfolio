const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'tmp', 'test-artifacts', 'phase-4');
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
    checks: {},
    responsive: [],
    screenshots: []
  };

  try {
    const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await dCtx.newPage();
    page.on('pageerror', e => report.pageErrors.push(`desktop: ${e.message}`));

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
    await page.waitForTimeout(450);
    report.afterMetrics = { requests, totalKB: +(totalBytes / 1024).toFixed(1), jsKB: +(jsBytes / 1024).toFixed(1), cssKB: +(cssBytes / 1024).toFixed(1) };

    const shot = async (p, name) => {
      const fp = path.join(OUT_DIR, name);
      await p.screenshot({ path: fp });
      report.screenshots.push(fp);
    };

    // 1. Bidirectional Skill Constellation + Depth Labels
    await page.locator('.skill-constellation').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.locator('#p4-constellation-project').selectOption('vericargo');
    await page.waitForTimeout(200);
    report.checks.bidirectionalVeriCargo = {
      litStars: await page.locator('.sc-star.is-proj-lit').count(),
      inspectorName: await page.locator('[data-sc-name]').innerText(),
      archLinkPresent: await page.locator('.sc-proj-link[href*="vericargo"]').isVisible(),
      depthLabelsCount: await page.locator('.p4-depth-tag').count()
    };
    await shot(page, 'p4-desktop-dark-constellation-project.png');

    // 2. Jabil Interactive Terminal + Day in the Life
    await page.locator('#experience').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.locator('[data-p4-term-toggle]').click();
    await page.waitForTimeout(150);
    await page.locator('[data-p4-cmd="ls"]').click();
    await page.locator('[data-p4-cmd="cat experience.log"]').click();
    await page.locator('.p4-term-input').fill('rm -rf /');
    await page.locator('.p4-term-run').click();
    await page.waitForTimeout(150);
    const termOut = await page.locator('.p4-term-out').innerText();
    report.checks.jabilTerminal = {
      lsWorked: termOut.includes('experience.log'),
      catWorked: termOut.includes('Jabil Global Business Services'),
      unsafeCmdBlocked: termOut.includes('command not supported'),
      dayStripPresent: await page.locator('.p4-day-strip').isVisible()
    };
    await shot(page, 'p4-desktop-dark-terminal.png');
    await page.locator('[data-p4-cmd="exit"]').click();
    await page.waitForTimeout(120);
    report.checks.terminalExitRestoredWorkstation = await page.locator('.ws-pane-copy').isVisible();

    // 3. Leadership Impact + Dismissal Still Works
    await page.locator('#leadership').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    report.checks.leadershipImpactPills = await page.locator('.p4-impact-pill').count();
    await page.locator('#leadership .leadership-card').first().click({ force: true });
    await page.waitForTimeout(120);
    await page.locator('.lg-close-btn').click();
    report.checks.leadershipClosesCleanly = await page.evaluate(() => window.SKY.leadership.getState().view === 'closed');

    // 4. Achievement Medals & Summary + Credential Passport Progress Persistence
    await page.locator('#achievements').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    report.checks.achievements = {
      summaryVisible: await page.locator('.p4-ach-summary').isVisible(),
      goldMedals: await page.locator('.p4-medal-badge.is-gold').count(),
      silverMedals: await page.locator('.p4-medal-badge.is-silver').count(),
      blueMedals: await page.locator('.p4-medal-badge.is-blue').count()
    };

    await page.locator('.cred-passport').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.locator('.cp-stamp').nth(0).click();
    await page.locator('.cp-stamp').nth(0).click(); // duplicate click must not double-count
    await page.locator('.cp-stamp').nth(1).click();
    report.checks.passportProgress = await page.locator('[data-cred-count]').innerText();
    await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    await page.waitForTimeout(200);
    await shot(page, 'p4-desktop-light-passport-progress.png');

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    report.checks.passportPersistedAfterReload = await page.locator('[data-cred-count]').innerText();
    await dCtx.close();

    // 5. Mobile (375, 390, 768, 1440 Dark & Light) + Mobile Terminal Screenshot
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const mPage = await mCtx.newPage();
    mPage.on('pageerror', e => report.pageErrors.push(`mobile: ${e.message}`));
    await mPage.goto(`${baseUrl}/home.html?intro=0`, { waitUntil: 'networkidle' });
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
    await mPage.locator('#experience').scrollIntoViewIfNeeded();
    await mPage.locator('[data-p4-term-toggle]').click();
    await mPage.locator('[data-p4-cmd="help"]').click();
    await mPage.waitForTimeout(200);
    await shot(mPage, 'p4-mobile-dark-terminal.png');
    await mCtx.close();

    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
})();
