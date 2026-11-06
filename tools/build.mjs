import {readFile, writeFile} from 'node:fs/promises';
import {projects, openSource} from './content.mjs';

const github = 'https://github.com/Chaitanya-970';
const resume = '<a class="resume" href="resume-data.bin" data-resume download="Chaitanya Bhardwaj Resume.docx">Résumé <span aria-hidden="true">↓</span></a>';
const arrow = '<span aria-hidden="true">↗</span>';
const links = items => `<div class="links">${items.map(([url,text])=>`<a href="${url}">${text} ${arrow}</a>`).join('')}</div>`;
const stars = `<a class="stars" href="${github}/oracle-bot/stargazers">★ <span data-stars>39 GitHub stars (snapshot)</span></a>`;
const label = text => `<p class="label">${text}</p>`;
const paths = {home:'m3 10 9-7 9 7v10H3z M9 20v-7h6v7',about:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a8 8 0 0 1 16 0v2',oss:'m3 17 6-6 4 4 8-10 M15 5h6v6',work:'M3 4h18v16H3z M3 15l5-5 5 6 3-3 5 5 M16 8h.01',skills:'m14 6 4-3 3 3-3 4-4-1-8 12-3-3 12-8z',contact:'m3 3 19 9-19 9 4-9z M7 12h15',github:'M8 20c-5 1-5-3-7-3 M8 22v-4c-6-2-5-8-3-10L5 3l5 2h4l5-2v5c3 4 1 9-3 10v4',mail:'M3 5h18v14H3z m0 0 9 8 9-8',linkedin:'M4 9v11 M4 4v1 M10 20V9h5v2c6-5 6 1 6 9 M15 11v9',resume:'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8'};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.work}"/></svg>`;
const highlights = {
 duet: {role:'Designed and built the coordinator', points:['Bounded investigations with a separate review step','Atomic JSON checkpoints for restart recovery','Predefined checks keep handoffs reproducible'], evidence:'Tested on Linux; native Windows remains unverified.'},
 summitsphere:{role:'Solo full-stack development',points:['Location, difficulty and duration search','Route maps, weather and booking flow','Admin review before community treks go public'],evidence:'Try the live demo. Allow ~20 seconds for the backend.'},
 cortex:{role:'Rust runtime contributor',points:['Agent lifecycle and capability registration','Task routing with bounded inboxes','External MCP tools in the native registry'],evidence:'Explore the runtime code and architecture.'},
 'oracle-bot':{role:'Built and packaged the Windows utility',points:['Playwright reads course progress and skips completed work','Resumes interrupted assessments','Pauses for a verified replacement when API quota runs out'],evidence:'Desktop screenshot from the repository; full Windows workflow unverified.'}
};
function visual(project, full = false) {
  if (!project.image) return `<figure class="specimen diagram" data-palette="${project.category}"><ol>${project.visual.map(step => `<li>${step}</li>`).join('')}</ol><figcaption>Workflow diagram</figcaption></figure>`;
  const [file,width,height,alt,caption] = project.image;
  return `<figure class="specimen photo${full ? ' full' : ''}"><img src="assets/${file}" width="${width}" height="${height}" alt="${alt}" decoding="async"><figcaption>${caption}</figcaption></figure>`;
}
function card(project) {
  const detail = highlights[project.id];
  const url = project.id + '.html';
  const preview = 'preview-' + project.id;
  return `<article class="card" data-category="${project.category}">${visual(project)}
    <div class="card-copy">${label(project.kind)}<h3><a href="${url}">${project.name} ${arrow}</a></h3><p>${project.summary}</p>${project.id === 'oracle-bot' ? stars : ''}</div>
    <button class="preview-toggle" type="button" aria-label="Preview ${project.name}" aria-controls="${preview}" aria-expanded="false" hidden>Preview</button>
    <div class="project-preview" id="${preview}" hidden>
      <button class="preview-close" type="button" aria-label="Close preview">×</button>
      <div class="preview-art">${visual(project)}</div>
      <div class="preview-copy">${label(project.kind)}<h3>${project.name}</h3><p class="preview-role">${detail.role}</p><ul class="preview-points">${detail.points.map(point=>`<li>${point}</li>`).join('')}</ul><div class="tech-tags">${project.stack.split(' · ').map(tag=>`<span>${tag}</span>`).join('')}</div><p class="preview-evidence">${detail.evidence}</p>${project.id === 'oracle-bot' ? stars : ''}<div class="preview-actions"><a class="resume" href="${url}">Read case study ${arrow}</a>${project.links.length?`<a href="${project.links[0][0]}">${project.links[0][1]} ${arrow}</a>`:''}</div></div>
    </div></article>`;
}
function document(title, body, home = false) {
 const root = home ? '' : './';
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name="description" content="Chaitanya Bhardwaj’s software engineering portfolio. Selected projects, open-source contributions and contact."><meta name="theme-color" content="#f7f8f9">
<link rel="icon" href="mark.svg"><link rel="stylesheet" href="style.css"><script defer src="site.js"></script></head>
<body id="top"><a class="skip" href="#main">Skip to content</a><header class="shell mast"><a class="brand" href="${root}#top">Chaitanya Bhardwaj</a><nav aria-label="Main navigation">${[['top','Home','home'],['background','About','about'],['open-source','Open Source','oss'],['work','Projects','work'],['skills','Skills','skills'],['contact','Contact Me','contact']].map(([id,text,glyph])=>`<a href="${root}#${id}">${icon(glyph)}<span>${text}</span></a>`).join('')}</nav><button class="theme-toggle" aria-label="Switch to dark theme" aria-pressed="false" hidden>◐</button></header>
<main id="main" class="shell">${body}</main><footer class="shell footer"><span>Chaitanya Bhardwaj</span><a href="#top">Back to top ↑</a></footer>
<p id="download-status" class="shell" role="status"></p></body></html>`;
}
const home = `
<section class="intro" aria-labelledby="title"><div class="hero-main">${label('Software engineering · AI tooling')}<h1 id="title">Chaitanya Bhardwaj<span>.</span></h1><p class="hero-role">Coding agents. Browser automation.<br>Software that connects the pieces.</p><p class="hero-description">I build agent workflows and web apps, and contribute to open-source compilers and developer tools.</p><div class="hero-actions"><a class="resume" href="#work">Explore work ↓</a><a href="#contact">Get in touch ↗</a><a href="${github}">GitHub ↗</a></div></div><div class="identity" aria-label="CB monogram"><span>CB<span class="identity-dot">.</span></span><p>CHAITANYA BHARDWAJ<br>DEVELOPER / BUILDER</p></div></section>
<section id="work" class="section"><div class="section-head"><div><h2>Selected work</h2></div>
<div class="filters" aria-label="Filter projects" role="group" hidden>${[['all','All'],['agents','Agent tooling'],['web','Web'],['automation','Automation']].map(([id,name])=>`<button type="button" data-filter="${id}" aria-pressed="${id==='all'}">${name}</button>`).join('')}</div></div>
<p class="visually-hidden" data-filter-status role="status"></p>
<div class="grid">${projects.map(card).join('')}</div></section>
<section id="open-source" class="section"><div class="section-title"><h2>Contributions & community</h2><p>Live GitHub activity and open-source work.</p></div><div class="github-panel"><figure class="calendar" data-calendar><figcaption><p data-calendar-status role="status">Loading from GitHub…</p><div class="calendar-controls"><label for="calendar-year">SELECT YEAR</label><div><select id="calendar-year"><option value="">Last 12 months</option>${[new Date().getFullYear(),new Date().getFullYear()-1].map(y=>`<option value="${y}">${y}</option>`).join('')}</select><a class="resume" href="${github}">View on GitHub ${arrow}</a></div></div></figcaption><div class="calendar-scroll"><div class="calendar-plot" hidden></div></div></figure><div class="github-metrics"><div><strong data-stat="contributions">—</strong><span>CONTRIBUTIONS IN PERIOD</span></div><div><strong data-stat="days">—</strong><span>ACTIVE DAYS IN PERIOD</span></div><div><strong data-stat="repos">—</strong><span>PUBLIC REPOSITORIES</span></div><div><strong data-stat="followers">—</strong><span>GITHUB FOLLOWERS</span></div></div><div class="github-foot"><p>Contributing to compilers, developer tools and open-source applications.</p><a href="${github}">${icon('github')} GitHub profile ${arrow}</a><p class="stats-status" role="status"></p></div></div><ul class="contributions">${openSource.map(([name,desc,url])=>`<li><a href="${url}">${name} ${arrow}</a><span>${desc}</span></li>`).join('')}</ul></section>
<section id="background" class="section"><div class="section-title"><h2>About me</h2><p>The person behind the projects.</p></div><div class="about-grid"><article><span class="label">01 / Education</span><h3>Computer Science</h3><p>Manipal University Jaipur<br>CGPA 8.74</p></article><article><span class="label">02 / Community</span><h3>IEEE Computer Society</h3><p>Senior Coordinator<br>Technical team</p></article><article><span class="label">03 / Focus</span><h3>AI engineering</h3><p>Agent workflows, developer tools<br>and browser automation.</p></article></div></section>
<section id="skills" class="section"><div class="section-title"><h2>Skills & tools</h2><p>What I build with.</p></div><div class="skills-grid">${[['Languages',['Python','Rust','C++','JavaScript']],['Web development',['React','Node.js','Express','MongoDB']],['AI & automation',['RAG','Agent workflows','MCP','Playwright']],['Foundations',['Machine learning · basic','Computer vision · basic','Git & GitHub']]].map(([name,items])=>`<article><h3>${name}</h3><ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul></article>`).join('')}</div></section>
<section id="contact" class="section contact"><div class="section-title"><h2>Get in touch</h2><p>Open to paid, remote, part-time AI engineering internships.</p></div><div class="contact-layout"><div class="contact-options"><div class="contact-cards">${[['mail','Email','chaitanya.2502051805@<wbr>muj.manipal.edu','mailto:chaitanya.2502051805@muj.manipal.edu','Write me'],['github','GitHub','Chaitanya-970',github,'View profile'],['linkedin','LinkedIn','Chaitanya Bhardwaj','https://www.linkedin.com/in/chaitanya-bhardwaj-1a1a81372/','Connect']].map(([glyph,name,detail,url,cta])=>`<article class="contact-card contact-${glyph}">${icon(glyph)}<h3>${name}</h3><p>${detail}</p><a href="${url}">${cta} →</a></article>`).join('')}<article class="contact-card contact-resume">${icon('resume')}<h3>Résumé</h3><p>Experience, projects and skills</p>${resume}</article></div><div class="coding-profiles"><h3>Problem solving</h3><p>Find my practice and contest profiles.</p><div><a href="https://leetcode.com/u/CZoV7jWXRY/"><span class="coding-mark" aria-hidden="true">&lt;/&gt;</span><span>LeetCode</span>${arrow}</a><a href="https://codeforces.com/profile/Chaitanya97"><span class="coding-mark" aria-hidden="true">{ }</span><span>Codeforces</span>${arrow}</a></div></div></div><form class="contact-form"><div class="form-heading"><h3>Start a conversation</h3><p>Tell me about the role or project.</p></div><label for="sender-name">Name</label><input id="sender-name" name="name" autocomplete="name" placeholder="Your name" required maxlength="120"><label for="sender-email">Email</label><input id="sender-email" name="email" type="email" autocomplete="email" placeholder="Your email" required maxlength="254"><label for="sender-message">Project / Message</label><textarea id="sender-message" name="message" placeholder="Tell me about the opportunity or project" required maxlength="4000" rows="5"></textarea><button class="resume" type="submit">Prepare email ${icon('contact')}</button><p class="form-note">Opens your email app with a draft. You review and send it.</p><p class="form-status" role="status"></p></form></div></section>`;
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
