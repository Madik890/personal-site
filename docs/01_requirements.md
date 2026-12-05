# T1. Requirements baseline and Agile plan

Project: personal website of Yernazarov Madiyar (KBTU, SITE, Information Systems, 3rd year).
Hosting: InfinityFree free subdomain over HTTPS. Languages: Kazakh, Russian, English (+ Japanese, optional).

## 1. Audience, goals, scope

| Item | Description |
|---|---|
| Target audience | KBTU teachers and TAs (graders); classmates; future universities (AITU admissions) and game-industry employers/internship mentors. |
| User goals | G1 — learn in under a minute who Madiyar is and what he studies. G2 — see completed subjects and projects with honest descriptions. G3 — read everything in Kazakh, Russian or English. G4 — contact him without exposing extra personal data. |
| In scope | Static multilingual one-page-per-language website, language selector, education, subjects, interests, activities, projects, plans, contact form (mailto), privacy statement, 404 page, deployment to InfinityFree. |
| Out of scope (exclusions) | Authentication / private area, blog/CMS, database, server-side mail sending, analytics, cookies, comments, paid hosting or domain. |
| Constraints | Free InfinityFree hosting (static files + PHP only, no SSH, JS anti-bot check in front of the site); deadline 06.12.2026 23:59; individual work; no purchases; no private identifiers (student ID, phone, address, grades, documents). |

### Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | AI generates fabricated claims (fake awards, skills) | High | High | Every sentence reviewed against owner's answers; no competitions are claimed. |
| R-02 | Machine translation is wrong (especially Kazakh/Japanese) | Medium | Medium | Owner reviews KK/RU; automated key-parity test; consistent terminology table. |
| R-03 | Oversharing personal data | Medium | High | Data classification (Task 2); no student ID/phone on the page; email obfuscated. |
| R-04 | Hosting limitations (InfinityFree anti-bot JS, downtime) | Medium | Medium | Static site, no server dependencies; source backed up in Git; limitation documented. Known effect: the host's JS security check sets a technical cookie and blocks visitors without JavaScript, so NFR-06 "usable with JS disabled" holds for the site code but not behind InfinityFree's check. |
| R-05 | Deadline overrun | Medium | High | Two short iterations; MVP first, polish second. |
| R-06 | Broken links/assets after upload | Low | High | Relative paths, automated link check, post-deployment checks. |

## 2. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The root URL shows a home/language-selection page with links to Kazakh, Russian, English and Japanese versions; it redirects to the saved language, otherwise highlights the browser language. | Must |
| FR-02 | Every language page has a language switcher in the header that opens the same section in another language. | Must |
| FR-03 | The site shows a short introduction with name, photo and one-line description. | Must |
| FR-04 | The site shows education: KBTU, faculty (SITE), major (Information Systems), year, previous high school. | Must |
| FR-05 | The site lists completed subjects with an accurate short description of each. | Must |
| FR-06 | The site shows hobbies, achievements and extracurricular activities. | Must |
| FR-07 | The site lists projects with safe public GitHub links. | Must |
| FR-08 | The site shows future study and career plans. | Must |
| FR-09 | The site provides a contact form that validates input and opens the visitor's mail client (no server storage), plus a GitHub link. | Must |
| FR-10 | The site shows a short privacy statement. | Must |
| FR-11 | Navigation links scroll to each section; a "skip to content" link is available. | Should |
| FR-12 | A custom 404 page in all languages links back to the home page. | Should |
| FR-13 | The chosen language is remembered for the next visit (localStorage). | Could |

## 3. Non-functional requirements

| ID | Category | Requirement (measurable) |
|---|---|---|
| NFR-01 | Responsiveness | Layout works without horizontal scrolling from 320 px to 1920 px width. |
| NFR-02 | Usability | Every section is reachable in ≤ 2 clicks/taps from any page; the language switcher is visible at the top of every page. |
| NFR-03 | Accessibility | WCAG 2.1 AA basics: correct `lang`, alt text for all images, labels for all form fields, keyboard focus visible, colour contrast ≥ 4.5:1, `prefers-reduced-motion` respected. |
| NFR-04 | Privacy | No cookies, no analytics, no third-party requests; no phone, address, student ID, grades or documents published. |
| NFR-05 | Security | HTTPS enforced; restrictive Content-Security-Policy; no secrets in the repository; form input validated and only used inside an encoded `mailto:` link. |
| NFR-06 | Performance | Total page weight < 200 KB; no external fonts or frameworks; page usable with JS disabled. |
| NFR-07 | Maintainability | Content stored in one JSON file per language, separate from HTML generation and CSS; a test script checks translation completeness. |
| NFR-08 | Compatibility | Works in the latest Chrome, Edge, Firefox and mobile Safari/Chrome; UTF-8 renders Kazakh (ә, ғ, қ, ң, ө, ұ, ү, һ, і), Cyrillic and Japanese. |

