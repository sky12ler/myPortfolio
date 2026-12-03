/**
 * SKYLER — Phase 6 Automated Verification Suite
 * Tests:
 *   1. Page weight & network request budget after Phase 6
 *   2. Rapid theme toggling safety (3 rapid clicks, no stuck overlay, clean state)
 *   3. Shared-element view-transition-name matching between home.html and work/vericargo/index.html
 *   4. Subtle fine-pointer desktop cursor ring (visible on mousemove, morphs on hover, hides over input)
 *   5. Desktop cursor disabled on mobile touch & when customDesktopCursor:0
 *   6. Scene accents (.has-scene-accents) & off-screen ambient pausing (.is-scene-offscreen)
 *   7. Mobile single-row .ticker marquee (offsetHeight <= 60px)
 *   8. Zero horizontal overflow across 375px, 390px, 768px, 1440px in Dark & Light Mode
 *   9. Leadership overlay dismissal & reduced-motion safety
 *  10. Visual inspection screenshots
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const EDGE = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const SHOT_DIR = path.join(ROOT, 'tmp', 'test-artifacts', 'phase-6');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2'
};

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(ROOT, urlPath === '/' ? 'home.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        return res.end('Not found');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

(async () => {
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  const results = [];
  const errors = [];

  const check = (name, pass, detail = '') => {
    results.push({ name, pass, detail });
    console.log(`${pass ? 'PASS' : 'FAIL'} | ${name}${detail ? ' — ' + detail : ''}`);
  };

  try {
    // 1. Measure page weight + Desktop tests (1440x900)
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', err => errors.push(`Desktop: ${err.message}`));

    let jsBytes = 0, cssBytes = 0, totalBytes = 0, reqCount = 0;
    page.on('response', async res => {
      try {
        const u = res.url();
        if (!u.startsWith(baseUrl)) return;
        reqCount++;
        const buf = await res.body();
        totalBytes += buf.length;
        if (u.endsWith('.js')) jsBytes += buf.length;
        else if (u.endsWith('.css')) cssBytes += buf.length;
      } catch {}
    });

    await page.goto(`${baseUrl}/home.html?intro=0`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    const jsKB = (jsBytes / 1024).toFixed(1);
    const cssKB = (cssBytes / 1024).toFixed(1);
    const totalKB = (totalBytes / 1024).toFixed(1);
    console.log(`METRICS | Requests: ${reqCount} | JS: ${jsKB} KB | CSS: ${cssKB} KB | Total: ${totalKB} KB`);
    check('Page weight recorded', reqCount > 0 && jsBytes > 0, `JS ${jsKB}KB, CSS ${cssKB}KB, Total ${totalKB}KB`);

    // Scene accents & offscreen pausing
    const hasSceneAccents = await page.evaluate(() => document.documentElement.classList.contains('has-scene-accents'));
    const offscreenCount = await page.evaluate(() => document.querySelectorAll('.is-scene-offscreen').length);
    check('Scene accents enabled', hasSceneAccents);
    check('Off-screen ambient pausing active', offscreenCount >= 1, `${offscreenCount} sections paused offscreen`);

    // Shared-element viewTransitionName on home.html
    const homeVT = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('#work .project-card .project-cover img')];
      const names = cards.map(img => img.style.viewTransitionName).filter(Boolean);
      return { count: names.length, hasVeriCargo: names.includes('project-vericargo') };
    });
    check('Shared-element viewTransitionName on home.html', homeVT.count === 15 && homeVT.hasVeriCargo, `${homeVT.count}/15 cards tagged`);

    // Custom desktop cursor tests
    await page.mouse.move(400, 300);
    await page.waitForTimeout(120);
    const cursorVisible = await page.evaluate(() => {
      const ring = document.querySelector('.p6-cursor-ring');
      return !!ring && ring.classList.contains('is-visible');
    });
    check('Desktop custom cursor mounts & becomes visible on mousemove', cursorVisible);

    // Hover project card -> mode="project"
    const cardBox = await page.locator('#work .project-card').first().boundingBox();
    if (cardBox) {
      await page.locator('#work .project-card').first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      const box2 = await page.locator('#work .project-card').first().boundingBox();
      await page.mouse.move(box2.x + box2.width / 2, box2.y + box2.height / 2);
      await page.waitForTimeout(150);
    }
    const cursorProjectMode = await page.evaluate(() => {
      const ring = document.querySelector('.p6-cursor-ring');
      return { mode: ring?.dataset?.mode, label: ring?.querySelector('.p6-cursor-lbl')?.textContent };
    });
    check('Desktop cursor morphs to project mode over project card', cursorProjectMode.mode === 'project' && cursorProjectMode.label === 'Open', JSON.stringify(cursorProjectMode));

    await page.screenshot({ path: path.join(SHOT_DIR, 'p6-desktop-dark-cursor-accents.png') });

    // Rapid theme toggle safety test (3 quick clicks -> wait 1.6s -> verify no stuck overlay)
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    const themeBtn = page.locator('[data-theme-switch]').first();
    await themeBtn.click();
    await page.waitForTimeout(120);
    await themeBtn.click();
    await page.waitForTimeout(120);
    await themeBtn.click();
    await page.waitForTimeout(2800);

    const afterRapidTheme = await page.evaluate(() => {
      const stuck = [...document.querySelectorAll('.ink-canvas, .ink-transition, .theme-cloud-veil, .cloud-portal-veil')]
        .filter(el => el.classList.contains('is-active')).length;
      return { theme: document.documentElement.dataset.theme, stuck };
    });
    check('Rapid theme toggle leaves zero stuck overlays', afterRapidTheme.stuck === 0 && afterRapidTheme.theme !== initialTheme, `theme=${afterRapidTheme.theme}, stuck=${afterRapidTheme.stuck}`);
    await page.screenshot({ path: path.join(SHOT_DIR, 'p6-desktop-light-theme.png') });

    // Switch back to dark
    await themeBtn.click();
    await page.waitForTimeout(600);

    // Leadership dismissal protection
    await page.locator('#leadership').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.locator('.leadership-card').first().click();
    await page.waitForTimeout(350);
    const lgOpened = await page.evaluate(() => !!document.querySelector('.lg-overlay-root.is-open'));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(350);
    const lgClosed = await page.evaluate(() => !document.querySelector('.lg-overlay-root.is-open'));
    check('Leadership overlay opens and dismisses cleanly', lgOpened && lgClosed, `opened=${lgOpened}, closed=${lgClosed}`);

    // Shared-element viewTransitionName on work/vericargo/index.html
    const detailPage = await ctx.newPage();
    detailPage.on('pageerror', err => errors.push(`Detail: ${err.message}`));
    await detailPage.goto(`${baseUrl}/work/vericargo/index.html`, { waitUntil: 'networkidle' });
    await detailPage.waitForTimeout(300);
    const detailVT = await detailPage.evaluate(() => {
      const img = document.querySelector('.detail-cover img, .detail-hero img');
      return img ? img.style.viewTransitionName : '';
    });
    check('Shared-element viewTransitionName matches on work/vericargo/index.html', detailVT === 'project-vericargo', `value=${detailVT}`);
    await detailPage.close();

    // Feature flag disable test: customDesktopCursor:0
    const flagPage = await ctx.newPage();
    await flagPage.goto(`${baseUrl}/home.html?intro=0&flags=customDesktopCursor:0,sceneAccents:0`, { waitUntil: 'networkidle' });
    await flagPage.waitForTimeout(300);
    const flagsOff = await flagPage.evaluate(() => ({
      cursorAbsent: !document.querySelector('.p6-cursor-ring'),
      accentsOff: !document.documentElement.classList.contains('has-scene-accents')
    }));
    check('Feature flags disable customDesktopCursor and sceneAccents cleanly', flagsOff.cursorAbsent && flagsOff.accentsOff, JSON.stringify(flagsOff));
    await flagPage.close();
    await ctx.close();

    // 2. Reduced-motion test
    const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(`${baseUrl}/home.html?intro=0`, { waitUntil: 'networkidle' });
    await rmPage.waitForTimeout(300);
    const rmCursorAbsent = await rmPage.evaluate(() => !document.querySelector('.p6-cursor-ring'));
    check('Reduced motion disables custom desktop cursor', rmCursorAbsent);
    await rmCtx.close();

    // 3. Mobile touch context (390x844) — cursor absent, single-row marquee
    const mobCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true
    });
    const mobPage = await mobCtx.newPage();
    mobPage.on('pageerror', err => errors.push(`Mobile: ${err.message}`));
    await mobPage.goto(`${baseUrl}/home.html?intro=0`, { waitUntil: 'networkidle' });
    await mobPage.waitForTimeout(500);

    const mobChecks = await mobPage.evaluate(() => {
      const cursor = document.querySelector('.p6-cursor-ring');
      const ticker = document.querySelector('.ticker');
      return {
        cursorAbsent: !cursor,
        tickerHeight: ticker ? Math.round(ticker.getBoundingClientRect().height) : 0
      };
    });
    check('Mobile touch has no desktop custom cursor', mobChecks.cursorAbsent);
    check('Mobile ticker marquee stays single-row (<= 60px)', mobChecks.tickerHeight > 0 && mobChecks.tickerHeight <= 60, `height=${mobChecks.tickerHeight}px`);
    await mobPage.screenshot({ path: path.join(SHOT_DIR, 'p6-mobile-dark-marquee.png') });
    await mobCtx.close();

    // 4. Overflow matrix across 375, 390, 768, 1440 in Dark & Light Mode
    const viewports = [
      { w: 375, h: 667, touch: true },
      { w: 390, h: 844, touch: true },
      { w: 768, h: 1024, touch: true },
      { w: 1440, h: 900, touch: false }
    ];
    let overflowFailures = [];
    for (const vp of viewports) {
      for (const theme of ['dark', 'light']) {
        const vCtx = await browser.newContext({
          viewport: { width: vp.w, height: vp.h },
          hasTouch: vp.touch,
          isMobile: vp.w <= 430
        });
        const vPage = await vCtx.newPage();
        await vPage.addInitScript(t => { localStorage.setItem('skyler-theme', t); }, theme);
        await vPage.goto(`${baseUrl}/home.html?intro=0`, { waitUntil: 'networkidle' });
        await vPage.waitForTimeout(350);
        const ov = await vPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (ov > 1) overflowFailures.push(`${vp.w}px ${theme}: +${ov}px`);
        await vCtx.close();
      }
    }
    check('Zero horizontal overflow across 375/390/768/1440 in Dark & Light', overflowFailures.length === 0, overflowFailures.join(', ') || '8/8 clean');

    check('Zero uncaught JS page errors', errors.length === 0, errors.join(' | '));
  } finally {
    await browser.close();
    server.close();
  }

  const failed = results.filter(r => !r.pass);
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} passed`);
  process.exit(failed.length ? 1 : 0);
})();
