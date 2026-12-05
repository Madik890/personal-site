# AGENTS.md — instructions for AI coding agents

## Scope
Personal website of Madiyar Yernazarov (KBTU, Information Systems, 3rd year) for SE TSIS #01. Static site, four languages: `kk`, `ru`, `en`, `ja`. Requirements: `docs/01_requirements.md` (FR-xx, NFR-xx, US-xx, AC-xx). Privacy rules: `docs/02_content_privacy.md`.

**Do not**: add frameworks, external fonts/CDNs, analytics, cookies, trackers or server code; publish the student ID, phone, address, grades or the full email address in HTML; invent achievements, skills or facts — every claim must come from the owner.

## Commands
- `npm run build` — generate `dist/`
- `npm test` — build + automated checks; must print `15/15 passed`
- `npm run serve` — local preview on port 8080

## Repository map
- `content/*.json` — all visible text; identical key structure in every language
- `tools/build.mjs` — HTML generation: `head`, `header`, `sections` (all page sections in one template), `footer`, `renderRoot`, `render404`
- `site/assets/css/style.css` — theme (CSS variables, light + dark), layout
- `site/assets/js/main.js` — language memory, form validation, reveal animation
- `site/assets/js/root.js` — root page redirect to saved language
- `site/.htaccess` — HTTPS redirect, security headers, 404
- `tests/check.mjs` — automated checks AT-01…AT-15

## Conventions
- Semantic HTML, one `<h1>` per page, labels for all fields, `alt` for all images.
- No inline `<script>`/`style=` (CSP `script-src 'self'; style-src 'self'`).
- Root-absolute asset paths (`/assets/...`) — the site is served from the domain root.
- Escape all content with `esc()` in `build.mjs`.
- Section IDs are the same in all languages: about, education, subjects, interests, projects, plans, contact.
- Commit messages: `type: summary` (feat, fix, docs, test, refactor, chore).

## Acceptance criteria
A change is done when `npm test` passes, the page works at 375 px and 1280 px wide, every language still switches to the same section, and AC-01…AC-12 in `docs/01_requirements.md` still hold.
