# Chaitanya Bhardwaj — Portfolio

Static AI engineering portfolio and résumé sources.

- `site/` — homepage, four project pages, styles, contribution chart, and résumé download.
- `resume/main.tex` — updated LaTeX résumé draft featuring Cortex and Duet.
- `resume/current.docx` — Word résumé currently offered by the website. `site/resume-data.bin` contains the same bytes and is fetched by the browser download handler.

## Local preview

From the repository root, run:

```powershell
py -3 -m http.server 8766 --bind 127.0.0.1 --directory site
```

Open http://localhost:8766/. The site needs no build step. To compile the résumé, open `resume/main.tex` in a LaTeX editor or run `latexmk -pdf main.tex` from `resume/`.

Updating this repository does not deploy the website. The LaTeX draft is separate from the live résumé download.
