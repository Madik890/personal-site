# Madiyar Yernazarov — personal website (SE TSIS #01)

A static personal website in **Kazakh, Russian, English and Japanese**, built with a documented vibe-coding workflow for the KBTU Software Engineering course (TSIS #01).

* Live: see `04_Demo.txt` / `docs/08_launch.md` (InfinityFree, HTTPS)
* Stack: HTML, CSS, vanilla JavaScript; Node.js script that pre-renders one page per language. No frameworks, no runtime dependencies.

## Commands

Requires Node.js ≥ 18. Nothing to install.

```bash
npm run build   # content/*.json + site/ -> dist/
npm test        # build + 15 automated checks (tests/check.mjs)
npm run serve   # preview dist/ at http://localhost:8080/
```

Deploy: upload the **contents** of `dist/` (including `.htaccess`) to `htdocs/` on InfinityFree.

## Structure

```
content/        kk.json ru.json en.json ja.json — all text (one file per language)
site/           static files copied as-is: assets/css, assets/js, assets/img, .htaccess
tools/          build.mjs (generator), serve.mjs (local preview)
tests/          check.mjs (automated checks)
docs/           requirements, privacy, design, UML (Mermaid), testing, AI workflow, launch
dist/           build output (not committed)
```

## Editing content

Change the text in `content/<lang>.json` — keep the same keys in all four files — then run `npm test`. The test fails if a key is missing, empty, or left in English.

## Licence and reused components

Code: MIT (see `LICENSE`). No third-party code, fonts, icons or images are bundled. The portrait `site/assets/img/me.webp` belongs to the site owner and is not covered by the MIT licence. Development-time tools: Node.js (MIT), Mermaid (MIT, for diagrams in the report), Microsoft Edge headless (screenshots/PDF).
