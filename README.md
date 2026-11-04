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
