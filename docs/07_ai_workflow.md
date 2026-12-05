# Task 7. AI workflow and agentic code review

## 7.1 Tools (vibe-coding platform indication)

| Item | Value |
|---|---|
| Vibe-coding platform / tool | **Claude Code** in the Claude desktop app (Code tab), free/included plan — no subscription bought for this project |
| Model | Claude Opus 5.5 (`claude-opus-5-5`), shown in the app |
| Review agent | A separate general-purpose Claude subagent started from Claude Code with its own prompt (read-only) |
| Other tools | Node.js 24, Git, Microsoft Edge headless, the app's built-in Chromium browser for manual tests |
| Date | 05.12.2026 |

The complete prompts and responses (including every file the assistant wrote and every command it ran) are in `03_AI_Evidence.pdf`. The repository keeps only this summary, because the raw log contains the student ID from the first prompt.

## 7.2 AI-use record (seven meaningful exchanges)

Exchanges 1, 2 and 7 started from my own prompts (11 prompts in total in the log). Exchanges 3–6 are steps the agent ran inside the task from prompt 2: testing, debugging, review and refactoring. For each one, the evidence file records its exact tool inputs and outputs.

| # | Phase | Prompt (summary) | Output used | Problems found | Changes made by me / on my request | Verification |
|---|---|---|---|---|---|---|
| E1 | Planning | "Do this assignment by all requirements; ask if something is needed" + the TSIS PDF | Assignment read (55 slides), 4 design questions (stack, repository, login, reports), questionnaire for personal data | AI could not know my real data; it may not create hosting accounts or enter passwords | I chose: static HTML/CSS/JS, GitHub, no login, AI builds the PDFs; answered the questionnaire | Compared the questions with slides 17–35 |
| E2 | Implementation | My personal data (education, subjects, hobbies, projects, GitHub, photo, warm nostalgic style, Japanese) | `docs/01–03` first, then the JSON content, generator, CSS and JS. **First usable output = commit `48a4747`** | The generated text invented details ("we built game scenes", "labs on files and data"). An empty `status` key was never used. | Invented phrases rewritten; unused key removed; GitHub repositories checked to describe projects correctly (Capri is empty → "in development", no link) | Read every sentence against my answers; GitHub API listing |
| E3 | Testing | Write automated checks that trace to AC/NFR; test manually in a browser at 375 px and 1280 px | `tests/check.mjs` (AT-01…AT-14), manual tests MT-01…MT-12 | All tests passed first time, so I asked: do the tests catch anything at all? | Mutation check: a deliberately broken page made AT-06, AT-08 and AT-10 fail | `npm test` output; browser checks of `lang`, `localStorage`, scroll width |
| E4 | Debugging | Screenshots for the report came out cut on the right and one was blank | Diagnosis: headless Edge has a minimum window width (~500 px), and anchor screenshots render blank. These are tool artefacts, not site bugs | A layout bug was suspected at first | Mobile screenshots taken through a 375 px iframe. Same pages re-checked in a real browser (`scrollWidth ≤ innerWidth`) | Real-browser screenshot of `/ja/#projects` |
| E5 | Review | Agentic code review against requirements, security, accessibility, maintainability and translations, with repository map and constraints (context engineering) | 12 findings with file:line and evidence | Some findings needed verification (WebP claim, contrast numbers, cookie on the host) | See §7.4 | Byte header of the image (`RIFF…WEBP`), contrast recomputed (2.27:1), browser re-test |
| E6 | Refactoring / fixes | Apply accepted findings, keep tests green, update docs | Commit `8f59643`: scroll-spy for sections, focus ring, `aria-label`, dev-server hardening, WebP, CSP, 404 layout, translations; new test AT-15 | Agent suggested splitting `sections()` into 7 functions | Kept one template, corrected the doc and added a test instead (see §7.4) | `npm test` 15/15; scrolling to Subjects gives `/kk/#subjects` in the browser |

