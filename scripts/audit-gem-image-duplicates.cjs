'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const pageDirs = [
  ['en', 'Gems'],
  ['pl', path.join('pl', 'Gems')],
  ['la', path.join('la', 'Gems')],
];

function attr(tag, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return tag.match(new RegExp(`\\b${escaped}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2] || '';
}

const records = [];
const missing = [];
const identityErrors = [];
for (const [locale, relDir] of pageDirs) {
  const dir = path.join(root, relDir);
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir).filter((entry) => entry.toLowerCase().endsWith('.html'))) {
    const page = path.posix.join(relDir.replace(/\\/g, '/'), name);
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    const article = html.match(/<article\b[^>]*\bclass=["'][^"']*\barticle-content\b[^"']*["'][^>]*>/i);
    if (!article) continue; // Ignore redirects and index pages.

    const body = html.match(/<body\b[^>]*>/i)?.[0] || '';
    const route = attr(body, 'data-current-page');
    const gemId = route.replace(/^Gems\//, '');
    if (!route.startsWith('Gems/') || !gemId) {
      identityErrors.push({ page, route });
      continue;
    }

    for (const tag of html.match(/<img\b[^>]*>/gi) || []) {
      let src = attr(tag, 'src').replace(/&amp;/g, '&');
      if (!src || /^(?:https?:|data:|blob:)/i.test(src)) continue;
      let decoded;
      try {
        decoded = decodeURIComponent(src.split(/[?#]/, 1)[0]);
      } catch {
        decoded = src.split(/[?#]/, 1)[0];
      }
      const asset = path.posix.normalize(path.posix.join(path.posix.dirname(page), decoded.replace(/[\\]+/g, '/')));
      const absolute = path.resolve(root, asset);
      if (absolute !== root && !absolute.startsWith(root + path.sep)) {
        missing.push({ page, src, reason: 'path escapes repository' });
        continue;
      }
      let bytes;
      try {
        bytes = fs.readFileSync(absolute);
      } catch {
        missing.push({ page, src, reason: 'file missing' });
        continue;
      }
      records.push({ locale, gemId, page, asset, hash: crypto.createHash('sha256').update(bytes).digest('hex') });
    }
  }
}

function groupBy(keyFn) {
  const groups = new Map();
  for (const record of records) {
    const key = keyFn(record);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return groups;
}

const withinArticle = [];
for (const [key, placements] of groupBy((r) => `${r.locale}\0${r.gemId}\0${r.hash}`)) {
  if (placements.length > 1) withinArticle.push({ key, placements });
}

function distinctGemDuplicates(keyFn) {
  const duplicates = [];
  for (const [key, placements] of groupBy(keyFn)) {
    const gemIds = new Set(placements.map((r) => r.gemId));
    if (gemIds.size > 1) duplicates.push({ key, gemIds: [...gemIds].sort(), placements });
  }
  return duplicates;
}

const sharedPaths = distinctGemDuplicates((r) => r.asset.toLocaleLowerCase('en-US'));
const identicalContents = distinctGemDuplicates((r) => r.hash);
const pairFiles = new Set(['Alectorius', 'Draconites']);
const pairDuplicates = identicalContents.some((group) => [...pairFiles].every((id) => group.gemIds.includes(id)));

console.log(`Gem image placements: ${records.length} across ${new Set(records.map((r) => `${r.locale}:${r.gemId}`)).size} localized Gem pages.`);
console.log(`Repeated within one localized page: ${withinArticle.length}; shared paths across different Gems: ${sharedPaths.length}; identical image contents across different Gems: ${identicalContents.length}; missing/unsafe paths: ${missing.length}; missing canonical IDs: ${identityErrors.length}.`);
console.log(`Alectorius/Draconites duplicate: ${pairDuplicates ? 'YES' : 'no'}`);
for (const group of withinArticle) {
  const [locale, gemId] = group.key.split('\0');
  console.log(`  REPEATED ${locale}:${gemId}: ${group.placements.map((r) => r.asset).join(' = ')}`);
}
for (const group of sharedPaths) {
  console.log(`  SHARED ${group.key}: ${group.gemIds.join(', ')}`);
}
for (const group of identicalContents) {
  const assets = [...new Set(group.placements.map((r) => r.asset))];
  console.log(`  SAME CONTENT ${assets.join(' = ')}: ${group.gemIds.join(', ')}`);
}
for (const item of missing) console.log(`  MISSING ${item.page}: ${item.src} (${item.reason})`);
for (const item of identityErrors) console.log(`  IDENTITY ${item.page}: data-current-page=${item.route || '(missing)'}`);

if (withinArticle.length || sharedPaths.length || identicalContents.length || missing.length || identityErrors.length) {
  process.exitCode = 1;
}
