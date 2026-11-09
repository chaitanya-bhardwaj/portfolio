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

The GitHub counts refresh from the public GitHub API in the browser and reuse verified results for one hour. The homepage starts with dated counts from a bundled snapshot, so the counts stay visible if GitHub is unreachable. Merged PRs must be in public, organization-owned, non-fork upstream repositories with more than 100 stars. Personal repositories and Cortex are excluded. Run `node tools/refresh-github-snapshot.mjs` with the authenticated GitHub CLI to regenerate the snapshot before a release. The deployed Worker serves the dated snapshot from its profile and OSS API endpoints when no optional server-side `GITHUB_TOKEN` is configured.

Run `node --test tools/github-oss.test.mjs`. Browser audit dependencies: `npm ci --prefix review/tooling`; with the local server running use `node review/restore-functional.mjs` and `node review/sol-regressions.mjs`. Scripts use installed Windows Edge. See `review/restore-review/REPORT.md` and `index.html` for results and visual comparisons.

## Contact form

Prepare email opens a choice between an email app and sending from the site. Visitors can also copy the draft into webmail. For long messages, the form asks visitors to copy the text before opening their email app.

Direct sending requires the Node 24 server in `tools/serve.mjs`. A static upload of `site/` supports email drafts and copying. Run `node tools/build.mjs` before deployment. Set `PORTFOLIO_HOST=0.0.0.0` if your host requires it. The server reads the platform's `PORT` when no port is passed as an argument.

Connect a sending service in EmailJS and create a contact template. Set To to the university inbox, use `{{user_email}}` for Reply To, and include escaped `{{user_name}}`, `{{user_email}}`, and `{{message}}` variables. Keep the recipient fixed and turn off automatic replies. In EmailJS Account Security, enable API access for non-browser applications and require the private key. This ensures direct provider calls also require a credential held by the server.

Set these variables in the server runtime environment. The browser receives only a flag indicating whether sending is available.

- `PORTFOLIO_EMAILJS_SERVICE_ID`
- `PORTFOLIO_EMAILJS_TEMPLATE_ID`
- `PORTFOLIO_EMAILJS_PUBLIC_KEY`
- `PORTFOLIO_EMAILJS_PRIVATE_KEY`
- `PORTFOLIO_CONTACT_ORIGIN` set to the exact public origin with no trailing slash
- `PORTFOLIO_CONTACT_DB` set to a SQLite file on a persistent volume outside the public site directory

The database stores hashed connection identifiers and reply email addresses with timestamps. The form permits three send attempts per rolling minute and five per rolling day for each connection or reply address. The site also permits at most one attempt every two seconds, ten per rolling day, and 150 per rolling 31 days. Failed attempts count because the provider may have processed them. Run the service as one instance on its persistent volume so all requests share the same counters. Leave `PORTFOLIO_CONTACT_TRUST_PROXY` unset unless the server is reachable only through a trusted reverse proxy that appends the actual client IP as the last value in `X-Forwarded-For`. If deployed behind such a proxy, set it to `1` for per-visitor connection limits.

Run `node --test tools/contact.test.mjs` for server tests. With the preview running, `node review/contact-verify.mjs` tests the two choices and simulates delivery responses. Confirm inbox delivery with your own EmailJS account after deployment.

## Cloudflare Pages

The public portfolio is at [chaitanya-bhardwaj.pages.dev](https://chaitanya-bhardwaj.pages.dev/). Pages serves the static site and forwards API requests to the Worker through the binding in `cloudflare/pages/wrangler.json`. To publish an update, build from the repository root with `node tools/build.mjs` and deploy the Worker with `npx wrangler@4 deploy`. Then run `npx wrangler@4 pages deploy --project-name chaitanya-bhardwaj --branch main` from `cloudflare/pages`.

## Cloudflare Workers

The Worker serves `site/` as static assets and handles the GitHub and contact APIs. Run `node tools/build.mjs`, then use `npx wrangler@4 deploy --dry-run` to check the bundle or `npx wrangler@4 dev` for a local preview. The existing Node preview remains available. See the [Workers asset routing docs](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/).

For direct sending, create a D1 database on the Workers Free plan and add a `d1_databases` entry in `wrangler.json` with `binding` set to `CONTACT_DB`, your `database_name` and `database_id`, and `migrations_dir` set to `cloudflare/migrations`. Apply the schema with `npx wrangler@4 d1 migrations apply CONTACT_DB --remote`. The Worker uses the same validation and quotas as the Node preview and stores its counters in D1. See [D1 setup](https://developers.cloudflare.com/d1/get-started/).

Configure the EmailJS template described above. In the Worker settings, set the four `PORTFOLIO_EMAILJS_*` values and `PORTFOLIO_CONTACT_ORIGIN` to the exact deployed HTTPS origin. Set the private key as a Worker secret. The D1 binding replaces `PORTFOLIO_CONTACT_DB`, and Cloudflare supplies the connecting IP. Optionally add `GITHUB_TOKEN` as a Worker secret to raise the GitHub API limits. See [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/).

Deploy with `npx wrangler@4 deploy` once the desired account and settings are ready. Verify `GET /api/contact` returns `{ "available": true }` before testing live inbox delivery. Until the settings are present, visitors can still open or copy their email draft.

Run `node --test cloudflare/contact.test.mjs tools/contact.test.mjs tools/github-oss.test.mjs` for local validation of both contact adapters and the GitHub contribution filtering.
