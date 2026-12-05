// Builds dist/: one static page per language from content/*.json + static files from site/.
// Usage: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
export const LANGS = ['kk', 'ru', 'en', 'ja'];
const GITHUB = 'https://github.com/Madik890';
const SECTIONS = ['about', 'education', 'subjects', 'interests', 'projects', 'plans', 'contact'];

export const loadDicts = () =>
  Object.fromEntries(LANGS.map((l) => [l, JSON.parse(readFileSync(join(ROOT, 'content', `${l}.json`), 'utf8'))]));

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const head = ({ lang, title, description, alternates = true }) => `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light dark">
<meta name="referrer" content="strict-origin-when-cross-origin">
${alternates ? LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="/${l}/">`).join('\n') + '\n<link rel="alternate" hreflang="x-default" href="/">' : ''}
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/css/style.css">
<script src="/assets/js/main.js" defer></script>
</head>`;

const langSwitcher = (current, dicts, label) => `<nav class="langs" aria-label="${esc(label)}">
  <ul>${LANGS.map((l) => `
    <li><a href="/${l}/" hreflang="${l}" lang="${l}" data-lang-link="${l}" aria-label="${esc(dicts[l].langName)}"${l === current ? ' aria-current="page"' : ''}><abbr title="${esc(dicts[l].langName)}">${l.toUpperCase()}</abbr></a></li>`).join('')}
  </ul>
</nav>`;

const header = (lang, t, dicts) => `<a class="skip" href="#main">${esc(t.nav.skip)}</a>
<header class="site-header">
  <div class="bar">
    <a class="brand" href="#about">${esc(t.nav.brand)}</a>
    ${langSwitcher(lang, dicts, t.nav.language)}
  </div>
  <nav class="sections" aria-label="${esc(t.nav.menu)}">
    <ul>${SECTIONS.map((s) => `<li><a href="#${s}">${esc(t.nav[s])}</a></li>`).join('')}</ul>
  </nav>
</header>`;

const link = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}<span class="ext" aria-hidden="true"> ↗</span></a>`;

const sections = (t) => `
<section id="about" class="hero">
  <figure class="polaroid">
    <img src="/assets/img/me.webp" width="480" height="270" alt="${esc(t.hero.photoAlt)}">
  </figure>
  <div>
    <p class="kicker">${esc(t.hero.hello)}</p>
    <h1>${esc(t.hero.name)}</h1>
    <p class="lead">${esc(t.hero.intro)}</p>
    <p class="cta"><a class="btn" href="#projects">${esc(t.hero.ctaProjects)}</a> <a class="btn ghost" href="#contact">${esc(t.hero.ctaContact)}</a></p>
  </div>
</section>

<section id="education" class="reveal">
  <h2>${esc(t.education.title)}</h2>
  <div class="grid two">
    <article class="card">
      <h3>${esc(t.education.uniLabel)}</h3>
      <p><strong>${esc(t.education.uni)}</strong></p>
      <ul>
        <li>${esc(t.education.school)}</li>
        <li>${esc(t.education.major)}</li>
        <li>${esc(t.education.year)}</li>
      </ul>
    </article>
    <article class="card">
      <h3>${esc(t.education.highLabel)}</h3>
      <p><strong>${esc(t.education.high)}</strong></p>
      <p>${esc(t.education.highText)}</p>
    </article>
  </div>
</section>

<section id="subjects" class="reveal">
  <h2>${esc(t.subjects.title)}</h2>
  <p class="section-lead">${esc(t.subjects.lead)}</p>
  <div class="grid three">${t.subjects.items.map((s) => `
    <article class="card">
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.text)}</p>
    </article>`).join('')}
  </div>
</section>

<section id="interests" class="reveal">
  <h2>${esc(t.interests.title)}</h2>
  <div class="grid three">
    <article class="card">
      <h3>${esc(t.interests.hobbiesTitle)}</h3>
      <ul>${t.interests.hobbies.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
      <p>${esc(t.interests.hobbiesText)}</p>
    </article>
    <article class="card">
      <h3>${esc(t.interests.activitiesTitle)}</h3>
      <ul>${t.interests.activities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
    </article>
    <article class="card">
      <h3>${esc(t.interests.achievementsTitle)}</h3>
      <p>${esc(t.interests.achievementsText)}</p>
    </article>
  </div>
</section>

<section id="projects" class="reveal">
  <h2>${esc(t.projects.title)}</h2>
  <p class="section-lead">${esc(t.projects.lead)}</p>
  <div class="grid two">${t.projects.items.map((p) => `
    <article class="card project">
      <h3>${esc(p.name)}</h3>
      <p class="tags">${esc(p.tags)}</p>
      <p>${esc(p.text)}</p>
      ${p.url ? `<p>${link(p.url, t.projects.open)}</p>` : ''}
    </article>`).join('')}
  </div>
  <p>${link(GITHUB, t.projects.github)}</p>
</section>

<section id="plans" class="reveal">
  <h2>${esc(t.plans.title)}</h2>
  <ol class="timeline">${t.plans.steps.map((s) => `
    <li><span class="when">${esc(s.when)}</span> <span>${esc(s.text)}</span></li>`).join('')}
  </ol>
</section>

<section id="contact" class="reveal">
  <h2>${esc(t.contact.title)}</h2>
  <div class="grid two">
    <form class="card contact-form" novalidate hidden
      data-err-name="${esc(t.contact.errName)}" data-err-message="${esc(t.contact.errMessage)}"
      data-subject="${esc(t.contact.subject)}" data-u="e.madiar2007" data-d="gmail.com">
      <p>${esc(t.contact.lead)}</p>
      <label for="f-name">${esc(t.contact.name)}</label>
      <input id="f-name" name="name" type="text" autocomplete="name" required minlength="2" maxlength="60" aria-describedby="e-name">
      <p class="error" id="e-name" aria-live="polite"></p>
      <label for="f-message">${esc(t.contact.message)}</label>
      <textarea id="f-message" name="message" rows="5" required minlength="10" maxlength="1000" aria-describedby="e-message"></textarea>
      <p class="error" id="e-message" aria-live="polite"></p>
      <button class="btn" type="submit">${esc(t.contact.send)}</button>
      <p class="note" role="status" hidden>${esc(t.contact.sentNote)}</p>
    </form>
    <div class="card">
      <h3>${esc(t.contact.emailLabel)}</h3>
      <p class="email" data-email><noscript>${esc(t.contact.noscriptEmail)}</noscript></p>
      <h3>GitHub</h3>
      <p>${link(GITHUB, 'github.com/Madik890')}</p>
      <h3 id="privacy">${esc(t.contact.privacyTitle)}</h3>
      <p>${esc(t.contact.privacy)}</p>
    </div>
  </div>
</section>`;

