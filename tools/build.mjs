import { readFile, writeFile } from 'node:fs/promises';
import { github, projects, stages, upstream } from './content.mjs';

const link = ([href, label]) => `<a href="${href}">${label} <span aria-hidden="true">↗</span></a>`;
const links = items => `<div class="links">${items.map(link).join('')}</div>`;
const download = '<a class="button" href="resume-data.bin" download="Chaitanya Bhardwaj Resume.docx" data-resume>Download résumé <span aria-hidden="true">↓</span></a>';
const merged = github + '/pulls?q=is%3Apr+is%3Amerged+author%3AChaitanya-970';
const profile = github + '/Chaitanya-970';
const email = 'chaitanya.2502051805@muj.manipal.edu';
const index = './';
const label = text => `<p class="label">${text}</p>`;
const stars = `<a class="stars" href="${profile}/oracle-bot/stargazers"><span aria-hidden="true">★</span> <span data-stars>39 GitHub stars (snapshot)</span></a>`;
const screenshot = `<figure class="artifact"><div class="artifact-bar"><span>FIG. 01</span><span>cortex / terminal</span></div><img src="assets/cortex-tui.png" width="1024" height="683" alt="Cortex terminal welcome screen with the Cortex wordmark and command suggestions"><figcaption>Screenshot from the <a href="${github}/x1-xh/cortex/blob/main/assets/cortex-tui.png">upstream Cortex repository</a></figcaption></figure>`;
const summitShot = `<figure class="artifact"><div class="artifact-bar"><span>FIG. 02</span><span>summitsphere / search</span></div><img src="assets/summitsphere-demo.png" width="1280" height="800" alt="SummitSphere’s trek search with location, difficulty, duration and sorting filters"><figcaption>Search interface from the <a href="https://summitsphere-gamma.vercel.app/">live SummitSphere demo</a></figcaption></figure>`;
const flow = project => `<figure class="flow"><figcaption>Workflow</figcaption><ol>${project.flow.map(step => `<li>${step}</li>`).join('')}</ol></figure>`;

