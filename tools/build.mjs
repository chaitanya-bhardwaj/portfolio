import {readFile, writeFile} from 'node:fs/promises';
import {projects, openSource} from './content.mjs';

const snapshot = JSON.parse(await readFile(new URL('./github-snapshot.json', import.meta.url), 'utf8'));
const snapshotDate = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeZone: 'UTC'}).format(new Date(snapshot.oss.updatedAt));

const github = 'https://github.com/chaitanya-bhardwaj';
const contactEmail = 'chaitanyabh97@gmail.com';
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
  const imageCaption = full
    ? `${caption} <a href="assets/${file}" target="_blank" rel="noopener">View image ${arrow}</a>`
    : caption;
  return `<figure class="specimen photo${full ? ' full' : ''}"><img loading="lazy" src="assets/${file}" width="${width}" height="${height}" alt="${alt}" decoding="async"><figcaption>${imageCaption}</figcaption></figure>`;
}
function card(project) {
  const detail = highlights[project.id];
  const url = project.id + '.html';
  const preview = 'preview-' + project.id;
  return `<article class="card" data-category="${project.category}">${visual(project)}
    <div class="card-copy">${label(project.kind)}<h3><a href="${url}">${project.name} ${arrow}</a></h3><p>${project.summary}</p><div class="card-meta">${project.id === 'oracle-bot' ? stars : ''}</div></div>
    <div class="card-actions"><a class="case-link" href="${url}">Read case study ${arrow}</a><button class="preview-toggle" type="button" aria-label="Preview ${project.name}" aria-controls="${preview}" aria-expanded="false" hidden>Preview</button></div>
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
<link rel="icon" href="mark.svg?v=2"><link rel="stylesheet" href="style.css"><script defer src="site.js"></script>${home ? '<script type="module" src="github-stats.js"></script>' : ''}</head>
<body id="top"><a class="skip" href="#main">Skip to content</a><header class="shell mast"><a class="brand" href="${root}#top">Chaitanya Bhardwaj<span aria-hidden="true">.</span></a><nav aria-label="Main navigation">${[['top','Home','home'],['background','About','about'],['open-source','Open Source','oss'],['work','Projects','work'],['skills','Skills','skills'],['contact','Contact Me','contact']].map(([id,text,glyph])=>`<a href="${root}#${id}">${icon(glyph)}<span>${text}</span></a>`).join('')}</nav><button class="theme-toggle" aria-label="Switch to dark theme" aria-pressed="false" hidden>◐</button></header>
<main id="main" class="shell">${body}</main><footer class="shell footer"><span>Chaitanya Bhardwaj</span><a href="#top">Back to top ↑</a></footer>
<p id="download-status" class="shell" role="status"></p></body></html>`;
}
const skillGroups = [
  [
    "Languages",
    [
      [
        "Python",
        "python"
      ],
      [
        "C",
        "c"
      ],
      [
        "C++",
        "cplusplus"
      ],
      [
        "TypeScript",
        "typescript"
      ],
      [
        "JavaScript",
        "javascript"
      ]
    ]
  ],
  [
    "Web development",
    [
      [
        "React",
        "react"
      ],
      [
        "Node.js",
        "nodedotjs"
      ],
      [
        "Express",
        "express"
      ],
      [
        "MongoDB",
        "mongodb"
      ]
    ]
  ],
  [
    "AI & automation",
    [
      [
        "RAG",
        "retrieval"
      ],
      [
        "Agent workflows",
        "workflow"
      ],
      [
        "MCP",
        "modelcontextprotocol"
      ],
      [
        "Playwright",
        "playwright"
      ],
      [
        "Machine learning · basic",
        "model"
      ],
      [
        "Computer vision · basic",
        "vision"
      ]
    ]
  ]
];
const skillGlyphs = {
  "retrieval": "M4 4h10v12H4z M7 8h4 M7 11h4 M14 14l6 6",
  "workflow": "M3 9h6v6H3z M15 3h6v6h-6z M15 15h6v6h-6z M9 12h3m0 0V6h3m-3 6v6h3",
  "model": "M4 17l5-6 4 3 6-7 M4 20h16 M4 20V4",
  "vision": "M3 8V4h4m10 0h4v4m0 8v4h-4M7 20H3v-4m5-4h8m-4-4v8"
};
function renderSkillGroup([name, skills]) {
  const items = skills.map(([label, slug]) => {
    const glyph = skillGlyphs[slug];
    const logo = glyph
      ? '<svg class="skill-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + glyph + '"/></svg>'
      : '<img class="skill-logo" data-logo="' + slug + '" src="assets/skills/' + slug + '.svg" width="20" height="20" alt="">';
    return '<li>' + logo + '<span>' + label + '</span></li>';
  }).join('');
  return '<article><h3>' + name + '</h3><ul>' + items + '</ul></article>';
}

