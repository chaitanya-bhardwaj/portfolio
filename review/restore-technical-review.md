# Assessment B — technical evidence

Target: immutable baseline C:/Users/LOQ/Documents/Codex/portfolio-478cf4c/site on port 8772. Final detector deferred until implementation is complete.

## Browser availability
Fresh in-app browser tab attempt timed out after 30 seconds and reset its kernel without returning a page. No browser verification or overlay is claimed. Parent confirmed native browser unavailable and requested waiting for parent-run authorized browser tests.

## Baseline source observations (not browser-verified)
- Native links/buttons, labels, skip link, global focus-visible, preview Escape dismissal/focus restoration are present.
- Preview auto-opens on mouse artwork hover, blurs surrounding content; explicit activation focuses its close control. Test closure on hover/focus exit, Escape restoration, sticky-header overlap, and final-link reachability at 390/1440 px.
- Filter aria-pressed and live project-count status exist. Test closure of active previews while filtering.
- Dimensions and alt text present on project images; duplicated hidden preview imagery needs actual network measurement rather than inferred cost.
- Narrow navigation labels use .56rem (8.96 CSS px), captions .68rem (10.88px): legibility risk independent of contrast.
- Calendar hides generated daily grid with aria-hidden=true; daily count/date is mouse title only. Aggregate status remains accessible, but daily inspection has no equivalent keyboard/screen-reader surface.
- Deferred theme initialization reads localStorage. Dark-mode contrast needs inspection of hard-coded illustration surfaces and placeholders.
- Contact form labels, required/email/max-length constraints and clear mailto explanation exist. It retains values and creates a prepared-email retry link. Test validation and encoded draft without sending.
- No-JS filters/theme/previews stay hidden, case-study links remain usable. Contact form has no action/method: no-JS submit defaults to GET current page instead of preparing email. Existing direct mailto link is available elsewhere.
- aria-current follows URL hash rather than ordinary scrolling; Home can remain highlighted while viewing lower sections.
- Resume binary default fallback plus JS base64-docx download need byte verification and failure-state checks.

## Pending
Parent baseline/after browser screenshots and tests; one final-code Impeccable detector invocation. No deployment or implementation edits performed.
