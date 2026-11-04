# Local verification

## Build and layout

`node tools/build.mjs` generated all five pages. Playwright drove headless Microsoft Edge at 360, 390, 768, 1024 and 1440 CSS pixels. All 25 page and viewport combinations returned HTTP 200 with no horizontal overflow. I inspected the homepage and Cortex captures across the five widths and the three concepts at mobile and desktop sizes.

- Homepage and Cortex: [360](previews/home-360.png) / [360 Cortex](previews/cortex-360.png), [390](previews/home-390.png) / [390 Cortex](previews/cortex-390.png), [768](previews/home-768.png) / [768 Cortex](previews/cortex-768.png), [1024](previews/home-1024.png) / [1024 Cortex](previews/cortex-1024.png), [1440](previews/home-1440.png) / [1440 Cortex](previews/cortex-1440.png).
- Other case studies: [Duet mobile](previews/duet-390.png), [SummitSphere mobile](previews/summitsphere-390.png), [Oracle Bot mobile](previews/oracle-bot-390.png). Matching 1440 px captures sit in the same folder.
- Before: [live desktop](previews/before-1440.png) and [live mobile](previews/before-390.png).

## Behavior and accessibility

- Verified local project links, extensionless routes, existing .html paths, homepage anchors, the Cortex image and the email link. Verified the SummitSphere demo responded and captured the search interface. This did not exercise sign-in or booking.
- Tested the skip link and visible focus with the keyboard. Activated each Cortex stage with Space and a simulated touch tap. Exactly one stage and its matching diagram node were active. Stage controls measured at least 44 CSS pixels tall on mobile.
- With JavaScript disabled, all four stages and references were visible. With reduced motion enabled, the controls had zero transition duration.
- Measured key text contrast ratios of 15.71:1 for ink on paper, 6.84:1 for muted text on paper, 8.15:1 for cobalt on paper and 8.88:1 for white text on cobalt. The focus outline on paper measured 6.27:1.
- Verified successful and unavailable GitHub UI states with intercepted responses. The public GitHub repository and search endpoints both returned 200. A real browser session on the local preview also displayed 39 Oracle Bot stars and five merged PRs.
- Verified the downloaded Word file matched the current résumé byte for byte. An attachment fetch was intercepted in the browser during the first run, so the page now fetches a generated JSON payload and assembles the Word file in the browser. Actual Firefox and third-party download-manager behavior were outside this Edge test.
- LinkedIn, LeetCode and Codeforces denied the automated request. Their existing URLs were retained. [External checks](external.json)

## Comparable performance

Five navigations per version at 1440 px in the same browser and local preview setup. The median DOMContentLoaded result was 67 ms before and 58 ms after. The homepage HTML went from 11,725 to 7,640 bytes, while the new 135 KB Cortex screenshot adds image weight. These local numbers are a development comparison and do not measure hosting latency or overall page load time. [Raw samples](local-performance.json)
