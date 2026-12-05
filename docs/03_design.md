# Task 3. Software design and UML

## 3.1 Sitemap

```
/                     Home: language selection (auto-redirect to saved/browser language)
├── /kk/              Қазақша  ─┐
├── /ru/              Русский   │ each page has the same sections:
├── /en/              English   │  #about · #education · #subjects · #interests
├── /ja/              日本語    ─┘  #projects · #plans · #contact (+ privacy)
└── /404.html         Not found (4 languages, link home)
```

Mermaid source: `docs/uml/sitemap.mmd`.

## 3.2 Low-fidelity wireframes

Desktop (≥ 900 px):

```
+--------------------------------------------------------------+
| M. Yernazarov     About Education Subjects ... Contact  KK RU EN JA |
+--------------------------------------------------------------+
|  [ pixel portrait ]   Hi, I'm Madiyar                         |
|                       3rd-year IS student at KBTU ...         |
|                       [ Projects ]  [ Contact ]               |
+--------------------------------------------------------------+
|  Education          | card KBTU         | card High school   |
+--------------------------------------------------------------+
|  Subjects   [card] [card] [card]                              |
|             [card] [card]                                     |
+--------------------------------------------------------------+
|  Interests: Hobbies | Activities | Achievements (3 columns)  |
+--------------------------------------------------------------+
|  Projects   [card + link] [card + link] [card] [card]         |
+--------------------------------------------------------------+
|  Plans (timeline: now → AITU → game developer)                |
+--------------------------------------------------------------+
|  Contact form (name, message, Send)  |  GitHub, privacy text |
+--------------------------------------------------------------+
|  footer: © 2026 · privacy · source licence                   |
+--------------------------------------------------------------+
```

Mobile (≤ 600 px):

```
+------------------------+
| M. Yernazarov          |
| KK RU EN JA            |
| About Educ… (scroll →) |
+------------------------+
| [ portrait ]           |
| Hi, I'm Madiyar        |
| text…                  |
| [Projects] [Contact]   |
+------------------------+
| Education card         |
| High school card       |
+------------------------+
| Subject cards (1 col)  |
+------------------------+
| ... same order ...     |
+------------------------+
| Contact form (1 col)   |
+------------------------+
```

## 3.3 Architecture

Static site generated at build time:

```
content/*.json  ──►  tools/build.mjs (Node, no dependencies)  ──►  dist/  ──► upload to InfinityFree htdocs
                     │  renders one HTML page per language
                     │  copies site/ (CSS, JS, images, .htaccess)
site/assets/css/style.css   presentation
site/assets/js/main.js      behaviour: language memory, switcher keeps #section, form validation, reveal animation
```

* **Pages/components**: header (brand, language switcher, section nav), hero, education, subjects, interests, projects, plans, contact (form + privacy), footer. Each component is one render function in `tools/build.mjs`.
* **Navigation**: in-page anchors (`#education` …) with identical IDs in all languages, sticky header, skip link.
* **Language switching**: each language is a real URL (`/kk/`, `/ru/`, `/en/`, `/ja/`) with `<html lang>`, translated `<title>`/description and `hreflang` alternates. The switcher is a list of normal links (works without JS); `main.js` appends the current `#section` and saves the choice to `localStorage` (key `lang`). The root page redirects to the saved language; with no saved choice it shows four language cards and highlights the one matching `navigator.languages`.
* **Storage**: no database and no server storage. Content in JSON files in Git; only `localStorage.lang` on the client. The contact form builds a `mailto:` URL; nothing is sent to the server.

UML (editable Mermaid sources in `docs/uml/`):

* `use-case.mmd` — use-case diagram (visitor, teacher, owner).
* `sequence-language-switch.mmd` — sequence diagram of language switching.
* `components.mmd` — component/class diagram of the generator and front-end.

## 3.4 Design decisions and trade-offs

| ID | Decision | Alternatives | Trade-off |
|---|---|---|---|
| DD-01 | Pre-render one static HTML page per language with a small Node script. | (a) one page + JS swaps text from JSON; (b) PHP `?lang=` | + works without JS, correct `lang`/title/metadata per language, search-engine friendly, nothing to break on the server. − needs a build step before upload; four HTML files instead of one. |
| DD-02 | No CSS/JS framework, system fonts only. | Bootstrap/Tailwind, Google Fonts | + tiny pages (< 200 KB), no third-party requests (privacy), no licences to track, CSP can be strict. − more hand-written CSS; fonts differ slightly between OSes. |
| DD-03 | Contact form opens a `mailto:` link instead of server-side mailing. | PHP `mail()` (blocked on InfinityFree free plan), third-party form service | + no stored personal data, no spam endpoint, no third party. − requires a mail client on the visitor's device; the GitHub link is offered as an alternative. |
| DD-04 | Content in JSON per language, separate from HTML/CSS. | Hard-coded text in HTML | + translators edit one file; test can compare keys. − one more layer to understand. |

### Reuse and licences

No third-party code is bundled. Reused tools only at development time: Node.js (MIT) for the build/test scripts, Mermaid (MIT) for rendering diagrams in the report, Microsoft Edge headless for screenshots/PDF. Project code: MIT (`LICENSE`).
