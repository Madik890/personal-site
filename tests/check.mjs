// Automated checks on content/*.json and the built dist/. No dependencies.
// Usage: node tools/build.mjs && node tests/check.mjs
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS, loadDicts } from '../tools/build.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const results = [];
const test = (id, name, fn) => {
  try { const detail = fn(); results.push({ id, name, ok: true, detail: detail || '' }); }
  catch (e) { results.push({ id, name, ok: false, detail: e.message }); }
};
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

// Flatten an object to "a.b.0.c" -> value
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]);

const dicts = loadDicts();
const pages = Object.fromEntries([...LANGS.map((l) => [l, `${l}/index.html`]), ['root', 'index.html'], ['404', '404.html']]
  .map(([k, f]) => [k, readFileSync(join(DIST, f), 'utf8')]));

test('AT-01', 'All languages have the same content keys', () => {
  const ref = flat(dicts.en).map(([k]) => k).sort().join('|');
  for (const l of LANGS) assert(flat(dicts[l]).map(([k]) => k).sort().join('|') === ref, `${l}.json keys differ from en.json`);
  return `${flat(dicts.en).length} keys × ${LANGS.length} languages`;
});

test('AT-02', 'No empty or untranslated strings', () => {
  const en = Object.fromEntries(flat(dicts.en));
  for (const l of LANGS) for (const [k, v] of flat(dicts[l])) {
    if (k.endsWith('.url')) { assert(v === en[k], `${l}:${k} url differs`); continue; }
    assert(String(v).trim() !== '', `${l}:${k} is empty`);
    // Same text as English with ordinary lowercase words = probably forgotten translation.
    if (l !== 'en') assert(!(v === en[k] && /[a-z]{3,} [a-z]{3,}/.test(v)), `${l}:${k} looks untranslated: "${v}"`);
  }
});

test('AT-03', 'Each page declares UTF-8 and the correct lang', () => {
  for (const l of LANGS) {
    assert(pages[l].includes(`<html lang="${l}">`), `${l}: wrong lang`);
    assert(pages[l].includes('<meta charset="utf-8">'), `${l}: no charset`);
  }
});

test('AT-04', 'Translated title and description on each page', () => {
  for (const l of LANGS) {
    const title = pages[l].match(/<title>(.*?)<\/title>/)?.[1];
    assert(title && title.includes(dicts[l].hero.name), `${l}: bad title`);
    assert(new Set(LANGS.map((x) => pages[x].match(/<title>(.*?)<\/title>/)[1])).size === LANGS.length, 'titles not unique');
  }
});

test('AT-05', 'Language switcher on every language page links to all languages', () => {
  for (const l of LANGS) for (const x of LANGS)
    assert(pages[l].includes(`href="/${x}/" hreflang="${x}"`), `${l}: missing link to ${x}`);
});

test('AT-06', 'All internal links and assets resolve', () => {
  let n = 0;
  for (const [k, html] of Object.entries(pages)) {
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:)/.test(url)) continue;
      n++;
      if (url.startsWith('#')) { assert(ids.has(url.slice(1)), `${k}: anchor ${url} missing`); continue; }
      const p = join(DIST, url.split('#')[0]);
      assert(existsSync(url.endsWith('/') ? join(p, 'index.html') : p), `${k}: ${url} not found`);
    }
  }
  return `${n} internal references`;
});

