# Restore and targeted verification

Approved baseline: 478cf4c. Backup: remote branch codex/backup-before-requested-restore-8d46839. Restore commit151c783; annotation fixes7668d2a; independent review fixes603e74f. No deployment changed.

## Nine annotations

1. Contact: equal desktop columns and aligned 2×2 contact cards; sensible phone stacking.
2. Skills: removed decorative plus prefixes.
3. About: removed Focus block; retained education and IEEE role.
4. OSS: explicit section title and live repository list with checked time and ten-minute refresh.
5. Calendar: GitHub green palette, clearer scale, period summary and accessible horizontal scrolling.
6. Followers replaced with merged OSS PRs. Count only public organization-owned non-fork repositories with >100 stars; own repositories and Cortex excluded. Current snapshot:20 across8 repositories.
7. GitHub footer: clear account identity and profile/contribution actions.
8. Previews: eased opening/closing, canceled abandoned hover, retained touch button, keyboard dismissal and reduced motion. Full-size screenshot links remain clickable.
9. Brand: visible trailing period.

## Preserved prior requirements

Four equal project cards, detailed previews and all case-study routes; approved project order; Oracle-only project star count; authentic screenshots and labeled diagram; real GitHub activity and year choices; no Cortex PR details; Poppins and approved neutral design; CB monogram; skills with basic ML/CV and RAG; CGPA8.74 and IEEE role; AI engineering internship contact copy; Word résumé in contact; LeetCode and Codeforces. The existing approved résumé is unchanged; the LaTeX draft has not replaced it without review.

## Verification

Production generator and meaningful OSS qualification unit tests pass. All five routes checked at360,390,768,1024,1440px: no horizontal overflow, images decode. Four cards have identical dimensions at390 and1440px. Keyboard Enter/Tab/Escape, focus restoration, mouse/touch preview, filters, reduced motion, calendar years and Word download byte equality pass. No-JavaScript case-study links and static walkthrough remain usable. Contact validation checked without sending email.

axe: baseline phone calendar had one scrollable-region-focusable violation; final phone/desktop and dark idle/active preview have zero tested violations. In-app browser manual skip navigation and Escape/focus restoration also passed.

| Lighthouse local run | Performance | Accessibility |
|---|---:|---:|
| before mobile | 100 | 100 |
| before desktop | 100 | 100 |
| after mobile | 100 | 100 |
| after desktop | 100 | 100 |

These are single comparable local runs, not a claim of guaranteed scores on every device/network. Full JSON retained. Independent GPT-6.1 Sol identified three issues: screenshot hover hit-target replacement, five extra calendar dates, and dark preview backdrop contrast. All fixed with a dedicated regression test. Independent design review used saved renders where its browser connection was unavailable; it did not claim a live manual audit.

## Review artifacts and limits

Open index.html here for before/after sections; final full-page renders include all five widths. Test scripts and lockfile live under review/. GitHub API availability and rates remain external dependencies; failures show honest unavailable status. Contact prepares a draft in the visitor's email app, it does not send server-side. External project applications were not exhaustively end-to-end tested. No blanket perfection claim.

## Impeccable detector synthesis

Final detector ran once in the parent after the technical review agent remained unavailable. Raw advisory output is saved in impeccable-detector.json. Verified placeholder contrast and tiny screenshot/calendar/monogram labels received scoped readability fixes. Kept the approved hero eyebrow and existing surfaces; the no-inset heuristic on the centered circular monogram is not a rendered collision, and the section border warning describes the deliberately aligned section boundary. These heuristic style warnings are not accessibility test failures. The detector output predates the resulting typography corrections; browser regression and axe were rerun afterward.
