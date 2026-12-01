#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const state = path.join(root, 'tmp', 'project-sync');
const sourceFile = path.join(state, 'PROJECT-SOURCES.json');
const reviewFile = path.join(state, 'publication-review.json');
const localRepositoriesFile = path.join(state, 'local-repositories.json');
const reportFile = path.join(root, 'PROJECT-ASSETS-MISSING.md');
const releaseReview = new Map([
  ['university-workflow-intelligence', 'Private FYP. Use the existing case study; only a release-cleared architecture diagram or anonymised benchmark export would add evidence.'],
  ['logiwise', 'No public source was matched. Reuse the existing logo. A safe demo screenshot of the shipping or incident assistant would add evidence.'],
  ['regional-llm-league', 'No public source was matched. A publication-cleared SageMaker evaluation chart would add evidence.'],
  ['jabil-tariff-copilot', 'CV-level case study. Only use company-cleared visuals from a simulated workflow.'],
  ['signifyai', 'No public source was matched. A public-safe mock-up or finalist demo screenshot would add evidence.'],
  ['edubridge-career-os', 'No public source was matched. A product screenshot with mock user data would add evidence.'],
  ['giftos-ecommerce-platform', 'Review Cloud Presentation.pdf before reusing slides. The README reports performance and savings figures without a measurement baseline in the reviewed excerpt.'],
  ['nypd-crime-pattern-analysis', 'Review the public NYPD report before reproducing charts or results. No separate chart image was identified.'],
  ['it-salary-prediction', 'Review G08.pdf before reproducing evaluation charts or scores. No separate chart image was identified.'],
  ['automated-leave-system', 'Review AppSheet.pdf and googleForm.pdf for employee or student identifiers before using screenshots.'],
  ['vericargo', 'The public Chrome Web Store screenshot is integrated. Review the remaining screens for shipment data before using them.'],
  ['aquashift', 'Existing proposed MILP diagram is integrated. Review the local demo screenshots and supporting PDFs before adding more.'],
  ['chin-hin-ai-hackathon', 'Both public repositories are mapped. Both Azure demos returned HTTP 403 during verification. The repository links remain the available public resources.'],
  ['promotion-dbms', 'The README supported the Oracle workflow description. A public-safe schema diagram would add evidence.'],
  ['amd-hybrid-ai-agent', 'The README supported the batch workflow. An anonymised benchmark table with methodology would add evidence.']
]);
const repoPattern = /^[\w.-]+\/[\w.-]+$/;
const blocked = /(?:^|\/)(?:node_modules|vendor|dist|build|__pycache__|fixtures?|datasets?|data|secrets?|credentials?|\.git|\.github)(?:\/|$)|(?:^|\/)\.[^/]+|(?:password|secret|credential|private[-_ ]?key|\.env|token[-_ ]?dump)/i;
const assetType = /\.(png|jpe?g|webp|gif|pdf|mp4|pptx)$/i;
const docType = /(?:^|\/)(?:readme[^/]*|requirements[^/]*|package|pyproject|architecture[^/]*|deployment[^/]*|dockerfile[^/]*|changelog[^/]*|evaluation[^/]*)\.(?:md|txt|json|toml|rst)$|(?:^|\/)(?:docs?|documentation)\/.*\.(?:md|rst|txt)$/i;
const maxBytes = 25 * 1024 * 1024;
const assetRoot = path.join(root, 'assets', 'projects');
const hash = (kind, bytes) => createHash(kind).update(bytes).digest('hex');
const blobHash = bytes => hash('sha1', Buffer.concat([Buffer.from('blob ' + bytes.length + '\0'), bytes]));
const read = name => JSON.parse(fs.readFileSync(name, 'utf8'));
const save = (name, bytes) => {
  fs.mkdirSync(path.dirname(name), { recursive: true });
  const temporary = name + '.' + process.pid + '.tmp';
  fs.writeFileSync(temporary, bytes);
  fs.renameSync(temporary, name);
};
const write = (name, value) => save(name, JSON.stringify(value, null, 2) + '\n');

const window = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'js/projects-data.js'), 'utf8'), { window });
const inventory = window.PROJECTS;
const mode = process.argv[2] || 'plan';
const flags = process.argv.slice(3);
const slug = flags.find(arg => arg.startsWith('--project='))?.slice(10);
const projects = inventory.filter(project => !slug || project.slug === slug);
const includePrivate = flags.includes('--authenticated');
const offline = flags.includes('--offline');
let token = includePrivate ? (process.env.GH_TOKEN || process.env.GITHUB_TOKEN) : undefined;
const allowedFlags = flags.every(arg => ['--authenticated', '--offline'].includes(arg) || arg.startsWith('--project='));

