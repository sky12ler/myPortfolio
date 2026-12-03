/**
 * SKYLER — Phase 7 Image Asset Optimiser
 * Converts heavy PNGs (hero profile portrait, 15 project covers, credential badges)
 * into crisp, appropriately sized WebP variants while RETAINING all original PNG files.
 * Uses Chromium's native WebP encoder via playwright-core (zero external native binaries).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const EDGE = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

const TARGETS = [
  { src: 'img/profile.png', maxW: 900, quality: 0.88 },
  { src: 'img/HII ZI WEI_AI_AWARE_BADGE.png', maxW: 1000, quality: 0.86 },
  { src: 'img/HII ZI WEI_AI_APPRECIATE_BADGE.png', maxW: 1000, quality: 0.86 }
];

// Add all 15 project covers
const coverDir = path.join(ROOT, 'assets', 'project-covers');
if (fs.existsSync(coverDir)) {
  for (const f of fs.readdirSync(coverDir)) {
    if (f.toLowerCase().endsWith('.png')) {
      TARGETS.push({ src: `assets/project-covers/${f}`, maxW: 1200, quality: 0.85 });
    }
  }
}

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const filePath = path.join(ROOT, urlPath);
      if (!fs.existsSync(filePath)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': 'image/png', 'Access-Control-Allow-Origin': '*' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` }));
  });
}

(async () => {
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  const page = await browser.newPage();
  let totalBefore = 0;
  let totalAfter = 0;
  const rows = [];

  try {
    await page.setContent('<!doctype html><html><body><canvas id="c"></canvas></body></html>');
    for (const item of TARGETS) {
      const absSrc = path.join(ROOT, item.src);
      if (!fs.existsSync(absSrc)) continue;
      const absDst = absSrc.replace(/\.png$/i, '.webp');
      const beforeBytes = fs.statSync(absSrc).size;
      totalBefore += beforeBytes;

      const dataUrl = await page.evaluate(async ({ url, maxW, quality }) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
        const scale = img.naturalWidth > maxW ? (maxW / img.naturalWidth) : 1;
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const canvas = document.getElementById('c');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        return canvas.toDataURL('image/webp', quality);
      }, { url: `${baseUrl}/${encodeURI(item.src)}`, maxW: item.maxW, quality: item.quality });

      const base64 = dataUrl.split(',')[1];
      const buf = Buffer.from(base64, 'base64');
      fs.writeFileSync(absDst, buf);
      const afterBytes = buf.length;
      totalAfter += afterBytes;

      const pct = (((beforeBytes - afterBytes) / beforeBytes) * 100).toFixed(1);
      rows.push({
        file: item.src,
        beforeKB: Number((beforeBytes / 1024).toFixed(1)),
        afterKB: Number((afterBytes / 1024).toFixed(1)),
        savedPct: `${pct}%`
      });
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log(JSON.stringify({
    converted: rows.length,
    totalBeforeKB: Number((totalBefore / 1024).toFixed(1)),
    totalAfterKB: Number((totalAfter / 1024).toFixed(1)),
    totalSavedKB: Number(((totalBefore - totalAfter) / 1024).toFixed(1)),
    totalSavedPct: `${(((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1)}%`,
    files: rows
  }, null, 2));
})();