const home = `
<section class="intro" aria-labelledby="title"><div class="hero-main">${label('Software engineering · AI tooling')}<h1 id="title">Chaitanya Bhardwaj<span>.</span></h1><p class="hero-role">Coding agents. Browser automation.<br>Software that connects the pieces.</p><p class="hero-description">I build agent workflows and web apps, and contribute to open-source compilers and developer tools.</p><div class="hero-actions"><a class="resume" href="#work">Explore work ↓</a><a href="#contact">Get in touch ↗</a><a href="${github}">GitHub ↗</a></div></div><div class="identity" aria-label="CB monogram"><span>CB<span class="identity-dot">.</span></span><p>CHAITANYA BHARDWAJ<br>DEVELOPER / BUILDER</p></div></section>
<section id="work" class="section"><div class="section-head"><div><h2>Selected work</h2></div>
<div class="filters" aria-label="Filter projects" role="group" hidden>${[['all','All'],['agents','Agent tooling'],['web','Web'],['automation','Automation']].map(([id,name])=>`<button type="button" data-filter="${id}" aria-pressed="${id==='all'}">${name}</button>`).join('')}</div></div>
<p class="visually-hidden" data-filter-status role="status"></p>
<div class="grid">${projects.map(card).join('')}</div></section>
<section id="open-source" class="section"><div class="section-title"><h2>Contributions & community</h2><p>Live GitHub activity and open-source work.</p></div><div class="github-panel"><figure class="calendar" data-calendar><figcaption><p data-calendar-status role="status">Loading from GitHub…</p><div class="calendar-controls"><label for="calendar-year">SELECT YEAR</label><div><select id="calendar-year"><option value="">Last 12 months</option>${[new Date().getFullYear(),new Date().getFullYear()-1].map(y=>`<option value="${y}">${y}</option>`).join('')}</select><a class="resume" href="${github}">View on GitHub ${arrow}</a></div></div></figcaption><div class="calendar-scroll" tabindex="0" role="region" aria-label="GitHub contribution calendar; scroll horizontally for all months"><div class="calendar-plot" hidden></div></div></figure><div class="github-metrics"><div><strong data-stat="contributions">—</strong><span>CONTRIBUTIONS IN PERIOD</span></div><div><strong data-stat="days">—</strong><span>ACTIVE DAYS IN PERIOD</span></div><div><strong data-stat="repos">${snapshot.profile.repos}</strong><span>PUBLIC REPOSITORIES</span></div><div><strong data-stat="merged">${snapshot.oss.merged}</strong><span>MERGED OSS PRS · ALL TIME</span></div></div><div class="github-foot"><div><strong>chaitanya-bhardwaj</strong><p>Compilers, developer tools and open-source applications.</p></div><div class="github-actions"><a href="${github}">${icon('github')} View profile ${arrow}</a><a href="#oss-contributions">Explore contributions ↓</a></div><p class="stats-status" role="status">Public repositories checked ${snapshotDate}.</p></div></div><div class="oss-heading" id="oss-contributions"><h3>Open-source contributions</h3><p>Verified merged PRs in organization-owned, non-fork repositories with more than 100 stars.</p><p class="oss-status" role="status">Merged PRs checked ${snapshotDate}.</p></div><ul class="contributions" data-oss-list data-snapshot-date="${snapshot.oss.updatedAt}">${openSource.map(([name,desc,url])=>`<li><a href="${url}">${name} ${arrow}</a><span>${desc}</span></li>`).join('')}</ul></section>
<section id="background" class="section"><div class="section-title"><h2>About me</h2><p>The person behind the projects.</p></div><div class="about-grid"><article><span class="label">01 / Education</span><h3>Computer Science</h3><p>Manipal University Jaipur<br>CGPA 8.74</p></article><article><span class="label">02 / Community</span><h3>IEEE Computer Society</h3><p>Senior Coordinator<br>Technical team</p></article></div></section>
<section id="skills" class="section"><div class="section-title"><h2>Skills & tools</h2></div><div class="skills-grid">${skillGroups.map(renderSkillGroup).join('')}</div></section>
<section id="contact" class="section contact"><div class="section-title"><h2>Get in touch</h2><p>Have an AI engineering opportunity or a project to discuss? Let’s connect.</p></div><div class="contact-layout"><div class="contact-cards">${[['mail','Email','chaitanyabh97@<wbr>gmail.com','mailto:'+contactEmail,'Write me'],['github','GitHub','chaitanya-bhardwaj',github,'View profile'],['linkedin','LinkedIn','Chaitanya Bhardwaj','https://www.linkedin.com/in/chaitanya-bhardwaj-1a1a81372/','Connect']].map(([glyph,name,detail,url,cta])=>`<article>${icon(glyph)}<h3>${name}</h3><p>${detail}</p><a href="${url}">${cta} →</a></article>`).join('')}<article>${icon('resume')}<h3>Résumé</h3><p>Experience, projects<br>and skills</p>${resume}</article></div><form class="contact-form" data-recipient="${contactEmail}" hidden><label for="sender-name">Name</label><input id="sender-name" name="name" autocomplete="name" placeholder="Your name" required maxlength="120"><label for="sender-email">Email</label><input id="sender-email" name="email" type="email" autocomplete="email" placeholder="Your email" required maxlength="254"><label for="sender-message">Project / Message</label><textarea id="sender-message" name="message" placeholder="Tell me about the opportunity or project" required maxlength="4000" rows="5"></textarea><button class="resume" type="submit">Prepare email ${icon('contact')}</button><p class="form-note">Prepare your message, then choose how to send it.</p><p class="form-status" role="status"></p><div class="contact-draft" hidden><div class="contact-draft-actions"><a data-open-draft>Open in email app</a><button type="button" data-send-email disabled>Send from this site</button><button type="button" data-copy-draft>Copy email draft</button></div><p class="form-note" data-draft-note hidden></p><div data-manual-draft hidden><label for="contact-draft-text">Copy this draft into your email app</label><textarea id="contact-draft-text" readonly rows="5"></textarea></div></div></form><noscript><p>Use the Write me link to get in touch.</p></noscript></div><div class="contact-bottom"><p>Open to paid, remote, part-time AI engineering internships.</p><div class="coding-profiles"><span>Problem solving</span>${links([['https://leetcode.com/u/CZoV7jWXRY/','LeetCode'],['https://codeforces.com/profile/Chaitanya97','Codeforces']])}</div></div></section>`;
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
await write('github-merged.js', await readFile(new URL('./github-merged.mjs', import.meta.url)));
const bytes=await readFile(new URL('../resume/current.docx',import.meta.url));
await write('resume-data.bin', bytes);
await write('resume-data.json',JSON.stringify({docx:bytes.toString('base64')}));
