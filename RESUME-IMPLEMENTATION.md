# Portfolio résumé upgrade

The goal is to let someone skim the résumé on a phone, download a clean PDF, and verify the strongest claims in one click. Start with those three improvements. A short Duet walkthrough is an optional follow-up.

## Where the work belongs

| File | Role |
| --- | --- |
| `tools/content.mjs` | Existing project copy and links. Reuse verified project facts and URLs here. |
| `tools/build.mjs` | Generates the HTML in `site/`. Add the résumé page and shared navigation changes here so they survive a rebuild. |
| `site/style.css` | Shared styling. Add scoped résumé and print styles here. |
| `resume/current.docx` | Approved résumé currently offered by the site. |
| `resume/main.tex` | Revised LaTeX draft. Compare it with the approved DOCX before using it for published content. |
| `site/resume-data.bin` | Existing DOCX download payload. The build also emits a JSON representation used by the download workflow. |

## 1. Add a résumé page

1. Compare the DOCX and LaTeX draft. Check dates, role descriptions, project claims, contact details, and links. Use the approved DOCX as the baseline and review any newer facts before including them. Write the reviewed content once as structured data for the web page, with fields for dates, bullets, and evidence links.
2. Add the résumé template to `tools/build.mjs`, using the same page wrapper as the case studies. Generate `site/resume.html`. Link to that file first. Use the prettier `/resume` URL once it works on the actual Sites host as well as the local server.
3. Add a **Résumé** link to the shared header and make it available from the homepage contact section. Put **Download PDF** near the top of the résumé page when the PDF is ready. Keep the existing DOCX download available during the transition.
4. Use a strong name heading, a short role line, compact contact links, and clear section headings. Give dates a narrow column on desktop and stack them with their entries on mobile. Use the portfolio’s existing type and colors so the page feels like part of the site. Use semantic headings and bullet lists so the whole page works with keyboard navigation and without JavaScript.

## 2. Add a clean PDF

1. Export the approved résumé from Word, or compile the LaTeX version once its content is approved. Compare the final PDF with the web page before shipping. Aim for one page if the text fits at a comfortable size.
2. Give the PDF a descriptive filename such as `Chaitanya-Bhardwaj-Resume.pdf`. Place it in the hosting payload under `site/`, or have the build copy it there from `resume/` so the asset can be regenerated. Add a normal link to the file and check that the host serves it successfully.
3. Open the downloaded PDF. Verify that the text is selectable, the copied text reads in the right order, the links work, and the page has no clipping or odd breaks. If browser printing is supported as a secondary option, use `@media print` to hide navigation and interactive controls and keep the résumé content readable.
4. Whenever the résumé changes, update the web version and regenerate the PDF together. If the DOCX remains available as a second format, update it and its download payload from the same approved content.

## 3. Put evidence next to the strongest claims

- **Cortex.** Choose one bullet about your own contribution and attach a short link such as **View my PR**. Use the exact PR, commit, or diff that supports the bullet. A link to the upstream repository can still provide context on the case study.
- **Duet.** Attach **View source** to the relevant implementation or **See example run** to the walkthrough on the project page. Use the existing project source and validation notes to decide what is demonstrable.
- Start with one evidence link per flagship project. Check both links in a signed-out browser. Keep the wording precise about your role and what each artifact proves. If a public link is unavailable, use a real screenshot or an explanation that you can publish.

## 4. Optional polish for Duet

Add a native `<details>` section titled **Show example run** below the existing workflow on the Duet case study. Generate it from the case-study template and keep its example text in `tools/content.mjs`. Give it a stable anchor such as `#example-run` so the résumé can link directly to it. Put a one-sentence summary before the disclosure so the gist is visible immediately.

Show three short steps with actual sanitized output or a clearly labeled illustrative example.

| Step | What to show |
| --- | --- |
| Input | The task or problem passed into the workflow. |
| Handoff | What Antigravity produced and what Codex reviewed. |
| Result | Which checks ran and what evidence or state was saved. |

Use short, wrapping text or code snippets. A native disclosure provides a click, touch, and keyboard interaction with no additional JavaScript. Keep it small enough to read on a phone.

## Verification before release

From the repository root, rebuild and start the local preview.

```powershell
node tools/build.mjs
node tools/serve.mjs
```

- Open the homepage, résumé, and Duet case study in the local preview. Rebuild once more to confirm the résumé page and links survive generation.
- Check a narrow phone viewport and desktop. Tab through navigation, the PDF link, evidence links, and the Duet disclosure. Verify visible focus and check for horizontal scrolling.
- Check the PDF and both evidence destinations from a signed-out session. Verify that any older résumé links or DOCX download buttons you keep still work.
- Use the existing browser checks with `node review/verify.cjs` and extend them to cover the résumé route and PDF link if appropriate.
- Review the hosted version or staging preview for path resolution and download behavior before replacing the current live version.

## Research context

The last30days run returned six Hacker News items, with no cluster relevant enough to support a trend claim. Reddit returned HTTP 403. These recommendations come from the portfolio’s source and the résumé workflow already in place.
