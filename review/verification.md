# Local verification

The original live site loaded in Edge. [Desktop baseline](previews/live-1440.png) · [Mobile baseline](previews/live-390.png)

## Production build and browser checks

- `node tools/build.mjs` generated the five pages. All 25 page and viewport combinations loaded at 360, 390, 768, 1024, and 1440 CSS pixels without horizontal overflow. The homepage was visually inspected at all five widths. [Responsive contact sheet](previews/responsive-overview.png)
- Verified extensionless project paths, .html paths, homepage anchors, internal links, image decoding, and the email link. Confirmed that no Cortex PR or issue links appear on the site.
- Verified the keyboard skip link, visible focus, all four project filters, and all three workflow stages on each project. Tested the filters and SummitSphere workflow with simulated touch. With JavaScript disabled, all four cards and all workflow text are readable. Reduced motion removes transitions.
- Verified the Word résumé download matched `resume/current.docx` byte for byte in Edge. Firefox and third-party download managers were outside this test.
- Tested the Oracle Bot count with both a successful response and an unavailable API. The live count displayed 39 stars. The chart is a dated snapshot. Public links for SummitSphere, Cortex and Oracle Bot responded. GitHub CLI confirmed the Duet repository is private, so its link is kept in the internal design review only. LinkedIn, LeetCode and Codeforces blocked the automated check. [External link checks](external.json)
- Main text, muted card text and lime action text measured 15.51:1, 8.55:1 and 14.23:1 against their respective backgrounds. Dark text on the lime button measured 13.57:1.
- Huashu Design lint passed after increasing label and caption sizes. Its remaining advisory flags concern linked image assets, system fonts, the accent dot, and category labels. Those are intentional choices for a hosted site with no font downloads.

## Paired mobile performance

Huashu Flash alternated ten successful runs per version against the same local server, using fresh browser contexts, the 390 × 844 viewport, and its Fast 4G profile. The ready condition was a parsed page with the name and a project link present. It does not measure live hosting latency or time to use an external demo.

| Metric | Before | Redesign |
| --- | ---: | ---: |
| Ready p50 | 131.0 ms | 117.3 ms |
| Ready p75 | 136.4 ms | 140.7 ms |
| Ready p95 | 160.5 ms | 152.5 ms |
| Largest Contentful Paint p75 | 282 ms | 227 ms |
| Transferred bytes p75 | 47,329 | 77,889 |

The redesign painted its largest element 55 ms sooner at p75. The ready p75 was 4.3 ms slower, and the project imagery increased transfer size. WebP encoding cut the two source screenshots from 254 KB to 59 KB combined. Deferring the contribution chart cut about 24 KB from the initial transfer measured in the first redesign run. [Raw paired samples](flash-mobile.json)
