#!/usr/bin/env node
/*
 * Validates all manifest.json files under assets/:
 *  - Valid JSON syntax
 *  - No duplicate asset IDs
 *  - Every approvedForPublic: true asset points to an existing file on disk
 *  - _templates/ are never marked published or approvedForPublic
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');

const errors = [];
const warnings = [];
const seenIds = new Set();
let checked = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(full); continue; }
    if (entry.name !== 'manifest.json') continue;
    checked++;
    const rel = path.relative(ROOT, full).replace(/\\/g, '/');
    let m;
    try { m = JSON.parse(fs.readFileSync(full, 'utf8')); }
    catch (e) { errors.push(`${rel}: invalid JSON (${e.message})`); continue; }

    const isTpl = rel.includes('/_templates/') || rel.includes('/_event-template/');
    if (isTpl && (m.published || m.approvedForPublic)) {
      errors.push(`${rel}: template must have published=false and approvedForPublic=false`);
    }
    if (m.approvedForPublic === true && m.path && !fs.existsSync(path.join(ROOT, m.path))) {
      errors.push(`${rel}: approvedForPublic=true but missing file '${m.path}'`);
    }
    for (const a of (m.assets || [])) {
      if (!a.id) { errors.push(`${rel}: asset missing 'id'`); continue; }
      if (seenIds.has(a.id)) errors.push(`${rel}: duplicate asset id '${a.id}'`);
      seenIds.add(a.id);
      if (a.approvedForPublic && (!a.path || !fs.existsSync(path.join(ROOT, a.path)))) {
        errors.push(`${rel}: asset '${a.id}' approvedForPublic=true but file missing '${a.path}'`);
      }
    }
  }
}

walk(ASSETS);
console.log(`Validated ${checked} manifests (${seenIds.size} asset IDs).`);
if (warnings.length) console.log('Warnings:\n' + warnings.join('\n'));
if (errors.length) {
  console.error('Errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('All asset manifests valid.');
