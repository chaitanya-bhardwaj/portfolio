# Chaitanya Bhardwaj Portfolio

A software engineering portfolio with four case studies, a project filter, and a live Oracle Bot star count. The case studies and contribution snapshot are readable in the generated HTML. Each workflow also works as native expandable sections without JavaScript.

## Run locally

From the repository root:

```powershell
node tools/build.mjs
node tools/serve.mjs 8770
```

Open [the local preview](http://127.0.0.1:8770/). Both extensionless project paths and the original .html URLs work on the preview server. The hosting payload is the generated `site/` directory. No application server or credentials are required to host it.

- Edit project copy in `tools/content.mjs` and shared page markup in `tools/build.mjs`.
- `site/site.js` handles project filtering, workflow steps, the public GitHub star count, and the résumé download.
- `resume/current.docx` supplies the browser download. The LaTeX draft is separate.
- `review/` contains the three design concepts, captures, and verification notes.
