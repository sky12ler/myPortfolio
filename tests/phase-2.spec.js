const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'tmp', 'test-artifacts', 'phase-2');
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
    responsive: [],
    checks: {},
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

    const t0 = Date.now();
    await page.goto(`${baseUrl}/home.html?intro=0`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);
    report.afterMetrics = {
      requests,
      totalKB: +(totalBytes / 1024).toFixed(1),
      jsKB: +(jsBytes / 1024).toFixed(1),
      cssKB: +(cssBytes / 1024).toFixed(1),
      loadMs: Date.now() - t0
    };

    const shot = async (p, name) => {
      const fp = path.join(OUT_DIR, name);
      await p.screenshot({ path: fp });
      report.screenshots.push(fp);
    };

    // 1. Oreny (Dark) & Bluey (Light) identity
    report.checks.darkOrenyTag = await page.evaluate(() => /Oreny/i.test(document.querySelector('.sky-mascot-companion.is-hero')?.innerText || ''));

    // 2. Idle sleep + Scroll wake
    await page.evaluate(() => window.SKY.mascot._triggerIdleNowForTest());
    await page.waitForTimeout(100);
    report.checks.idleEnteredSleeping = await page.evaluate(() => document.documentElement.classList.contains('mascot-is-sleeping'));
    await page.evaluate(() => window.scrollBy(0, 120));
    await page.waitForTimeout(120);
    report.checks.scrollWokeCat = await page.evaluate(() => !document.documentElement.classList.contains('mascot-is-sleeping'));
    await page.evaluate(() => window.scrollTo(0, 0));

    // 3. Five deliberate taps -> Easter egg celebration & Ask Skyler stays CLOSED
    const heroBtn = page.locator('.sky-mascot-companion.is-hero .sky-mascot-btn');
    for (let i = 0; i < 5; i++) await heroBtn.click();
    await page.waitForTimeout(150);
    report.checks.fiveTapCelebrating = await page.evaluate(() => window.SKY.mascot.getPhase2State().state === 'celebrating');
    report.checks.pettingDidNotOpenAskSkyler = await page.evaluate(() => {
      const p = document.getElementById('ask-skyler-panel');
      return !p || p.hidden;
    });

    // 4. Safe "meow" keyboard Easter egg
    await page.keyboard.type('meow');
    await page.waitForTimeout(150);
    report.checks.meowEasterEggToast = await page.locator('.p1-toast').innerText();

    // 5. Sound OFF by default + Toggle in Adventure Map
    report.checks.soundDefaultOff = await page.evaluate(() => window.SKY.mascot.isSoundEnabled() === false);
    await page.locator('.map-trigger-btn').click();
    await page.waitForTimeout(200);
    await page.locator('#adventure-map-dialog [data-sound-toggle]').click();
    await page.waitForTimeout(120);
    report.checks.soundToggledOn = await page.evaluate(() => window.SKY.mascot.isSoundEnabled() === true);
    await shot(page, 'p2-desktop-dark-map-progress.png');
    await page.locator('#adventure-map-dialog .am-close').click();

    // 6. Paw Print Hunt: 8 locations, no double-count, persistence after reload, reward at 8/8
    report.checks.pawCountInDom = await page.locator('.p2-paw-token').count();
    await page.locator('[data-paw-id="paw-sky"]').click();
    await page.locator('[data-paw-id="paw-sky"]').click(); // duplicate click must not double-count
    report.checks.noDoubleCount = await page.evaluate(() => window.SKY.explorerProgress.getFound().length === 1);

    // Reload and verify persistence
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    report.checks.pawPersistedAfterReload = await page.evaluate(() => window.SKY.explorerProgress.getFound().length === 1);

    // Collect remaining 7 paws -> verify Reward modal opens at 8/8
    await page.evaluate(() => {
      ['paw-cafe', 'paw-work', 'paw-lab', 'paw-study', 'paw-gallery', 'paw-trail', 'paw-academy'].forEach(id => window.SKY.explorerProgress.collect(id));
    });
    await page.waitForTimeout(450);
    report.checks.rewardModalOpenedAt8 = await page.evaluate(() => !!document.getElementById('p2-explorer-reward')?.open);
    await shot(page, 'p2-desktop-dark-reward.png');
    await page.locator('[data-reward-close]').click();

    // Light Mode Bluey check
    await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; window.scrollTo(0, 0); });
    await page.waitForTimeout(350);
    report.checks.lightBlueyTag = await page.evaluate(() => /Bluey/i.test(document.querySelector('.sky-mascot-companion.is-hero')?.innerText || ''));
    await shot(page, 'p2-desktop-light-hero.png');

    // Feature flags disabled check
    await page.goto(`${baseUrl}/home.html?intro=0&flags=explorerProgress:0,mascotSound:0`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    report.checks.flagsDisablePaws = (await page.locator('.p2-paw-token').count()) === 0;
    await dCtx.close();

    // 7. Mobile (375, 390, 768, 1440) Dark & Light overflow + Mobile screenshot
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
    await mPage.waitForTimeout(200);
    await mPage.locator('[data-paw-id="paw-sky"]').click();
    await mPage.waitForTimeout(200);
    await shot(mPage, 'p2-mobile-dark-paw-found.png');
    await mCtx.close();

    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
})();
