# Task 8. Deployment, launch evidence and reflection

## 8.1 Deployment procedure (InfinityFree, free)

1. Create a free InfinityFree account (2FA on), then **Create Account → free subdomain** (for example `madiyar-yernazarov.freedev.app` or another free InfinityFree domain). No purchase.
2. Control panel → **SSL Certificates** → issue the free certificate for the subdomain, and wait until it shows as active.
3. On the computer: `npm test` (must print 15/15), then upload with `powershell -File tools/upload-ftp.ps1 -User if0_XXXXXXXX` (FTPS, password typed at the prompt, never stored), or upload `release/site-v1.0.zip` (the contents of `dist/`): **File Manager → htdocs → Upload → extract**, or FTP (FileZilla, FTPS). Make sure `.htaccess`, `index.html`, `404.html`, `kk/`, `ru/`, `en/`, `ja/` and `assets/` sit directly in `htdocs/`. Delete InfinityFree's default `index2.html` if present.
4. Open `https://24b031756.freedev.app/` and run the deployed checks DT-01…DT-08 below.

## 8.2 Deployed-site checks

| Test | Check | Expected | Result |
|---|---|---|---|
| DT-01 | `http://24b031756.freedev.app/` | Redirects to `https://…` (padlock) | PASS — redirected to `https://24b031756.freedev.app/` |
| DT-02 | `/kk/`, `/ru/`, `/en/`, `/ja/` | Load; Kazakh letters ә ғ қ ң ө ұ ү һ і and Japanese display correctly | PASS — all 200, correct `lang` and titles, `charset=UTF-8`, Kazakh letters present |
| DT-03 | Language switcher on each page | Same section in the other language | PASS (`/en/#plans` → `/ja/#projects` case found and fixed, see D-13). Host limitation: on the very first visit to a page the host's security check (`?i=1`) drops the `#section` |
| DT-04 | Photo, favicon, CSS, JS | No missing assets (DevTools → Network: no 404) | PASS — CSS, JS, `me.webp` (image/webp), favicon all 200 |
| DT-05 | `/missing-page` | Custom 404 page | PASS — HTTP 404 with the 4-language page |
| DT-06 | Phone (real device) | No horizontal scroll, menu usable, form works | PASS at 375×812 emulation (`scrollWidth ≤ innerWidth`); real phone — owner |
| DT-07 | Contact form | Mail app opens with pre-filled message | Form shown and validated; opening the mail app — owner's device |
| DT-08 | Response headers (DevTools → Network → document) | `content-security-policy`, `x-content-type-options` present | PASS — CSP, HSTS, nosniff, X-Frame-Options DENY, Referrer-Policy all sent |

## 8.3 Launch record

| Item | Value |
|---|---|
| Public URL | https://24b031756.freedev.app |
| Final commit | `git rev-parse --short HEAD` → see `04_Demo.txt` |
| Release tag / archive | `v1.0`, `release/site-v1.0.zip` |
| Launch date | 06.12.2026 |
| Screenshots | `docs/screenshots/` — local build and `deployed-*.png` from the live site |
| Hosting limitations | InfinityFree free plan: a JavaScript security check runs before the first visit and sets a technical cookie, and visitors with JS disabled or automated tools cannot pass it. No server-side mail. Daily hits limit. Possible short downtime. The free subdomain name is decided by the host. |

## 8.4 Reflection

When I started, I only had the assignment slides and a vague idea of a "personal website". My first prompt to Claude Code was very short: do the assignment and ask me if something is needed. The assistant did not generate a website right away. It read all 55 slides and asked me four design questions first, then asked for my real data. That changed my idea of vibe coding: the AI can write code fast, but it cannot know what is true about me. The most important input was my own answers.

From the first prompt to launch, the project changed in several ways. The requirements were written before the code, and they became the reference for everything after that. The first plan was a JavaScript language switcher. It became one pre-rendered page per language, because then each language has the correct `lang`, title and description, and the site also works without JavaScript. The first version of the texts contained small invented details, like "we built game scenes" in Unreal Engine and "labs on files and data". I did not say these things, so they were removed. The privacy statement first said "no cookies", and the review showed this is not fully true on InfinityFree. The student ID that I gave in my prompt was not put on the site, because it is a private identifier.

I verified the work in three ways. First, the automated checks: 15 tests for translations, links, accessibility, privacy, performance, contrast and security headers. Because all tests passed at the first run, I was suspicious and broke a page on purpose to see that the tests really fail. Second, manual tests in a browser on a phone-sized and a desktop screen: language switching, the language memory, the form errors in Russian, the 404 page. Third, a separate AI agent reviewed the code. It found real problems that my tests did not cover: the switcher lost the section after scrolling, the focus outline had too little contrast, the photo was a WebP file with a PNG name, and the dev server could be crashed by a bad URL. I reproduced each important finding before fixing it, and I rejected two suggestions with reasons.

Some limitations remain. The InfinityFree security check blocks visitors without JavaScript and sets its own cookie, so one of my non-functional requirements is only partly met on this host. The `hreflang` links are relative. The Kazakh and Japanese translations were checked by me and by the review agent, but not by a native-speaker teacher. The test with another person and the checks on Firefox and iPhone Safari depend on the deployed site.

My next improvement would be a small "projects" page for Capri when the assistant has real code, with screenshots from my Unreal Engine work. That would connect the site better to my goal of becoming a game developer. I would also ask a Japanese speaker to review the Japanese version. The main lesson for me: AI makes coding faster, but responsibility does not move to the AI. Requirements, checking and honest content are still my job.
