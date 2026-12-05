# Task 2. Content, privacy and ethics

## 2.1 Content inventory (all languages)

Every text item exists in `content/en.json`, `content/ru.json`, `content/kk.json`, `content/ja.json` under the same key; `tests/check.mjs` fails if a key is missing or empty in any language.

| Content item | Key(s) | EN | RU | KK | JA | Source / owner |
|---|---|---|---|---|---|---|
| Page title, description (metadata) | `meta.*` | ✔ | ✔ | ✔ | ✔ | Written by owner with AI assistance |
| Navigation labels, skip link, language label | `nav.*` | ✔ | ✔ | ✔ | ✔ | Same |
| Introduction | `hero.*` | ✔ | ✔ | ✔ | ✔ | Owner's answers |
| Education (KBTU, SITE, Information Systems, 3rd year, BINOM school) | `education.*` | ✔ | ✔ | ✔ | ✔ | Owner's answers |
| Completed subjects (5) | `subjects.*` | ✔ | ✔ | ✔ | ✔ | Owner's own opinions about the courses |
| Hobbies, activities, achievements | `interests.*` | ✔ | ✔ | ✔ | ✔ | Owner's answers |
| Projects (Capri, Phone shop, Programming Principles labs, this site) | `projects.*` | ✔ | ✔ | ✔ | ✔ | Owner's GitHub (public repositories) |
| Future plans | `plans.*` | ✔ | ✔ | ✔ | ✔ | Owner's answers |
| Contact form labels, buttons, validation messages | `contact.*` | ✔ | ✔ | ✔ | ✔ | Written by owner with AI assistance |
| Privacy statement | `contact.privacy*` | ✔ | ✔ | ✔ | ✔ | Same |
| 404 page | `notFound.*` | ✔ | ✔ | ✔ | ✔ | Same |

### External items

| Item | File | Source | Owner / licence |
|---|---|---|---|
| Profile picture (pixel-art portrait) | `site/assets/img/me.webp` | Provided by the site owner | Owner of the website (to be confirmed by owner — see note) |
| Favicon (pixel heart / letter "M") | `site/assets/img/favicon.svg` | Drawn in SVG code for this project | Owner, MIT |
| Icons | none — text labels and Unicode symbols only | — | — |
| Fonts | none downloaded — system font stacks | — | — |
| CSS/JS frameworks | none | — | — |
| Certificates | none published | — | — |

> Note: if the portrait was not drawn by the owner (for example, generated or drawn by another person), the source and permission must be written here before launch.

## 2.2 Classification of personal details

| Detail | Classification | Decision |
|---|---|---|
| Full name (Yernazarov Madiyar) | Public | Published |
| University, faculty, major, year | Public | Published |
| Previous high school name and city | Public | Published |
| Hobbies (piano, drawing) | Public | Published |
| Opinions about courses | Public | Published, phrased respectfully, no teacher names |
| Public GitHub profile and repositories | Public | Published (only public repos) |
| Email address | Public (limited) | Published only via an obfuscated link/form, not as plain text in HTML |
| Portrait | Public (stylised, pixel-art) | Published |
| Future university plan (AITU) | Public | Published |
| Student ID (24B…) | Private (owner's decision for the domain) | **Omitted** from page content. The owner chose it as the free subdomain `24b031756.freedev.app`, following the course example `YourStudentID.freedev.app`; it is not repeated anywhere on the pages (checked by AT-10). |
| Date of birth / age | Private | Omitted |
| Phone number, home address | Private | Omitted |
| Grades, transcripts, ID documents | Private | Omitted |
| Name of the celebrity interviewed, people at events | Other persons | Omitted — no permission obtained, so no names or photos of other people are published |
| Lecturer names | Other persons | Omitted |

## 2.3 Privacy and ethical risk assessment

| Risk | Assessment | Measures |
|---|---|---|
| **Oversharing** | A personal site invites too much detail (age, ID, phone). The email in plain text attracts spam bots. | Only the classified-public data is shown; email is built by JavaScript from parts and is not stored as one string in HTML; no student ID on the page. |
| **Copyright** | Images, icons and fonts from the internet may be copyrighted. | No third-party images, icons, fonts or frameworks; the favicon is original SVG; the portrait is owner-provided. The code is MIT-licensed. |
| **False claims** | AI tools tend to invent achievements ("won olympiad", "expert in…"). | Achievements section honestly says no competitions were entered; all claims are from the owner's answers; reviewed sentence by sentence. Capri is described as "in development" because its repository is still empty. |
| **Bias in generated text** | Generated text can be over-promotional, stereotyped or culturally off in translation (e.g. Japanese politeness levels, Kazakh terms). | Neutral tone chosen; the owner reviews RU/KK text; Japanese uses neutral です/ます style; course opinions kept personal ("for me…") and not insulting. |
| **Account security** | Hosting, GitHub and email accounts could be taken over; passwords could leak into the repo or report. | 2FA recommended for GitHub, Gmail and InfinityFree; no passwords or FTP credentials stored in the repository or submission (`.gitignore`, review of the diff); FTP over FTPS/File Manager only. |

## 2.4 Contact method

The Contact section offers (1) a form that validates input and opens the visitor's own email program with a pre-filled message — nothing is sent to or stored on the server; and (2) a link to the public GitHub profile. No phone number, messenger account or address is published.