async function api(endpoint, authenticated = true) {
  const headers = { 'User-Agent': 'SKYLER-project-sync', Accept: 'application/vnd.github+json' };
  if (authenticated && token) headers.Authorization = 'Bearer ' + token;
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch('https://api.github.com/' + endpoint, { headers, redirect: 'error', signal: AbortSignal.timeout(20000) });
    if (response.ok) return { data: await response.json(), next: /rel="next"/.test(response.headers.get('link') || '') };
    const rate = response.status === 429 || (response.status === 403 && (response.headers.get('x-ratelimit-remaining') === '0' || response.headers.has('retry-after')));
    const retryAfter = Number(response.headers.get('retry-after') || 0);
    const reset = Number(response.headers.get('x-ratelimit-reset') || 0);
    const delay = retryAfter || Math.max(0, reset - Math.floor(Date.now() / 1000)) || 2 ** attempt;
    if (response.status >= 500 || (rate && delay <= 10)) {
      if (attempt < 2) { await new Promise(resolve => setTimeout(resolve, (rate ? delay : 2 ** attempt) * 1000)); continue; }
    }
    throw Error(rate ? 'GitHub rate limit reached. Retry after the reset or use --authenticated.' : 'GitHub HTTP ' + response.status);
  }
}

async function allPages(endpoint, auth) {
  const records = [];
  for (let page = 1; ; page++) {
    const result = await api(endpoint + (endpoint.includes('?') ? '&' : '?') + 'per_page=100&page=' + page, auth);
    records.push(...result.data);
    if (!result.next) return records;
  }
}

function githubRepo(url) {
  const matched = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/i.exec(url);
  return matched?.[1];
}

