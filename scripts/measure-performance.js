/**
 * SKYLER — Phase 7 Laboratory Performance & Payload Benchmark
 * Measures homepage (Desktop & Mobile) and 3 representative case studies.
 * Runs 3 passes on homepage to report representative (median) lab metrics.
 * Note: Interaction latency measured here is a LABORATORY proxy, not real-user field INP.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const EDGE = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const label = process.argv[2] || 'baseline';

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
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function measurePage(browser, baseUrl, route, opts) {
  const ctx = await browser.newContext({
    viewport: opts.viewport,
    hasTouch: !!opts.mobile,
    isMobile: !!opts.mobile
  });
  const page = await ctx.newPage();

  await page.addInitScript(() => {
    window.__perf = { lcp: 0, lcpEl: '', cls: 0, longTasksMs: 0 };
    try {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) {
          window.__perf.lcp = Math.round(last.startTime);
          window.__perf.lcpEl = last.element ? `${last.element.tagName.toLowerCase()}.${(last.element.className || '').toString().split(' ')[0]}` : '';
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) window.__perf.cls += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.duration > 50) window.__perf.longTasksMs += (e.duration - 50);
        }
      }).observe({ type: 'longtask', buffered: true });
    } catch {}
  });

  const stats = { requests: 0, failed: 0, jsBytes: 0, cssBytes: 0, imgBytes: 0, fontBytes: 0, totalBytes: 0, consoleErrors: [] };
  page.on('pageerror', err => stats.consoleErrors.push(err.message));
  page.on('response', async res => {
    const u = res.url();
    if (!u.startsWith(baseUrl)) return;
    stats.requests++;
    if (res.status() >= 400) stats.failed++;
    try {
      const buf = await res.body();
      stats.totalBytes += buf.length;
      if (/\.js(\?|$)/i.test(u)) stats.jsBytes += buf.length;
      else if (/\.css(\?|$)/i.test(u)) stats.cssBytes += buf.length;
      else if (/\.(png|jpe?g|webp|avif|svg|gif)(\?|$)/i.test(u)) stats.imgBytes += buf.length;
      else if (/\.(woff2?|ttf|otf)(\?|$)/i.test(u)) stats.fontBytes += buf.length;
    } catch {}
  });

  await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Measure a synthetic laboratory interaction latency (filter click or button click)
  let labInteractionMs = null;
  if (route.includes('home.html')) {
    labInteractionMs = await page.evaluate(() => new Promise(resolve => {
      const btn = document.querySelector('#work .filters button[data-filter="ai"]');
      if (!btn) return resolve(null);
      const t0 = performance.now();
      btn.click();
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(Math.round(performance.now() - t0))));
    }));
  }

  const perf = await page.evaluate(() => ({
    lcp: window.__perf.lcp,
    lcpEl: window.__perf.lcpEl,
    cls: Number(window.__perf.cls.toFixed(4)),
    tbtLabMs: Math.round(window.__perf.longTasksMs)
  }));

  await ctx.close();
  return {
    route,
    profile: opts.mobile ? 'mobile-390' : 'desktop-1440',
    requests: stats.requests,
    failed: stats.failed,
    jsKB: Number((stats.jsBytes / 1024).toFixed(1)),
    cssKB: Number((stats.cssBytes / 1024).toFixed(1)),
    imgKB: Number((stats.imgBytes / 1024).toFixed(1)),
    fontKB: Number((stats.fontBytes / 1024).toFixed(1)),
    totalKB: Number((stats.totalBytes / 1024).toFixed(1)),
    lcpMs: perf.lcp,
    lcpEl: perf.lcpEl,
    cls: perf.cls,
    tbtLabMs: perf.tbtLabMs,
    labInteractionMs,
    consoleErrors: stats.consoleErrors.length
  };
}

function medianRun(runs) {
  const sorted = [...runs].sort((a, b) => a.lcpMs - b.lcpMs);
  return sorted[Math.floor(sorted.length / 2)];
}

(async () => {
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  try {
    const deskRuns = [];
    const mobRuns = [];
    for (let i = 0; i < 3; i++) {
      deskRuns.push(await measurePage(browser, baseUrl, '/home.html?intro=0', { viewport: { width: 1440, height: 900 }, mobile: false }));
      mobRuns.push(await measurePage(browser, baseUrl, '/home.html?intro=0', { viewport: { width: 390, height: 844 }, mobile: true }));
    }
    const cases = [
      await measurePage(browser, baseUrl, '/work/vericargo/index.html', { viewport: { width: 390, height: 844 }, mobile: true }),
      await measurePage(browser, baseUrl, '/work/university-workflow-intelligence/index.html', { viewport: { width: 390, height: 844 }, mobile: true }),
      await measurePage(browser, baseUrl, '/work/aquashift/index.html', { viewport: { width: 390, height: 844 }, mobile: true })
    ];

    const report = {
      label,
      timestamp: new Date().toISOString(),
      homeDesktopMedian: medianRun(deskRuns),
      homeMobileMedian: medianRun(mobRuns),
      caseStudiesMobile: cases
    };
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
})();