## 4. User stories and acceptance criteria

| ID | User story | Acceptance criteria (Given / When / Then) | Traces to |
|---|---|---|---|
| US-01 | As a visitor, I want to choose my language on the first page, so that I can read the site comfortably. | **AC-01** Given I open the root URL with no saved choice, When the page loads, Then I see links to Қазақша, Русский, English, 日本語. **AC-02** Given I chose Russian before, When I open the root URL, Then I am redirected to /ru/. | FR-01, FR-13 |
| US-02 | As a visitor, I want to switch language on any page without getting lost. | **AC-03** Given I am in section "Projects" on /en/, When I click "RU", Then /ru/ opens at the same section and `<html lang="ru">`. | FR-02, NFR-02 |
| US-03 | As a teacher, I want to see the student's education quickly. | **AC-04** Given I open any language page, When I click "Education" in the menu, Then I see KBTU, SITE, Information Systems, 3rd year and BINOM school. | FR-04, FR-11 |
| US-04 | As a teacher, I want to see completed subjects and projects with honest descriptions. | **AC-05** Given I open the Subjects section, Then 5 subjects with descriptions are listed. **AC-06** Given I click a project link, Then the GitHub repository opens in a new tab with `rel="noopener"`. | FR-05, FR-07 |
| US-05 | As a recruiter, I want to contact Madiyar without filling long forms. | **AC-07** Given I leave the message empty, When I press Send, Then an error in the page language is shown next to the field and focus moves to it. **AC-08** Given valid input, When I press Send, Then my mail client opens with subject and text pre-filled. | FR-09 |
| US-06 | As a mobile user, I want the site to be readable on my phone. | **AC-09** Given a 375 px wide screen, When I open any page, Then there is no horizontal scrolling and the menu is usable. | NFR-01 |
| US-07 | As a keyboard / screen-reader user, I want to navigate the site. | **AC-10** Given I press Tab on page load, Then a "Skip to content" link appears; all images have alt text; all fields have labels. | NFR-03, FR-11 |
| US-08 | As a privacy-aware visitor, I want to know what data is collected. | **AC-11** Given I open the Contact section, Then a privacy statement says that no cookies/analytics are used and the form does not store data. | FR-10, NFR-04 |
| US-09 | As a visitor who mistyped a URL, I want to get back. | **AC-12** Given I open a non-existing URL, Then a 404 page in four languages with a link home is shown. | FR-12 |

## 5. Prioritized backlog and iterations

| # | Backlog item | Stories | Priority | Iteration |
|---|---|---|---|---|
| B-01 | Requirements, privacy review, design + UML | — | Must | 1 |
| B-02 | Content in EN, translation to RU/KK/JA | US-03, US-04 | Must | 1 |
| B-03 | Static generator, page layout, language switcher | US-01, US-02 | Must | 1 |
| B-04 | Warm "nostalgic" visual theme, responsive layout | US-06 | Must | 1 |
| B-05 | Contact form with validation and privacy statement | US-05, US-08 | Must | 1 |
| B-06 | Automated checks (translations, links, alt, lang) | US-07 | Must | 2 |
| B-07 | Agentic code review and fixes | all | Must | 2 |
| B-08 | 404 page, .htaccess (HTTPS, headers) | US-09 | Should | 2 |
| B-09 | Animations with reduced-motion support | — | Could | 2 |
| B-10 | Deployment to InfinityFree + post-deploy tests | all | Must | 2 |

### Iteration log (what changed after each supervision checkpoint)

| Iteration / checkpoint | Planned | Changes made |
|---|---|---|
| Iteration 1 → Checkpoint #01–#02 (requirements & design approval) | B-01…B-05 | Single-page-per-language design chosen instead of a JS-only switcher (works without JS, correct `lang` and metadata per page). Japanese added as the optional 4th language. Student ID removed from site content (private identifier). |
| Iteration 2 → Checkpoint #03–#04 (prototype & quality review) | B-06…B-10 | Fixes from the agentic review and tests applied (see `06_testing.md` and `07_ai_workflow.md`). |
| Checkpoint #05 (launch review) | Launch | Public URL, final commit and reflection recorded in `08_launch.md`. |