test('AT-07', 'External links open safely (noopener) and use HTTPS', () => {
  for (const [k, html] of Object.entries(pages))
    for (const [tag] of html.matchAll(/<a [^>]*href="https?:[^>]*>/g)) {
      assert(tag.includes('href="https://'), `${k}: non-HTTPS link ${tag}`);
      assert(tag.includes('rel="noopener noreferrer"'), `${k}: missing rel ${tag}`);
    }
});

test('AT-08', 'Accessibility: alt text, labels, one h1, skip link, unique ids', () => {
  for (const [k, html] of Object.entries(pages)) {
    for (const [img] of html.matchAll(/<img [^>]*>/g)) assert(/alt="[^"]{5,}"/.test(img), `${k}: img without alt`);
    for (const [, id] of html.matchAll(/<(?:input|textarea)[^>]* id="([^"]+)"/g))
      assert(html.includes(`<label for="${id}">`), `${k}: field ${id} has no label`);
    assert((html.match(/<h1[\s>]/g) || []).length === 1, `${k}: must have exactly one h1`);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert(ids.length === new Set(ids).size, `${k}: duplicate ids`);
    if (LANGS.includes(k)) assert(html.includes('class="skip" href="#main"'), `${k}: no skip link`);
  }
});

test('AT-09', 'Kazakh, Cyrillic and Japanese characters are present (UTF-8)', () => {
  assert(/[әғқңөұүһі]/.test(pages.kk), 'no Kazakh-specific letters on /kk/');
  assert(/[а-яё]/i.test(pages.ru), 'no Cyrillic on /ru/');
  assert(/[぀-ヿ一-龯]/.test(pages.ja), 'no Japanese on /ja/');
});

test('AT-10', 'Privacy: no full email, phone or student ID in HTML; no third-party requests', () => {
  for (const [k, html] of Object.entries(pages)) {
    assert(!/[\w.]+@[\w-]+\.\w+/.test(html), `${k}: plain email address in HTML`);
    assert(!/24B\d{6}/i.test(html), `${k}: student ID published`);
    assert(!/\+?\d[\d\s()-]{9,}\d/.test(html.replace(/<[^>]+>/g, ' ')), `${k}: phone-like number`);
    assert(!/(?:src|href)="https?:\/\/(?!github\.com)/.test(html.replace(/<a [^>]*>/g, '')), `${k}: third-party resource`);
  }
});

test('AT-11', 'Performance: total size of dist/ under 200 KB, no inline scripts/styles (CSP)', () => {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  const kb = walk(DIST).reduce((s, f) => s + statSync(f).size, 0) / 1024;
  assert(kb < 200, `dist is ${kb.toFixed(1)} KB`);
  for (const [k, html] of Object.entries(pages)) {
    assert(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), `${k}: inline script`);
    assert(!/\sstyle="/.test(html) && !/<style/.test(html), `${k}: inline style`);
  }
  return `${kb.toFixed(1)} KB`;
});

test('AT-12', 'Colour contrast of text pairs ≥ 4.5:1 (light and dark theme)', () => {
  const lum = (hex) => {
    const c = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const css = readFileSync(join(DIST, 'assets/css/style.css'), 'utf8');
  const [light, dark] = css.split('prefers-color-scheme: dark');
  const vars = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
  const out = [];
  for (const [name, v] of [['light', vars(light)], ['dark', { ...vars(light), ...vars(dark) }]]) {
    for (const [fg, bg] of [['ink', 'paper'], ['ink', 'card'], ['muted', 'paper'], ['muted', 'card'], ['accent', 'paper'], ['accent', 'card'], ['accent-ink', 'accent']]) {
      const r = ratio(v[fg], v[bg]);
      assert(r >= 4.5, `${name}: ${fg} on ${bg} = ${r.toFixed(2)}`);
      out.push(r);
    }
  }
  // Focus outline uses --accent: non-text contrast needs ≥ 3:1 against paper and card (WCAG 1.4.11).
  assert(/:focus-visible \{ outline: 3px solid var\(--accent\)/.test(css), 'focus outline must use --accent');
  return `min ${Math.min(...out).toFixed(2)}:1 (focus ring included)`;
});

test('AT-15', 'Every content string is actually used on a page', () => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const all = Object.values(pages).join('\n');
  for (const l of LANGS) for (const [k, v] of flat(dicts[l]))
    if (v !== '') assert(all.includes(esc(v)), `${l}:${k} is never rendered`);
});

test('AT-13', '.htaccess forces HTTPS, sets CSP and the 404 page', () => {
  const h = readFileSync(join(DIST, '.htaccess'), 'utf8');
  assert(/RewriteRule \^ https:/.test(h), 'no HTTPS redirect');
  assert(h.includes('Content-Security-Policy'), 'no CSP');
  assert(h.includes('ErrorDocument 404 /404.html'), 'no 404 page');
});

test('AT-14', 'No secrets or placeholder text in source', () => {
  const files = ['content', 'site', 'tools'].flatMap((d) => {
    const walk = (p) => readdirSync(p, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(p, e.name)) : [join(p, e.name)]);
    return walk(join(ROOT, d));
  }).filter((f) => !f.endsWith('.png'));
  for (const f of files) {
    const s = readFileSync(f, 'utf8');
    assert(!/lorem ipsum|TODO|FIXME|placeholder text/i.test(s), `${f}: placeholder`);
    assert(!/(api[_-]?key|secret|password)\s*[:=]\s*['"][^'"]+/i.test(s), `${f}: secret-like value`);
  }
  return `${files.length} files scanned`;
});

for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.id}  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
