# Chaitanya Bhardwaj Portfolio

AI engineering portfolio with a Cortex runtime walkthrough and live public GitHub data. The case studies, contribution snapshot and résumé are included in the generated pages and assets.

## Build and preview

From the repository root:

```powershell
node tools/build.mjs
node tools/serve.mjs
```

Open [the local preview](http://127.0.0.1:8766/). Pass a different port as the first argument to the preview server if needed. It serves both extensionless project URLs and the original .html URLs.

- `tools/content.mjs` holds the project copy and source links.
- `tools/build.mjs` generates the five HTML pages in `site/`. This directory is the hosting payload.
- `site/site.js` adds the walkthrough controls and fetches public GitHub data. The browser requests the Oracle Bot star count on page load and merged PRs when asked. No credentials are required. The contribution chart is a dated snapshot.
- `resume/current.docx` is the approved download. `site/resume-data.bin` contains the same bytes. The revised LaTeX draft is separate in `resume/main.tex`.
- `review/` contains the design directions, previews and verification results.

For browser checks, run `node review/verify.cjs` with Playwright installed and its Chromium browser available. Set `PLAYWRIGHT_MODULE` and `EDGE_PATH` to use a local Playwright installation and Edge instead.
