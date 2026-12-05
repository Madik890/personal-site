// Assembles Markdown docs into printable HTML (then printed to PDF with Edge headless).
// Usage: node tools/report.mjs <out.html> <title> <file.md|file.mmd|file.png|file.txt> ...
// shortcut: tiny Markdown subset (headings, tables, lists, code, bold, links) — use a real parser if docs grow.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, extname, basename, relative, dirname } from 'node:path';

const [out, title, ...files] = process.argv.slice(2);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2">$1</a>');

function md(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  const html = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith('```')) {
      const buf = [];
      while (++i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i]);
      html.push(`<pre>${esc(buf.join('\n'))}</pre>`);
    } else if (/^#{1,4} /.test(l)) {
      const n = l.match(/^#+/)[0].length;
      html.push(`<h${n}>${inline(l.slice(n + 1))}</h${n}>`);
    } else if (l.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      i--;
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => inline(c.trim()));
      const [h, , ...body] = rows;
      html.push(`<table><thead><tr>${cells(h).map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
    } else if (/^\s*([*-]|\d+\.) /.test(l)) {
      const ordered = /^\s*\d+\./.test(l);
      const items = [];
      while (i < lines.length && /^\s*([*-]|\d+\.) /.test(lines[i])) items.push(lines[i++].replace(/^\s*([*-]|\d+\.) /, ''));
      i--;
      html.push(`<${ordered ? 'ol' : 'ul'}>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
    } else if (l.startsWith('> ')) html.push(`<blockquote>${inline(l.slice(2))}</blockquote>`);
    else if (l.trim()) html.push(`<p>${inline(l)}</p>`);
  }
  return html.join('\n');
}

const parts = files.map((f) => {
  const p = resolve(f);
  const ext = extname(p);
  if (ext === '.png') return `<figure><img src="${relative(dirname(resolve(out)), p).replace(/\\/g, '/')}" alt=""><figcaption>${basename(p)}</figcaption></figure>`;
  if (ext === '.mmd') return `<figure><pre class="mermaid">${esc(readFileSync(p, 'utf8'))}</pre><figcaption>Source: docs/uml/${basename(p)}</figcaption></figure>`;
  if (ext === '.txt') return `<pre>${esc(readFileSync(p, 'utf8').replace(/^﻿/, ''))}</pre>`;
  return `<section>${md(readFileSync(p, 'utf8').replace(/^﻿/, ''))}</section>`;
});

writeFileSync(out, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  body { font: 10.5pt/1.45 "Segoe UI", system-ui, sans-serif; color: #222; }
  h1 { font-size: 20pt; border-bottom: 3px solid #a6461f; padding-bottom: 4px; break-before: page; }
  h1:first-of-type { break-before: avoid; }
  h2 { font-size: 14pt; color: #a6461f; margin-top: 18px; }
  h3 { font-size: 12pt; }
  table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 9pt; }
  th, td { border: 1px solid #bbb; padding: 3px 5px; vertical-align: top; text-align: left; }
  th { background: #f3e6cf; }
  tr { break-inside: avoid; }
  pre { background: #f7f3ec; border: 1px solid #ddd; padding: 6px; font-size: 8.5pt; white-space: pre-wrap; }
  code { font-size: 9pt; background: #f3eee5; padding: 0 2px; }
  figure { margin: 10px 0; break-inside: avoid; text-align: center; }
  figure img { max-width: 100%; max-height: 230mm; border: 1px solid #ccc; }
  figcaption { font-size: 8.5pt; color: #666; }
  .cover { text-align: center; padding-top: 60mm; }
  .cover h1 { border: 0; font-size: 26pt; }
  blockquote { border-left: 4px solid #c9962b; margin: 6px 0; padding-left: 8px; color: #555; }
</style></head><body>
<div class="cover"><h1>${esc(title)}</h1>
<p>Software Engineering — TSIS #01 · Yernazarov Madiyar · KBTU, SITE, Information Systems, 3rd year</p>
<p>December 2026</p></div>
${parts.join('\n')}
<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
<script>mermaid.initialize({ startOnLoad: true, theme: 'neutral' });</script>
</body></html>`);
console.log('Wrote', out);