function account() {
  const remote = execFileSync('git', ['-c', 'safe.directory=' + root.replaceAll('\\', '/'), 'remote', 'get-url', 'origin'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const repo = githubRepo(remote) || /^git@github\.com:([\w.-]+\/[\w.-]+?)\.git$/i.exec(remote)?.[1];
  if (!repo) throw Error('The portfolio Git remote does not identify a GitHub account.');
  return repo.split('/')[0];
}

function checkoutEvidence(directory) {
  const git = args => execFileSync('git', ['-c', 'safe.directory=' + directory.replaceAll('\\', '/'), ...args], {
    cwd: directory,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore']
  });
  const snapshot = {
    directory,
    visibility: 'local-only',
    inspectedAt: new Date().toISOString()
  };
  let files;
  try {
    snapshot.commit = git(['rev-parse', 'HEAD']).trim();
    snapshot.branch = git(['rev-parse', '--abbrev-ref', 'HEAD']).trim();
    files = git(['ls-tree', '-r', '-l', '-z', 'HEAD']).split('\0').flatMap(line => {
      const [, mode, type, sha, size, file] = /^(\d+) (\S+) ([a-f0-9]+)\s+(\d+)\t([\s\S]+)$/.exec(line) || [];
      const entry = { mode, type, sha, size: Number(size), path: file };
      return safeTreeEntry(entry) ? [entry] : [];
    });
  } catch {
    snapshot.status = 'File inventory only; Git HEAD unavailable';
    snapshot.commit = null;
    snapshot.branch = null;
    files = [];
    const walk = (parent, depth) => {
      for (const entry of fs.readdirSync(path.join(directory, parent), { withFileTypes: true })) {
        const name = path.posix.join(parent, entry.name);
        if (blocked.test(name) || /(?:^|\/)(?:venv|models?|checkpoints?|outputs?)(?:\/|$)/i.test(name)) continue;
        if (entry.isDirectory() && depth < 2) walk(name, depth + 1);
        if (entry.isFile() && (docType.test(name) || assetType.test(name))) files.push({ path: name });
      }
    };
    walk('', 0);
  }
  snapshot.docs = files.filter(item => docType.test(item.path)).map(ref);
  snapshot.assets = files.filter(item => assetType.test(item.path)).map(item => ({ ...ref(item), approval: 'Local source; publication approval required' }));
  return snapshot;
}

function localManifest(projectSlug) {
  for (const folder of fs.readdirSync(assetRoot, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    const file = path.join(assetRoot, folder.name, 'manifest.json');
    if (fs.existsSync(file) && read(file).slug === projectSlug) return file;
  }
  throw Error('No existing asset manifest for ' + projectSlug);
}

const publicVisibility = repo => repo.visibility === 'public';
const normalized = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
const safeTreeEntry = entry => entry.type === 'blob' && /^100(?:644|755)$/.test(entry.mode) && !blocked.test(entry.path);
const ref = item => ({ path: item.path, sha: item.sha, size: item.size });

function readmeImages(text, readmePath, tree) {
  const files = new Map(tree.map(entry => [entry.path, entry]));
  const results = [];
  for (const match of text.matchAll(/!\[[^\]]*\]\(\s*(<[^>]+>|[^\s)]+)|<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)/gi)) {
    const value = (match[1] || match[2]).replace(/^<|>$/g, '');
    if (/^https:\/\/(?:github\.com\/user-attachments\/|user-images\.githubusercontent\.com\/)/i.test(value)) {
      results.push({ url: value, approval: 'Manual inspection required for GitHub attachments' });
      continue;
    }
    if (/^[\w+.-]+:|^\/\//i.test(value)) continue;
    let target;
    try { target = decodeURIComponent(value.split(/[?#]/)[0]); } catch { continue; }
    target = path.posix.normalize(target.startsWith('/') ? target.slice(1) : path.posix.join(path.posix.dirname(readmePath), target));
    const entry = files.get(target);
    if (entry && assetType.test(entry.path)) results.push({ ...ref(entry), approval: 'Review required' });
  }
  return results;
}

async function evidence(repo, old) {
  const name = repo.full_name;
  const visibility = repo.visibility || (repo.private ? 'private' : 'public');
  const branch = repo.default_branch;
  const { data: commit } = await api('repos/' + name + '/commits/' + encodeURIComponent(branch), true);
  if (old?.commit === commit.sha && old.visibility === visibility) return old;
  const { data: walk } = await api('repos/' + name + '/git/trees/' + commit.commit.tree.sha + '?recursive=1', true);
  const files = walk.tree.filter(safeTreeEntry);
  const docs = files.filter(item => docType.test(item.path)).map(ref);
  const assets = files.filter(item => assetType.test(item.path)).map(item => ({ ...ref(item), approval: visibility === 'public' ? 'Review required' : 'Private source; publication approval required' }));
  const result = { name, visibility, branch, commit: commit.sha, docs, assets, truncated: walk.truncated, inspectedAt: new Date().toISOString() };
  if (visibility !== 'public') return result;
  const readme = docs.find(item => /^readme\.(md|rst|txt)$/i.test(item.path) && item.size <= 256000);
  if (readme) {
    const { data: blob } = await api('repos/' + name + '/git/blobs/' + readme.sha);
    const text = Buffer.from(blob.content, 'base64').toString('utf8');
    result.headings = [...text.matchAll(/^#{1,3}\s+(.{1,130})$/gm)].map(match => match[1].trim()).slice(0, 30);
    result.readmeImages = readmeImages(text, readme.path, files);
  }
  return result;
}

async function plan() {
  const owner = account();
  const previous = fs.existsSync(sourceFile) ? read(sourceFile) : { projects: {} };
  const checkouts = fs.existsSync(localRepositoriesFile) ? read(localRepositoriesFile) : {};
  if (offline) {
    if (previous.account !== owner) throw Error('Run public discovery once before using the offline plan.');
    for (const project of projects) {
      const match = previous.projects[project.slug];
      if (match && checkouts[project.slug]) match.localCheckout = checkoutEvidence(checkouts[project.slug]);
    }
    write(sourceFile, previous);
    report(previous);
    return;
  }
  const discovered = await allPages('users/' + owner + '/repos?type=owner', true);
  if (token) {
    const visible = await allPages('user/repos?affiliation=owner,collaborator,organization_member', true);
    discovered.push(...visible.filter(repo => !discovered.some(item => item.full_name === repo.full_name)));
  }
  const sources = { account: owner, syncedAt: new Date().toISOString(), repositories: discovered.map(repo => ({ name: repo.full_name, visibility: repo.visibility || (repo.private ? 'private' : 'public') })), projects: { ...previous.projects } };
  for (const project of projects) {
    const explicit = project.repositories.map(item => githubRepo(item.url)).filter(Boolean);
    const exact = discovered.filter(repo => [project.slug, project.title].some(label => normalized(label) === normalized(repo.name)));
    const names = explicit.length ? explicit : exact.map(repo => repo.full_name);
    const local = read(localManifest(project.slug));
    const match = {
      repositories: [],
      uncertain: [],
      errors: [],
      localAssets: local.assets.filter(asset => asset.approvedForPublic && !asset.id.includes('-github-')).map(asset => ({ path: asset.path, type: asset.type, approval: 'Approved' }))
    };
    if (checkouts[project.slug]) {
      try { match.localCheckout = checkoutEvidence(checkouts[project.slug]); }
      catch { match.localCheckout = { visibility: 'local-only', status: 'Checkout unavailable or HEAD could not be read' }; }
    }
    for (const name of new Set(names)) {
      try {
        const repo = discovered.find(item => item.full_name.toLowerCase() === name.toLowerCase()) || (await api('repos/' + name, true)).data;
        const source = await evidence(repo, previous.projects[project.slug]?.repositories.find(item => item.name === repo.full_name));
        if (explicit.length || source.headings?.some(title => normalized(title) === normalized(project.title))) match.repositories.push(source);
        else match.uncertain.push(source.name);
      } catch (error) {
        match.errors.push({ name, reason: error.message });
      }
    }
    sources.projects[project.slug] = match;
    write(sourceFile, sources);
  }
  report(sources);
}

function destination(folder, category, name, sha) {
  const safeName = name.toLowerCase().replace(/[^a-z0-9._-]/g, '-');
  return 'assets/projects/' + folder + '/' + category + '/' + sha.slice(0, 12) + '-' + safeName;
}

function localMatch(directory, bytes) {
  const digest = hash('sha256', bytes);
  for (const entry of fs.readdirSync(directory, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !assetType.test(entry.name)) continue;
    const file = path.join(entry.parentPath || entry.path, entry.name);
    if (fs.statSync(file).size === bytes.length && hash('sha256', fs.readFileSync(file)) === digest) return path.relative(root, file).replaceAll('\\', '/');
  }
  return null;
}

function mediaType(file, bytes) {
  const start = bytes.subarray(0, 12);
  const ext = path.extname(file).toLowerCase();
  const valid = {
    '.png': () => start.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')),
    '.jpg': () => start.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')),
    '.jpeg': () => start.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')),
    '.gif': () => /^GIF8[79]a/.test(start.toString('ascii')),
    '.webp': () => start.toString('ascii', 0, 4) === 'RIFF' && start.toString('ascii', 8, 12) === 'WEBP',
    '.pdf': () => start.toString('ascii', 0, 5) === '%PDF-',
    '.mp4': () => start.toString('ascii', 4, 8) === 'ftyp',
    '.pptx': () => start.subarray(0, 4).equals(Buffer.from('504b0304', 'hex'))
  };
  if (!valid[ext]?.()) throw Error('File content does not match the approved media type.');
  return ext === '.mp4' ? 'video' : ['.pdf', '.pptx'].includes(ext) ? 'document' : 'image';
}

async function apply(sources) {
  if (!fs.existsSync(reviewFile)) throw Error('Review discovered candidates and create tmp/project-sync/publication-review.json before applying.');
  const reviews = read(reviewFile);
  const collected = [];
  const index = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/assets-index.js'), 'utf8'), { window: index });
  let refreshIndex = false;
  for (const project of projects) {
    const plan = sources.projects[project.slug];
    if (!plan) continue;
    const file = localManifest(project.slug);
    const manifest = read(file);
    for (const review of reviews.filter(item => item.project === project.slug && item.approved === true)) {
      const repo = plan.repositories.find(item => item.name === review.repo);
      const asset = repo?.assets.find(item => item.path === review.path && item.sha === review.sha);
      if (!repo || !publicVisibility(repo) || !asset || !repoPattern.test(repo.name) || !/^[a-f0-9]{40}$/.test(repo.commit) || blocked.test(asset.path) || asset.size > maxBytes) {
        throw Error('Approval does not match a current public asset for ' + project.slug + '. Rerun discovery and review the changed file.');
      }
      if (!/^(branding|screenshots|architecture|workflows|evaluation|demo|documents|awards)$/.test(review.category) || !review.title || !review.caption) throw Error('An approval needs a category, title and caption.');
      const id = project.slug + '-github-' + asset.sha.slice(0, 12);
      const existing = manifest.assets.find(item => item.id === id);
      if (existing && fs.existsSync(path.join(root, existing.path))) {
        if (blobHash(fs.readFileSync(path.join(root, existing.path))) !== asset.sha) throw Error('Previously collected asset has changed locally.');
        if (!index.ASSETS_INDEX.projects?.[project.slug]?.assets?.some(item => item.id === id)) refreshIndex = true;
        continue;
      }
      const response = await fetch('https://raw.githubusercontent.com/' + repo.name + '/' + repo.commit + '/' + asset.path.split('/').map(encodeURIComponent).join('/'), { redirect: 'error', signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw Error('GitHub asset download failed with HTTP ' + response.status);
      if (Number(response.headers.get('content-length')) > maxBytes) throw Error('Asset exceeds the download limit.');
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length !== asset.size || bytes.length > maxBytes || blobHash(bytes) !== asset.sha) throw Error('The downloaded file differs from the reviewed Git blob.');
      const type = mediaType(asset.path, bytes);
      const reused = localMatch(path.dirname(file), bytes);
      const target = reused || destination(path.basename(path.dirname(file)), review.category, path.posix.basename(asset.path), asset.sha);
      if (!reused) {
        if (fs.existsSync(path.join(root, target))) throw Error('Destination already exists with different contents.');
        save(path.join(root, target), bytes);
      }
      if (!existing && !manifest.assets.some(item => item.path === target)) {
        manifest.assets.push({ id, path: target, type, title: review.title, alt: review.title, caption: review.caption, order: manifest.assets.length + 1, approvedForPublic: true, downloadable: type === 'document' });
        write(file, manifest);
      }
      asset.approval = 'Approved';
      asset.destination = target;
      asset.sha256 = hash('sha256', bytes);
      asset.collectedAt = new Date().toISOString();
      collected.push(target);
      write(sourceFile, sources);
    }
  }
  if (collected.length || refreshIndex) execFileSync(process.execPath, [path.join(__dirname, 'assets-sync.js')], { cwd: root, stdio: 'inherit' });
  report(sources);
}

function report(sources) {
  const lines = ['# Project assets and source coverage', '', 'Created from the portfolio inventory and verified GitHub access. Existing case studies and covers remain the baseline.', '', '| Project | Verified public repositories | Existing and collected assets | Remaining evidence |', '| --- | --- | --- | --- |'];
  for (const project of inventory) {
    const result = sources.projects[project.slug];
    const repos = (result?.repositories || []).filter(publicVisibility);
    const links = repos.map(repo => '[' + repo.name + '](https://github.com/' + repo.name + ')').join(', ') || 'None verified';
    const manifest = read(localManifest(project.slug));
    const approved = manifest.assets.filter(item => item.approvedForPublic && !item.cover);
    const pending = repos.reduce((sum, repo) => sum + repo.assets.filter(asset => asset.approval !== 'Approved').length, 0);
    const docs = repos.reduce((sum, repo) => sum + repo.docs.length, 0);
    const remaining = !result ? 'Discovery pending.' : result.errors.length ? 'Some sources could not be inspected. See local source manifest.' : !repos.length ? 'No verified public source.' : docs + ' source documents identified. ' + (pending ? pending + ' repository media candidates require review.' : 'No additional media candidates found.');
    const local = result?.localCheckout?.assets ? ' Local files inventoried for private review.' : '';
    const media = approved.map(item => '[' + item.title + '](' + item.path.split('/').map(encodeURIComponent).join('/') + ')').join(', ');
    lines.push('| ' + project.title + ' | ' + links + ' | Existing cover and case study' + (media ? ', ' + media : '') + ' | ' + remaining + local + ' ' + (releaseReview.get(project.slug) || '') + ' |');
  }
  const listed = sources.repositories.filter(publicVisibility).map(repo => '[' + repo.name + '](https://github.com/' + repo.name + ')');
  lines.push('', 'Token Factory is a draft outside the published project inventory. No project route or public source association was added.', '', 'Existing figures and roles were preserved. Repository claims without a confirmed measurement context were left out of the published case studies. More detailed provenance, candidate paths and visibility are recorded in the ignored local source manifest.', '', '## Public repository inventory', '', ...listed.map(link => '- ' + link));
  save(reportFile, lines.join('\n') + '\n');
  console.log('Updated PROJECT-ASSETS-MISSING.md. Detailed source records are in tmp/project-sync.');
}

async function main() {
  if (!allowedFlags || !projects.length || !['plan', 'apply', 'report'].includes(mode) || (offline && (mode !== 'plan' || includePrivate))) throw Error('Usage: plan|apply|report [--project=slug]. Plan also accepts --authenticated or --offline.');
  if (mode === 'plan' && includePrivate && !token) {
    try { token = execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
    catch { throw Error('No GitHub CLI credential is available. Sign in for authenticated discovery or use the public plan.'); }
  }
  if (mode === 'plan') return plan();
  const sources = read(sourceFile);
  if (mode === 'apply') return apply(sources);
  report(sources);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