function page(title, description, content, home = false) {
  const base = home ? '' : index;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<meta name="theme-color" content="#f4f5f8"><link rel="icon" href="mark.svg" type="image/svg+xml"><link rel="stylesheet" href="style.css"><script src="site.js" defer></script></head>
<body id="top"><a class="skip" href="#main">Skip to content</a>
<header class="shell header"><a class="brand" href="${base}#top" aria-label="Chaitanya Bhardwaj home">CB<span>.</span></a><nav aria-label="Main navigation"><a href="${base}#work">Work</a><a href="${base}#open-source">Open source</a><a href="${base}#contact">Contact</a></nav>${download}</header>
<main id="main" class="shell">${content}</main>
<footer class="shell footer"><span>Chaitanya Bhardwaj</span><a href="#top">Back to top ↑</a></footer><p id="download-status" class="sr-only" role="status"></p></body></html>`;
}

const home = `
<section class="hero" aria-labelledby="home-heading">
  <div class="hero-copy">${label('Chaitanya Bhardwaj / AI engineering')}<h1 id="home-heading">I build tools for AI agents.</h1>
    <p>My work ranges from routing tasks in a Rust agent runtime to checking what two coding agents found during a shared investigation.</p>
    <a class="button" href="#work">Explore selected work <span aria-hidden="true">↓</span></a>
  </div>
  <div class="hero-evidence">${screenshot}<a class="artifact-link" href="cortex.html"><span>Start here <strong>Cortex case study</strong></span><span aria-hidden="true">→</span></a></div>
</section>
<section class="section" id="work" aria-labelledby="work-heading">
<div class="section-head"><div>${label('01 / Projects')}<h2 id="work-heading">Selected work</h2></div>${link([profile + '?tab=repositories', 'All repositories'])}</div>
<div class="project-list">${projects.map((p, i) => `<article class="project-row"><span class="number">0${i + 1}</span><div>${label(p.kind)}<h3><a href="${p.id}.html">${p.name} <span aria-hidden="true">→</span></a></h3></div><div><p>${p.intro}</p>${p.id === 'oracle-bot' ? stars : ''}${i === 0 ? '<p class="note">Flagship case study · Interactive runtime walkthrough</p>' : ''}</div></article>`).join('')}</div>
</section>
<section class="section" id="open-source" aria-labelledby="oss-heading">
<div class="section-head"><div>${label('02 / Upstream work')}<h2 id="oss-heading">Open source</h2></div>${link([merged, 'All merged PRs'])}</div>
<div class="oss"><div><ul class="upstream">${upstream.map(([name, detail, url]) => `<li>${link([url, name])}${detail ? `<span>${detail}</span>` : ''}</li>`).join('')}</ul></div>
<div class="oss-side"><figure class="calendar"><figcaption>GitHub activity <span>04 May–04 Nov 2026 snapshot</span></figcaption><img src="github-contributions.svg" width="440" height="127" alt="GitHub contribution heatmap for May to November 2026">${link([profile + '#js-contribution-activity', 'Full calendar on GitHub'])}</figure>
<div class="activity" data-activity hidden><button class="secondary" type="button">Load latest merged PRs</button><p role="status"></p><ul></ul></div></div></div>
</section>
<section class="section background" id="background"><div>${label('03 / Background')}<h2>Beyond the repo</h2><p>I study computer science at Manipal University Jaipur (CGPA 8.74) and serve as Senior Coordinator on the IEEE Computer Society technical team.</p></div><div id="skills"><h3>Tools I use</h3><p>Rust, Python, C++, JavaScript · React, Node.js, Express, MongoDB · RAG, agent workflows, MCP, Playwright · Foundations in machine learning and computer vision.</p></div></section>
<section class="section contact" id="contact"><div>${label('04 / Contact')}<h2>Get in touch</h2><p>Open to paid, remote, part-time AI engineering internships.</p><div class="links"><a href="mailto:${email}">Email me <span aria-hidden="true">↗</span></a>${download}</div></div>
<nav aria-label="Online profiles">${links([[profile, 'GitHub'], ['https://www.linkedin.com/in/chaitanya-bhardwaj-1a1a81372/', 'LinkedIn'], ['https://leetcode.com/u/CZoV7jWXRY/', 'LeetCode'], ['https://codeforces.com/profile/Chaitanya97', 'Codeforces']])}</nav></section>`;

const walkthrough = `<section class="section walkthrough" aria-labelledby="runtime-heading" data-walkthrough>
<div class="section-head"><div>${label('Runtime walkthrough')}<h2 id="runtime-heading">Follow the boundaries</h2></div></div>
<p class="runtime-intro">Four views into the runtime, based on merged changes. This is a conceptual diagram of the components.</p>
<div class="step-controls" role="group" aria-label="Walkthrough stages" hidden>${stages.map(([name], i) => `<button type="button" data-step="${i}" aria-pressed="${i === 0}" aria-controls="step-${i}"><span>0${i + 1}</span> ${name}</button>`).join('')}</div>
<ol class="runtime-map" aria-label="Runtime components">${stages.map(([name], i) => `<li><span>0${i + 1}</span>${name}</li>`).join('')}</ol><div class="step-panels">${stages.map(([name, title, copy, refs], i) => `<section class="step-panel" id="step-${i}">${label(`0${i + 1} / ${name}`)}<h3>${title}</h3><p>${copy}</p>${links(refs)}</section>`).join('')}</div></section>`;

await writeFile(new URL('../site/index.html', import.meta.url), page('Chaitanya Bhardwaj · AI Engineering', 'AI engineering portfolio of Chaitanya Bhardwaj, with case studies in agent runtimes and developer tooling.', home, true));
for (const project of projects) {
  const position = projects.indexOf(project) + 1;
  const next = projects[position % projects.length];
  const body = `<a class="back" href="./#work">← Selected work</a>
<section class="case-hero"><div>${label(`0${position} / ${project.kind}`)}<h1>${project.name}</h1><p class="lede">${project.intro}</p>${links(project.links)}${project.id === 'oracle-bot' ? stars : ''}${project.note ? `<p class="note">${project.note}</p>` : ''}</div>${position === 1 ? screenshot : project.id === 'summitsphere' ? summitShot : flow(project)}</section>
${position === 1 ? walkthrough : ''}
<section class="section case-notes" aria-label="Engineering notes">${project.sections.map(([heading, copy]) => `<article><h2>${heading}</h2><p>${copy}</p></article>`).join('')}</section>
<nav class="next" aria-label="Continue exploring"><a href="./#work">← All work</a><a href="${next.id}.html">Next: ${next.name} →</a></nav>`;
  await writeFile(new URL(`../site/${project.id}.html`, import.meta.url), page(`${project.name} · Chaitanya Bhardwaj`, project.intro, body));
}



const resume = await readFile(new URL('../site/resume-data.bin', import.meta.url));
await writeFile(new URL('../site/resume-data.json', import.meta.url), JSON.stringify({ docx: resume.toString('base64') }));
