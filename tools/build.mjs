import {readFile, writeFile} from 'node:fs/promises';
import {projects, openSource} from './content.mjs';

const github = 'https://github.com/Chaitanya-970';
const resume = '<a class="resume" href="resume-data.bin" data-resume download="Chaitanya Bhardwaj Resume.docx">Résumé <span aria-hidden="true">↓</span></a>';
const arrow = '<span aria-hidden="true">↗</span>';
const links = items => `<div class="links">${items.map(([url,text])=>`<a href="${url}">${text} ${arrow}</a>`).join('')}</div>`;
const stars = `<a class="stars" href="${github}/oracle-bot/stargazers">★ <span data-stars>39 GitHub stars (snapshot)</span></a>`;
const label = text => `<p class="label">${text}</p>`;
const previewNotes = {
  duet: ['Saved checkpoint', 'M6 24h17l8-11h19l8 11h19 M23 24v13h35V24'],
  summitsphere: ['Route diagram', 'M6 34 20 21l11 8L50 8l13 15 14-6 M9 42l16-9 8 6 17-18 12 12 16-5'],
  cortex: ['Routing diagram', 'M6 24h18m-5-5 5 5-5 5 M31 14h21v20H31z M58 24h18m-5-5 5 5-5 5'],
  'oracle-bot': ['Resume diagram', 'M7 15h69v18H7z M11 19h36v10H11z M54 24l5 5 9-10']
};
function visual(project, full = false) {
  if (!project.image) return `<figure class="specimen diagram" data-palette="${project.category}"><ol>${project.visual.map(step => `<li>${step}</li>`).join('')}</ol><figcaption>Workflow diagram</figcaption></figure>`;
  const [file,width,height,alt,caption] = project.image;
  return `<figure class="specimen photo${full ? ' full' : ''}"><img src="assets/${file}" width="${width}" height="${height}" alt="${alt}" decoding="async"><figcaption>${caption}</figcaption></figure>`;
}
function card(project) {
  const [note, drawing] = previewNotes[project.id];
  const url = project.id + '.html';
  const preview = 'preview-' + project.id;
  return `<article class="card" data-category="${project.category}">${visual(project)}
    <div class="card-copy">${label(project.kind)}<h3><a href="${url}">${project.name} ${arrow}</a></h3><p>${project.summary}</p>${project.id === 'oracle-bot' ? stars : ''}</div>
    <button class="preview-toggle" type="button" aria-label="Preview ${project.name}" aria-controls="${preview}" aria-expanded="false" hidden>Preview</button>
    <div class="project-preview" id="${preview}" hidden>
      <button class="preview-close" type="button" aria-label="Close preview">×</button>
      <div class="preview-art"><div class="preview-note"><small>${note}</small><svg viewBox="0 0 84 48" aria-hidden="true"><path d="${drawing}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></div>${visual(project)}</div>
      <div class="preview-copy">${label(project.kind)}<h3>${project.name}</h3><p>${project.summary}</p>${project.id === 'oracle-bot' ? stars : ''}<a class="resume" href="${url}">Explore ${project.name} ${arrow}</a></div>
    </div></article>`;
}
function document(title, body, home = false) {
 const root = home ? '' : './';
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name="description" content="Chaitanya Bhardwaj’s software engineering portfolio. Selected projects, open-source contributions and contact."><meta name="theme-color" content="#f6f7fc">
<link rel="icon" href="mark.svg"><link rel="stylesheet" href="style.css"><script defer src="site.js"></script></head>
<body id="top"><a class="skip" href="#main">Skip to content</a><header class="shell mast"><a class="brand" href="${root}#top" aria-label="Chaitanya Bhardwaj home">CB<span>.</span></a>
<nav aria-label="Main navigation"><a href="${root}#work">Projects</a><a href="${root}#open-source">Open source</a><a href="${root}#contact">Contact</a></nav>${resume}</header>
<main id="main" class="shell">${body}</main><footer class="shell footer"><span>Chaitanya Bhardwaj</span><a href="#top">Back to top ↑</a></footer>
<p id="download-status" class="shell" role="status"></p></body></html>`;
}
const home = `
<section class="intro" aria-labelledby="title"><div>${label('Software engineering / AI tooling')}<h1 id="title">Chaitanya<br>Bhardwaj<span>.</span></h1></div>
<div class="intro-copy"><p>I build tools for coding agents, browser automation, and the web.</p><div class="links"><a href="#work">Explore projects ↓</a><a href="${github}">GitHub ${arrow}</a></div></div></section>
<section id="work" class="section"><div class="section-head"><div><h2>Selected work</h2></div>
<div class="filters" aria-label="Filter projects" role="group" hidden>${[['all','All'],['agents','Agent tooling'],['web','Web'],['automation','Automation']].map(([id,name])=>`<button type="button" data-filter="${id}" aria-pressed="${id==='all'}">${name}</button>`).join('')}</div></div>
<p class="visually-hidden" data-filter-status role="status"></p>
<div class="grid">${projects.map(card).join('')}</div></section>
<section id="open-source" class="section"><div class="section-head"><div><h2>Open source</h2></div></div><div class="split"><ul class="contributions">${openSource.map(([name,desc,url])=>`<li><a href="${url}">${name} ${arrow}</a><span>${desc}</span></li>`).join('')}</ul>
<figure class="calendar" data-calendar><figcaption><strong>GitHub contributions</strong><p data-calendar-status role="status"></p></figcaption><div class="calendar-plot" hidden></div><a href="${github}#js-contribution-activity">View calendar on GitHub ${arrow}</a></figure></div></section>
<section id="background" class="section split"><div>${label('Background')}<h2>Outside the repo</h2><p>I study computer science at Manipal University Jaipur (CGPA 8.74) and serve as Senior Coordinator on the IEEE Computer Society technical team.</p></div>
<div id="skills"><h3>Tools I use</h3><p>Rust, Python, C++, JavaScript · React, Node.js, Express, MongoDB · RAG, agent workflows, MCP, Playwright · Foundations in machine learning and computer vision.</p></div></section>
<section id="contact" class="section split contact"><div><h2>Get in touch</h2><p>Open to paid, remote, part-time AI engineering internships.</p><div class="links"><a href="mailto:chaitanya.2502051805@muj.manipal.edu">Email me ${arrow}</a>${resume}</div></div>
<nav aria-label="Online profiles">${links([[github,'GitHub'],['https://www.linkedin.com/in/chaitanya-bhardwaj-1a1a81372/','LinkedIn'],['https://leetcode.com/u/CZoV7jWXRY/','LeetCode'],['https://codeforces.com/profile/Chaitanya97','Codeforces']])}</nav></section>`;
const write = (path, text) => writeFile(new URL('../site/' + path, import.meta.url), text);
await write('index.html', document('Chaitanya Bhardwaj · Software Engineering', home, true));
for (const [index, project] of projects.entries()) {
  const next=projects[(index+1)%projects.length];
  const body=`<a class="back" href="./#work">← All projects</a><section class="case-intro"><div>${label(project.kind)}<h1>${project.name}</h1><p class="lede">${project.summary}</p><p class="stack">${project.stack}</p>${project.links.length ? links(project.links) : ''}${project.id==='oracle-bot'?stars:''}${project.detail?`<p class="stack">${project.detail}</p>`:''}</div>${visual(project,true)}</section>
  <section class="section notes" aria-label="Engineering notes">${project.notes.map(([title,copy])=>`<article><h2>${title}</h2><p>${copy}</p></article>`).join('')}</section>
  <section class="section walkthrough" data-walkthrough><div><h2>How it works</h2><p>Follow the workflow step by step.</p></div><div class="steps">${project.steps.map(([name,copy],i)=>`<details open><summary><span>0${i+1}</span> ${name}</summary><p>${copy}</p></details>`).join('')}</div></section>
  <nav class="section next" aria-label="More work"><a href="./#work">← All projects</a><a href="${next.id}.html">Next: ${next.name} →</a></nav>`;
  await write(project.id+'.html', document(project.name+' · Chaitanya Bhardwaj',body));
}
const bytes=await readFile(new URL('../resume/current.docx',import.meta.url));
await write('resume-data.json',JSON.stringify({docx:bytes.toString('base64')}));
