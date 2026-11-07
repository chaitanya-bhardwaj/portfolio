# Chaitanya Bhardwaj Portfolio

A software engineering portfolio with four case studies, interactive project previews, and live GitHub activity. The case studies and project links are readable in the generated HTML. Each workflow also works as native expandable sections without JavaScript.

## Run locally

From the repository root:

```powershell
node tools/build.mjs
node tools/serve.mjs 8771
```

Open [the local preview](http://127.0.0.1:8771/). Both extensionless project paths and the original .html URLs work on the preview server. The server fetches the public GitHub contribution calendar and caches it for ten minutes. Static hosting can serve the generated `site/` directory and link directly to GitHub. An embedded live calendar requires the same-origin `/api/github-contributions` endpoint.

- Edit project copy in `tools/content.mjs` and shared page markup in `tools/build.mjs`.
- `site/site.js` handles project previews and filters, workflow steps, the contribution calendar, the Oracle Bot star count, and the résumé download.
- `resume/current.docx` supplies the browser download. The LaTeX draft is separate.
- `review/` contains the three design concepts, captures, and verification notes.

## Live OSS and review

`/api/github-oss` qualifies merged PRs against public, organization-owned, non-fork upstream repositories with more than100 stars. It excludes personal repositories and Cortex, caches ten minutes, and refreshes while the page is visible. Use authenticated GitHub CLI (`gh auth login`) or a server-only `GITHUB_TOKEN`; credentials never reach browser code. Static hosting requires equivalent API routes for live data.

Run `node --test tools/github-oss.test.mjs`. Browser audit dependencies: `npm ci --prefix review/tooling`; with the local server running use `node review/restore-functional.mjs` and `node review/sol-regressions.mjs`. Scripts use installed Windows Edge. See `review/restore-review/REPORT.md` and `index.html` for results and visual comparisons.

## Contact form

Prepare email opens a choice between an email app and sending from the site. Visitors can also copy the draft into webmail. For long messages, the form asks visitors to copy the text before opening their email app. Sending from the site becomes available once the deployed build has an EmailJS configuration.

To enable in-page sending, connect a sending service in EmailJS and create a contact template. Set the template's To field to the portfolio's university email address, use `{{user_email}}` for Reply To, and include `{{user_name}}`, `{{user_email}}`, and `{{message}}` in the template. Use a fixed recipient and escaped template variables. Configure the allowed origins in EmailJS where supported, including the exact local origin for a delivery test and the production origin for the deployed site.

Set these public identifiers in the hosting platform’s build environment before running `node tools/build.mjs`. Deploy the generated `site/` directory. Visitors can use the published form directly.

- `PORTFOLIO_EMAILJS_SERVICE_ID`
- `PORTFOLIO_EMAILJS_TEMPLATE_ID`
- `PORTFOLIO_EMAILJS_PUBLIC_KEY`

The form uses the [EmailJS send endpoint](https://www.emailjs.com/docs/rest-api/send/). With the preview server running, `node review/contact-verify.mjs` tests draft handling and simulates the provider responses locally. To verify mailbox delivery, use your own EmailJS configuration and send a test message to your own inbox.