const footer = (t) => `<footer class="site-footer">
  <p>© 2026 ${esc(t.footer.rights)} · ${esc(t.footer.license)} · <a href="#about">${esc(t.footer.top)} ↑</a></p>
</footer>`;

export const renderPage = (lang, dicts) => {
  const t = dicts[lang];
  return `${head({ lang, title: t.meta.title, description: t.meta.description })}
<body>
${header(lang, t, dicts)}
<main id="main">
${sections(t)}
</main>
${footer(t)}
</body>
</html>
`;
};

// Root: language chooser; root.js redirects if a language was chosen before.
export const renderRoot = (dicts) => `${head({ lang: 'kk', title: [dicts.en, dicts.kk, dicts.ja].map((d) => d.hero.name).join(' · '), description: dicts.en.meta.description })}
<body class="chooser">
<main id="main">
  <img class="avatar" src="/assets/img/me.webp" width="240" height="135" alt="${esc(dicts.kk.hero.photoAlt)}">
  <h1>${esc(dicts.kk.hero.name)}</h1>
  <ul class="lang-cards">${LANGS.map((l) => `
    <li lang="${l}"><a href="/${l}/" hreflang="${l}" data-lang-link="${l}"><strong>${esc(dicts[l].langName)}</strong><span>${esc(dicts[l].root.choose)}</span></a></li>`).join('')}
  </ul>
</main>
<script src="/assets/js/root.js"></script>
</body>
</html>
`;

export const render404 = (dicts) => `${head({ lang: 'en', title: `404 · ${dicts.en.notFound.title}`, description: dicts.en.notFound.text, alternates: false })}
<body class="chooser">
<main id="main">
  <h1 class="big404">404</h1>
  <ul class="lang-cards">${LANGS.map((l) => `
    <li lang="${l}" class="nf"><strong>${esc(dicts[l].notFound.title)}</strong><span>${esc(dicts[l].notFound.text)}</span><a href="/${l}/" hreflang="${l}">${esc(dicts[l].notFound.home)} →</a></li>`).join('')}
  </ul>
</main>
</body>
</html>
`;

export function build() {
  const dicts = loadDicts();
  rmSync(DIST, { recursive: true, force: true });
  cpSync(join(ROOT, 'site'), DIST, { recursive: true });
  for (const l of LANGS) {
    mkdirSync(join(DIST, l), { recursive: true });
    writeFileSync(join(DIST, l, 'index.html'), renderPage(l, dicts));
  }
  writeFileSync(join(DIST, 'index.html'), renderRoot(dicts));
  writeFileSync(join(DIST, '404.html'), render404(dicts));
  return DIST;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log('Built', build());
