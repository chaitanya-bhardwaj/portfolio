# GPT-6.1 Sol final review

Reviewed commit `7668d2a` against approved baseline `478cf4c`. Inspected the fresh desktop and mobile screenshots and independently exercised the local preview in headless Edge.

## Findings

- **P2 — Artwork hover intercepts the full-size screenshot link.** In SummitSphere at 1440px, moving to the card caption initially hit the anchor. After 450ms at the same coordinates, the hit target was the preview overlay. The preview has another full-size link, but its caption moves to a different spot. Moving quickly from the artwork to the project title also still opened the overlay after the pointer had left the artwork. The timer starts at `site/site.js:68` and only cancels on card exit at `site/site.js:71`. Schedule hover on the artwork surface outside interactive controls and cancel the pending reveal when leaving that surface.
- **P2 — The Last 12 months view includes GitHub's leading calendar padding dates in the selected period.** On November 7, 2026, the live chart rendered 371 days starting November 2, 2025. November 2–6 were before the inclusive 12-month cutoff and contributed zero to today's total. The chart and both metrics use the same array, so a nonzero out-of-period day would inflate the totals. Trim the default window before plotting or aggregating at `site/site.js:113`.
- **P2, inherited — A dark-theme preview dims background text and live controls below contrast requirements.** Axe found no issues in the dark idle state. Opening SummitSphere reported low contrast in the dimmed backdrop, including 2.98:1 for project descriptions and 3.35:1 for other cards' case-study links. The backdrop CSS at `site/style.css:115` predates this commit. The preview itself remained readable.

## Verified

- Desktop mouse hover opens and leaves smoothly. Keyboard Enter opens the preview, Tab reaches its case study, and Escape closes it and restores focus. A 320px touch emulation opened and closed via the buttons with reduced motion, no animation, no document overflow, and six 44px-high mobile navigation targets.
- The supplied 390px and 1440px captures show equal project card dimensions. Desktop contact cards and form share the same top and bottom edges. The requested Focus card and skill plus markers are gone, and the masthead brand period, résumé, and coding links are present.
- The live calendar year choices returned 11 contributions over 365 dates for 2025 and 419 over 311 dates for 2026. The default returned 428 contributions. The merged-OSS total rendered 20 and the refreshed list showed eight upstream repositories. The qualification test passed for public organization ownership, fork and Cortex exclusions, a strict greater-than-100 star threshold, and merged PR deduplication.
- Findings apply to the local Node-served preview. No source or deployment changes were made.

