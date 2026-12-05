# Task 6. Testing, security and quality

Environment: Windows 11, Node.js 24, local server `npm run serve` (behaves like the host: `/xx/` → `index.html`, unknown path → `404.html` with status 404); Claude desktop built-in Chromium browser; Microsoft Edge (headless) for screenshots. Date: 05.12.2026.

## 6.1 Test cases

Automated tests (`npm test`, file `tests/check.mjs`) are marked **AT**; manual tests are marked **MT**. Deployed-site tests (**DT**) are run after upload (see `08_launch.md`).

| Test | Type | Category | Steps | Expected | Result |
|---|---|---|---|---|---|
| AT-01 | auto | Three-language | Compare key structure of 4 JSON files | Identical (99 keys) | PASS |
| AT-02 | auto | Three-language | Look for empty or still-English strings | None | PASS |
| AT-03 | auto | Language / encoding | `<html lang>` and `<meta charset="utf-8">` on every page | Correct | PASS |
| AT-04 | auto | Metadata | Translated, unique `<title>` per language | Correct | PASS |
| AT-05 | auto | Navigation | Switcher on every page links to all 4 languages | Present | PASS |
| AT-06 | auto | Links | All internal links, anchors and assets resolve | 121 refs OK | PASS |
| AT-07 | auto | Links / security | External links use HTTPS and `rel="noopener noreferrer"` | Yes | PASS |
| AT-08 | auto | Accessibility | Alt text, labels, one `h1`, skip link, unique ids | Yes | PASS |
| AT-09 | auto | Encoding | Kazakh letters (ә ғ қ ң ө ұ ү һ і), Cyrillic, Japanese present | Yes | PASS |
| AT-10 | auto | Privacy | No plain email, phone, student ID, third-party requests | None | PASS |
| AT-11 | auto | Performance / CSP | `dist/` < 200 KB, no inline script/style | 73 KB | PASS |
| AT-12 | auto | Accessibility | Contrast of text colour pairs, light + dark; focus ring uses --accent (≥ 3:1) | min 5.09:1 | PASS (focus check added after review R-02) |
| AT-13 | auto | Security | `.htaccess` has HTTPS redirect, CSP, 404 | Yes | PASS |
| AT-14 | auto | Quality | No secrets / placeholder text in source | None | PASS |
| AT-15 | auto | Maintainability | Every content string is rendered somewhere (no dead keys) | All used | PASS (added after review R-11) |
| MT-01 | manual | Navigation | Open `/`, click "English" | `/en/` opens | PASS |
| MT-02 | manual | Three-language switching | On `/en/#projects` (375 px) click "RU"; after fix R-01 also: scroll (not click) to Subjects on `/kk/`, URL becomes `/kk/#subjects` | `/ru/#projects`, `lang="ru"`, `localStorage.lang = "ru"` | PASS |
| MT-03 | manual | Language memory | Open `/` again after MT-02 | Redirect to `/ru/` | PASS |
| MT-04 | manual | Forms / error handling | Submit empty form on `/ru/#contact` | Russian errors under both fields, focus on "Name" | PASS |
| MT-05 | manual | Forms | Name `Test & <b>user</b>`, message with `?&subject=hack`, Send | No errors, status note shown, mail app opens; special characters stay inside the encoded body (no header injection) | PASS (note shown, no errors; opening of the mail app to be confirmed on the owner's device) |
| MT-06 | manual | Responsive | 375×812 on `/en/`, `/kk/`, `/ja/` | No horizontal scroll (`scrollWidth ≤ innerWidth`) | PASS |
| MT-07 | manual | Responsive | 1280×800 desktop on all pages | Two-column hero, card grids | PASS |
| MT-08 | manual | Error handling | Open `/no-such-page` | 404 page in 4 languages, HTTP 404 | PASS |
| MT-09 | manual | Accessibility | Keyboard: Tab from page load | Skip link appears, visible focus ring on links/buttons | PASS |
| MT-10 | manual | Theme | Light and dark colour scheme | Both readable | PASS |
| MT-11 | manual | Graceful failure | JS disabled | Content, nav and language links work; form hidden, email shown as text in `<noscript>` | PASS (by design, `hidden` form + noscript) |
| MT-12 | manual | Browser compatibility | Chromium (built-in browser), Edge 1xx | Same rendering | PASS; Firefox and mobile Safari — see user test |
| MT-13 | manual | Test with another person | Classmate uses the site on their phone (protocol below) | Can find education, switch language, send message | To be filled by owner |
| DT-01…DT-08 | deployed | Deployed-site checks | See `08_launch.md` | HTTPS, all languages, assets, 404, mobile, headers | PASS (06.12.2026), see `08_launch.md` |

Automated test evidence: output of `npm test` (15/15 passed) is in the report. The tests were also checked against a deliberately broken page (image without alt, broken link, plain email, student ID): AT-06, AT-08 and AT-10 failed as expected.

## 6.2 Requirements traceability

| AC | Requirement(s) | Test(s) | Result |
|---|---|---|---|
| AC-01 | FR-01 | MT-01, AT-05 | PASS |
| AC-02 | FR-01, FR-13 | MT-03 | PASS |
| AC-03 | FR-02, NFR-02 | MT-02, AT-03 | PASS |
| AC-04 | FR-04, FR-11 | AT-06, MT-07 | PASS |
| AC-05 | FR-05 | AT-01, MT-07 | PASS |
| AC-06 | FR-07 | AT-07 | PASS |
| AC-07 | FR-09 | MT-04 | PASS |
| AC-08 | FR-09 | MT-05 | PASS |
| AC-09 | NFR-01 | MT-06 | PASS |
| AC-10 | NFR-03, FR-11 | AT-08, AT-12, MT-09 | PASS |
| AC-11 | FR-10, NFR-04 | AT-10, manual read | PASS |
| AC-12 | FR-12 | MT-08 | PASS |
| — | NFR-05 | AT-07, AT-13, AT-14 | PASS |
| — | NFR-06 | AT-11 | PASS |
| — | NFR-07 | AT-01, AT-02 | PASS |
| — | NFR-08 | AT-09, MT-12 | PASS (partly — see limitations) |

## 6.3 Manual user test with another person (protocol)

Tester: a classmate (name kept private), own phone. Tasks: (1) open the site and pick a language; (2) find which school Madiyar finished; (3) switch to another language while in "Projects"; (4) open one project on GitHub; (5) send a test message with the form; (6) say what was confusing.

| Task | Success? | Time | Comment from tester | Defect / fix |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |

## 6.4 Defects found and corrections

| ID | Found by | Defect | Correction | Commit |
|---|---|---|---|---|
| D-01 | Owner review of AI output | Generated text invented details ("we built game scenes", "labs on files and data") not given by the owner | Rewritten to only what the owner said | first version |
| D-02 | Manual test of root page | FR-01 said "redirect to browser language", but AC-01 requires showing the choice | Root highlights browser language, redirects only to saved choice; docs updated | `test: automated checks…` |
| D-03 | Automated test AT-08 design | Contact form is useless without JS | Form is `hidden` by default and shown by JS; email shown in `<noscript>` | first version |
| D-04 | Screenshot run | Headless Edge has a minimum window width (~500 px), mobile screenshots were cut | Screenshots taken through a 375 px iframe (testing tool issue, not a site defect) | — |
| D-05 | Agentic review R-01 | Switching language after scrolling (not clicking) lost the section | Scroll-spy updates `#section` with `history.replaceState` | `fix: agentic review…` |
| D-06 | Agentic review R-02 | Focus ring 2.27:1 in light theme (< 3:1) | Focus ring uses `--accent` (5.09:1) + test | same |
| D-07 | Agentic review R-03 | Privacy text said "no cookies", but the host's security check sets one | Text reworded in 4 languages | same |
| D-08 | Agentic review R-04 | Language links announced as "KK", "RU" | `aria-label` with language name | same |
| D-09 | Agentic review R-05 | Dev server crashed on malformed URL | Decoding inside `try` → 400; bind to 127.0.0.1 | same |
| D-10 | Agentic review R-09 | `me.png` was really a WebP file | Renamed to `me.webp`, MIME type added | same |
| D-12 | Deployed test DT-03 | First upload failed with FTP 530 (login) | Upload script now trims the password and checks the login once before uploading; second run 12/12 | `chore: FTPS upload script…` |
| D-13 | Deployed test DT-03 | After opening `/en/#plans` near the page end, scroll-spy rewrote it to `#projects` | Scroll-spy starts only after the user scrolls by hand (wheel/touch/key) | `fix: keep anchor…` |
| D-11 | Agentic review R-06/07/08/10/12 | Print blank sections, endless blink, unused 404 text, header wrap, translation slips | Fixed | same |

## 6.5 Security and dependability review

| Area | Status |
|---|---|
| HTTPS | InfinityFree free SSL on the subdomain; `.htaccess` redirects HTTP→HTTPS (301) and sends HSTS. |
| Input validation | Form fields validated (length 2–60 / 10–1000, trimmed) on the client; values only used inside `encodeURIComponent` in a `mailto:` URL — never inserted into the page as HTML. All content is HTML-escaped at build time (`esc()`). |
| Headers | CSP `default-src 'self'` (no inline scripts), `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`. |
| Secret handling | No secrets exist in the project; `.gitignore` excludes `.env`; AT-14 scans for secret-like values. Hosting/FTP passwords are never written to the repository or the submission. |
| Authentication | Not used (out of scope) — no private area, so nothing to protect; no cosmetic login. |
| Graceful failure | Works without JS; custom 404; `localStorage` errors caught; IntersectionObserver fallback shows content. |
| Backup | Source in Git (local + GitHub remote); release archive `release/site-v1.0.zip` kept with the submission. |
