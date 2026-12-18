// npm run build → type-check, check site.json, client build, SSR build, prerender every page,
// sitemap.xml, robots.txt and 404.html into dist/.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = (p) => path.join(ROOT, 'node_modules', p);
const die = (m) => { console.error('\x1b[31m✖ ' + m + '\x1b[0m'); process.exit(1); };
const run = (file, args) => spawnSync(process.execPath, [bin(file), ...args], { cwd: ROOT, stdio: 'inherit' }).status === 0;

// 1. content check
const raw = fs.readFileSync(path.join(ROOT, 'src/data/site.json'), 'utf8').replace(/^\uFEFF/, '');
let data;
try { data = JSON.parse(raw); } catch (e) { die('src/data/site.json is not valid JSON: ' + e.message); }
const problems = [];
const PH = (v) => v == null || v === '' || v === 'PLACEHOLDER';
if (PH(data.hospital?.name)) problems.push('hospital.name is required');
if (PH(data.contact?.phone)) problems.push('contact.phone is required');
if (PH(data.contact?.emergencyPhone)) problems.push('contact.emergencyPhone is required');
if (!/^\d{11,15}$/.test(data.contact?.whatsapp ?? '')) problems.push('contact.whatsapp must be digits with country code, e.g. 919876543210');
const slugs = new Set();
for (const d of data.departments ?? []) { if (!/^[a-z0-9-]+$/.test(d.slug)) problems.push(`department slug "${d.slug}" must be lowercase-with-dashes`); if (slugs.has(d.slug)) problems.push(`duplicate department "${d.slug}"`); slugs.add(d.slug); }
for (const d of data.doctors ?? []) if (!slugs.has(d.department)) problems.push(`doctor "${d.id}" has unknown department "${d.department}"`);
const ids = new Set((data.branches ?? []).map((b) => b.id));
for (const d of data.doctors ?? []) if (!PH(d.branch) && !ids.has(d.branch)) problems.push(`doctor "${d.id}" has unknown branch "${d.branch}"`);
if (problems.length) die('site.json problems:\n  - ' + problems.join('\n  - '));
if (!data.isDemo) {
  const left = (raw.match(/"PLACEHOLDER"/g) ?? []).length;
  if (left) console.log(`\x1b[33m! Live mode: ${left} PLACEHOLDER values will be hidden on the site.\x1b[0m`);
}

// 2. builds
if (!run('typescript/bin/tsc', ['--noEmit'])) die('Type check failed.');
if (!run('vite/bin/vite.js', ['build', '--logLevel', 'warn'])) die('Client build failed.');
if (!run('vite/bin/vite.js', ['build', '--ssr', 'src/entry-server.tsx', '--outDir', '.ssr', '--emptyOutDir', '--logLevel', 'warn'])) die('SSR build failed.');

// 3. prerender
const ssr = await import(pathToFileURL(path.join(ROOT, '.ssr/entry-server.js')).href + `?t=${Date.now()}`);
const DIST = path.join(ROOT, 'dist');
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>') || !template.includes('<!--head-->')) die('index.html template markers missing.');
const page = (p) => { const { html, head } = ssr.render(p); return template.replace('<!--head-->', head).replace('<div id="root"></div>', `<div id="root" data-path="${p}">${html}</div>`); };
for (const p of ssr.ALL_PATHS) {
  const file = path.join(DIST, p, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(p));
}
fs.writeFileSync(path.join(DIST, '404.html'), page('/404/'));

// 4. sitemap + robots
const site = ssr.siteUrl;
if (site) fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ssr.ALL_PATHS.map((p) => `  <url><loc>${site}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), ssr.demo ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
fs.rmSync(path.join(ROOT, '.ssr'), { recursive: true, force: true });
console.log(`\x1b[32m✔ Prerendered ${ssr.ALL_PATHS.length} pages + 404 into dist/\x1b[0m${ssr.demo ? '  (demo mode: noindex)' : ''}`);
