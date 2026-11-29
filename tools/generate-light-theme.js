#!/usr/bin/env node
/*
 * SKYLER light-theme generator
 * -----------------------------------------------------------------------------
 * The existing stylesheets hard-code their dark palette (#0b1017, #151c25 …) in
 * hundreds of declarations. Rather than rewriting the dark theme (which is the
 * visual baseline and must stay untouched), this script reads the original CSS
 * and emits *only colour-bearing declarations* re-mapped to the "Editorial
 * Engineering" light palette, scoped under html[data-theme="light"].
 *
 * Usage:  node tools/generate-light-theme.js
 * Output: css/theme-light.generated.css   (do not edit by hand – re-run instead)
 * Hand-tuned refinements live in css/enhancements.css, which loads afterwards.
 *
 * Mapping rules (by property role, not just by colour):
 *   text   (color, fill, -webkit-text-fill-color, caret-color)
 *            light neutrals  -> deep charcoal      (#17222E family)
 *            mid neutrals    -> secondary slate    (#52606D family)
 *            dark neutrals   -> unchanged          (dark labels on yellow / paper)
 *            signal yellow   -> refined gold ink   (#8A5D00, AA on ivory)
 *            cyan / blue     -> deep cyan          (#136F94)
 *   surface (background*, box-shadow …)
 *            dark neutrals   -> ivory / white surfaces, alpha preserved
 *            black shadows   -> soft warm shadows
 *            white veils     -> charcoal veils (same alpha)
 *   line   (border*, outline*)
 *            dark neutrals   -> #D1CDC2 family
 *            white-alpha     -> charcoal-alpha
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SOURCES = ['css/style.css', 'css/leadership.css', 'work/project-detail.css'];
const OUT = path.join(ROOT, 'css/theme-light.generated.css');
const SCOPE = 'html[data-theme="light"]';

const COLOR_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b|var\(--(?:signal|blue|text|muted|ink|panel2?|line|paper)\)/g;

function parseHex(h) {
  h = h.slice(1);
  if (h.length <= 4) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return { r: n >> 16 & 255, g: n >> 8 & 255, b: n & 255, a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 };
}
function parse(c) {
  if (c === 'white') return { r: 255, g: 255, b: 255, a: 1 };
  if (c === 'black') return { r: 0, g: 0, b: 0, a: 1 };
  if (c[0] === '#') return parseHex(c);
  const p = c.match(/[\d.]+%?/g).map(Number.parseFloat);
  return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
}
const hex2 = v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
function fmt({ r, g, b, a }) { return '#' + hex2(r) + hex2(g) + hex2(b) + (a < 0.999 ? hex2(a * 255) : ''); }
function mix(a, b, t) { return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t, a: a.a }; }
function lum({ r, g, b }) { return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }
// chroma (0..1) rather than HSV saturation: dark navy tones (#0b1017) must count as neutral
function sat({ r, g, b }) { return (Math.max(r, g, b) - Math.min(r, g, b)) / 255; }
function hue({ r, g, b }) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360;
}
const P = {
  bg: parseHex('#F2EFE6'), bg2: parseHex('#E9E6DC'), surface: parseHex('#FFFFFF'),
  text: parseHex('#17222E'), text2: parseHex('#52606D'), line: parseHex('#D1CDC2'),
  gold: parseHex('#8A5D00'), cyan: parseHex('#136F94'), coral: parseHex('#B8432C'), lime: parseHex('#4F7A00'),
  shadow: parseHex('#5a4a2a'), charcoal: parseHex('#17222E')
};
const isYellow = c => sat(c) > 0.45 && hue(c) > 35 && hue(c) < 60 && lum(c) > 0.55;
const isBlue = c => sat(c) > 0.3 && hue(c) > 185 && hue(c) < 245;
const isCoral = c => sat(c) > 0.4 && (hue(c) < 20 || hue(c) > 340);
const isLime = c => sat(c) > 0.4 && hue(c) >= 60 && hue(c) < 110;

function mapColor(raw, role, prop) {
  if (raw.startsWith('var(')) {
    const name = raw.slice(6, -1);
    if (role === 'text') return { signal: 'var(--accent-ink)', blue: 'var(--cyan-ink)', text: 'var(--text)', muted: 'var(--muted)', ink: 'var(--surface-text-on-signal)', paper: 'var(--paper-text)' }[name] || raw;
    if (role === 'surface' && name === 'ink') return 'var(--ink)';
    return raw;
  }
  const c = parse(raw), L = lum(c), a = c.a;
  const neutral = sat(c) < 0.2;
  if (role === 'text') {
    if (isYellow(c)) return fmt({ ...P.gold, a });
    if (isBlue(c)) return fmt({ ...P.cyan, a });
    if (isCoral(c)) return fmt({ ...P.coral, a });
    if (isLime(c)) return fmt({ ...P.lime, a });
    if (neutral && L > 0.78) return fmt({ ...P.text, a });
    if (neutral && L > 0.35) return fmt({ ...mix(P.text2, P.text, Math.max(0, (L - 0.55) / 0.25) * 0.6), a });
    return raw; // dark text (labels on yellow / paper) stays dark
  }
  if (role === 'line') {
    if (neutral && L > 0.85) return fmt({ ...P.charcoal, a: a * (a < 1 ? 0.9 : 0.16) });
    if (neutral && L < 0.5) return fmt({ ...mix(P.line, parseHex('#B9B4A7'), Math.min(1, L * 2.2)), a: a < 1 ? Math.min(1, a * 1.6) : 1 });
    if (isYellow(c)) return fmt({ ...parseHex('#C99A1E'), a: Math.min(1, a * 1.15) });
    if (isBlue(c)) return fmt({ ...P.cyan, a });
    return raw;
  }
  // surface
  if (prop.includes('shadow')) {
    if (neutral && L < 0.15) return fmt({ ...P.shadow, a: Math.min(0.22, a * 0.28) });
    if (isYellow(c) && a < 0.5) return fmt({ ...parseHex('#C99A1E'), a: a * 0.6 });
    if (isBlue(c) && a < 0.6) return fmt({ ...P.cyan, a: a * 0.5 });
    if (neutral && L > 0.85) return fmt({ ...P.charcoal, a: a * 0.5 });
    return raw;
  }
  if (neutral && L < 0.07) return fmt({ ...P.bg, a });
  if (neutral && L < 0.16) return fmt({ ...mix(P.surface, P.bg, 0.25), a });
  if (neutral && L < 0.3) return fmt({ ...P.bg2, a });
  if (neutral && L > 0.85 && a < 0.5) return fmt({ ...P.charcoal, a: a * 0.85 }); // white veils / grids
  if (neutral && L > 0.85) return fmt({ ...P.charcoal, a }); // paper -> charcoal
  if (isYellow(c) && a < 0.45) return fmt({ ...parseHex('#C99A1E'), a: a * 0.75 });
  if (isBlue(c) && a < 0.6) return fmt({ ...P.cyan, a: a * 0.6 });
  return raw;
}

function roleOf(prop) {
  if (/^(color|fill|stroke|caret-color|-webkit-text-fill-color|text-decoration-color)$/.test(prop)) return prop === 'stroke' || prop === 'fill' ? 'text' : 'text';
  if (/^(border|outline|column-rule)/.test(prop)) return 'line';
  if (/^(background|box-shadow|text-shadow)/.test(prop) || prop === 'filter') return 'surface';
  return null;
}

function transformDecls(body) {
  const out = [];
  // split declarations safely (ignore ; inside url(...) / parentheses)
  let depth = 0, cur = '';
  const decls = [];
  for (const ch of body) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { decls.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) decls.push(cur);
  for (const d of decls) {
    const i = d.indexOf(':'); if (i < 0) continue;
    const prop = d.slice(0, i).trim().toLowerCase(); let val = d.slice(i + 1).trim();
    if (prop.startsWith('--')) continue;
    const role = roleOf(prop); if (!role) continue;
    if (val.includes('url(')) continue;
    if (prop === 'filter' && !val.includes('drop-shadow')) continue;
    const r = prop === 'filter' ? 'surface' : role;
    const mapped = val.replace(COLOR_RE, m => mapColor(m, r, prop === 'filter' ? 'shadow' : prop));
    if (mapped !== val) out.push(`${prop}:${mapped}`);
  }
  return out.join(';');
}

function scopeSelector(sel) {
  return sel.split(',').map(s => {
    s = s.trim();
    if (!s) return s;
    if (/^(html|:root)\b/.test(s)) return s.replace(/^(html|:root)/, SCOPE);
    if (/^body\b/.test(s)) return `${SCOPE} ${s}`;
    return `${SCOPE} ${s}`;
  }).join(',');
}

function walk(css) {
  let out = '', i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i); if (open < 0) break;
    const prelude = css.slice(i, open).trim();
    // find matching brace
    let depth = 1, j = open + 1;
    while (j < css.length && depth) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
    const inner = css.slice(open + 1, j - 1);
    if (prelude.startsWith('@media') || prelude.startsWith('@supports') || prelude.startsWith('@container')) {
      const sub = walk(inner); if (sub.trim()) out += `${prelude}{${sub}}\n`;
    } else if (prelude.startsWith('@')) {
      // keyframes / font-face: skip
    } else if (prelude) {
      const decls = transformDecls(inner);
      if (decls) out += `${scopeSelector(prelude)}{${decls}}\n`;
    }
    i = j;
  }
  return out;
}

let result = `/* AUTO-GENERATED by tools/generate-light-theme.js — do not edit by hand. */\n`;
for (const src of SOURCES) {
  const file = path.join(ROOT, src);
  if (!fs.existsSync(file)) continue;
  const css = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  result += `\n/* ---- ${src} ---- */\n` + walk(css);
}
fs.writeFileSync(OUT, result);
console.log(`Wrote ${path.relative(ROOT, OUT)} (${(result.length / 1024).toFixed(1)} KB)`);