| E7 | Deployment / debugging | "I didn't quite understand what to do — do it yourself" (deployment) | The assistant drove the browser: free plan, GitHub repository `Madik890/personal-site`, FTPS upload script; I entered passwords, the captcha and the FTP password myself | The captcha did not load in the embedded browser (Cloudflare Turnstile error 300030). The first upload failed with FTP 530. On the live site the `#section` was rewritten near the page end. | Captcha done in my own browser. The script now trims the password and checks the login once first. The scroll-spy starts only after a manual scroll (D-12, D-13). | 12/12 files uploaded; DT-01…DT-08 on `https://24b031756.freedev.app/` |

## 7.3 Context engineering

* The assistant got the full assignment, then my answers, and wrote the requirements (`01_requirements.md`) **before** any code, so later prompts and the review could refer to stable IDs (FR-xx, AC-xx).
* `AGENTS.md` gives every agent the scope, the commands, a repository map, the conventions and the acceptance criteria. It also states the "do not" rules: no invented achievements, no student ID, no third-party requests.
* The review agent's prompt named the files to read (requirements, privacy, design, AGENTS.md), described the repository map and constraints (InfinityFree, no frameworks, strict CSP), and asked for findings with file:line and evidence. It did not just say "review my code".

## 7.4 Agentic review: decisions

| Finding | Decision | Reason and evidence |
|---|---|---|
| R-01 Language switch loses the section after scrolling | **Accepted** | Reproduced: the hash only changed on link click. Fix: IntersectionObserver + `history.replaceState`; verified `/kk/#subjects` after scroll. |
| R-02 Focus ring 2.27:1 (< 3:1) in light theme | **Accepted** | Recomputed: gold on paper 2.27:1, on card 2.56:1. The focus ring now uses `--accent` (5.09:1), and AT-12 checks it. |
| R-04 Language links named only "KK/RU/…" for screen readers | **Accepted** | The accessibility tree now shows the links as "Қазақша", "Русский", "English", "日本語". |
| R-05 Dev server crashes on a malformed URL, listens on all interfaces | **Accepted** | `/%E0%A4%A` now returns 400 instead of crashing. The server binds to 127.0.0.1. |
| R-09a `me.png` is really WebP | **Accepted** | The first bytes are `RIFF….WEBPVP8`. Renamed to `me.webp`; `AddType image/webp` added (required with `nosniff`). |
| R-06, R-07, R-08, R-10, R-12 (print, blink, 404 text, header wrap, translations) | **Accepted** | Small fixes, verified visually and by tests. AT-15 now catches unused text such as `notFound.home`. |
| R-03 Privacy text "no cookies" is false on InfinityFree | **Corrected** | The finding was right, but the agent itself was unsure of the exact cookie, so I did not name it. New text: "the site itself sets no cookies; the free host's security check may set one technical cookie". The NFR-06 limitation was added to risk R-04. |
| R-11 Split `sections()` into one function per section | **Corrected** | The real problem was that AGENTS.md promised something the code did not do. Splitting the template would add code without changing behaviour. I corrected AGENTS.md and added AT-15 (unused keys), which the agent also proposed. |
| R-12 (JA) Replace "オリンピアード" with "オリンピック" | **Corrected** | Plain "オリンピック" reads like the sports Olympics. I used "学術オリンピック" (academic olympiad). |
| R-09b Use absolute URLs in `hreflang` | **Rejected** | The final subdomain is only known after deployment. Browsers resolve root-relative links correctly. Search ranking is not a goal of this personal site (no requirement), and a hard-coded domain would add a configuration step that can break. Recorded as a known limitation. |
| R-11b Tests parse HTML with regular expressions | **Rejected (documented)** | A real HTML parser would be the first dependency in a project that has none (NFR-06/07). The generated HTML is produced by our own templates in a fixed format, and the mutation check showed the regexes catch the intended defects. |

## 7.5 My evaluation of the AI's work

* **Useful:** fast scaffolding, a consistent structure across four languages, tests that trace to requirements, and a review that found real defects the tests had missed (AC-03 after scrolling, focus contrast).
* **Needed correction:** invented details in descriptive text, an over-confident privacy claim, and translations that were literal from English (Japanese em-dash sentences, informal Kazakh "таңдасаң").
* **Rule I followed:** every claim on the site comes from my own answers or my public GitHub, and every important review finding was reproduced before I accepted it.
