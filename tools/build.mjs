import {readFile, writeFile} from 'node:fs/promises';
import {projects, openSource} from './content.mjs';

const snapshot = JSON.parse(await readFile(new URL('./github-snapshot.json', import.meta.url), 'utf8'));

const github = 'https://github.com/chaitanya-bhardwaj';
const contactEmail = 'chaitanyabh97@gmail.com';
const resume = '<a class="resume" href="resume-data.bin" data-resume download="Chaitanya Bhardwaj Resume.docx">Resume</a>';
const copyEmail = `<button type="button" class="copy-email" data-address="${contactEmail}" aria-label="Copy email address" title="Copy email address" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="copy-sheets"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/></g><path class="copy-check" d="m4 12 5 5L20 6"/></svg></button><span class="sr-only" role="status"></span>`;
const wordmark = 'Chaitanya Bhardwaj<span class="brand-dot" aria-hidden="true"></span>';
const arrow = '<span aria-hidden="true">↗</span>';
const links = items => `<div class="links">${items.map(([url,text])=>text === 'Open demo'
  ? `<a class="live-site" href="${url}" target="_blank" rel="noopener">Visit live site ${arrow}</a>`
  : `<a href="${url}">${text} ${arrow}</a>`).join('')}</div>`;
const stars = `<a class="stars" href="${github}/oracle-bot/stargazers">★ <span data-stars>39 GitHub stars</span></a>`;
const label = text => `<p class="label">${text}</p>`;
const paths = {home:'m3 10 9-7 9 7v10H3z M9 20v-7h6v7',about:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a8 8 0 0 1 16 0v2',oss:'m3 17 6-6 4 4 8-10 M15 5h6v6',work:'M3 4h18v16H3z M3 15l5-5 5 6 3-3 5 5 M16 8h.01',skills:'m8 7-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',contact:'m3 3 19 9-19 9 4-9z M7 12h15',github:'M8 20c-5 1-5-3-7-3 M8 22v-4c-6-2-5-8-3-10L5 3l5 2h4l5-2v5c3 4 1 9-3 10v4',mail:'M3 5h18v14H3z m0 0 9 8 9-8',linkedin:'M4 9v11 M4 4v1 M10 20V9h5v2c6-5 6 1 6 9 M15 11v9',resume:'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8'};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.work}"/></svg>`;
function visual(project, full = false) {
  if (!project.image) {
    return `<figure class="specimen diagram" aria-label="${project.name} workflow"><ol>${project.visual.map(step => `<li>${step}</li>`).join('')}</ol></figure>`;
  }
  const [file, width, height, alt] = project.image;
  const image = `<img loading="${full ? 'eager' : 'lazy'}" src="assets/${file}" width="${width}" height="${height}" alt="${alt}" decoding="async">`;
  return `<figure class="specimen photo${full ? ' full' : ''}">${full ? `<a href="assets/${file}" target="_blank" rel="noopener" aria-label="Open ${project.name} screenshot">${image}</a>` : image}</figure>`;
}
function card(project) {
  const deployment = project.links.find(([,text]) => text === 'Open demo');
  return `<article class="card" data-category="${project.category}">${visual(project)}
    <div class="card-copy">${label(project.kind)}<h3>${project.name}</h3><p>${project.summary}</p>
    ${project.id === 'oracle-bot' ? stars : ''}</div>
    <div class="card-actions">
      <a class="block-link case-link" href="${project.id}.html" aria-label="Read case study for ${project.name}">Read case study <span aria-hidden="true">→</span></a>
${deployment ? `<a class="live-site" href="${deployment[0]}" target="_blank" rel="noopener" aria-label="Visit live site for ${project.name}">Visit live site ${arrow}</a>` : ''}
    </div></article>`;
}
function storySection(section) {
  const paragraphs = (section.paragraphs || []).map(copy => `<p>${copy}</p>`).join('');
  const points = section.points ? `<ul class="story-points">${section.points.map(copy => `<li>${copy}</li>`).join('')}</ul>` : '';
  const flow = section.flow ? `<ol class="story-flow">${section.flow.map(([title, copy]) => `<li><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>` : '';
  return `<section class="story-section"><h2>${section.title}</h2><div class="story-copy">${paragraphs}${points}${flow}${section.links ? links(section.links) : ''}</div></section>`;
}
function document(title, body, home = false) {
 const root = home ? '' : './';
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name="description" content="Chaitanya Bhardwaj’s software engineering portfolio. Selected projects, open-source contributions and contact."><meta name="theme-color" content="#f7f8f9">
<link rel="icon" href="favicon.ico?v=6" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/png" sizes="16x16" href="favicon-16.png?v=6">
<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png?v=6">
<link rel="icon" type="image/svg+xml" href="mark.svg?v=6">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png?v=6">
<link rel="preload" href="assets/poppins-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/poppins-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/poppins-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/poppins-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/cream-paper.png" as="image" fetchpriority="high">
<link rel="stylesheet" href="style.css"><script defer src="site.js"></script>${home ? '<script type="module" src="github-stats.js"></script>' : ''}</head>
<body id="top"><a class="skip" href="#main">Skip to content</a><header class="shell mast"><a class="brand" href="${root}#top">${wordmark}</a>${home ? '' : '<button class="case-menu" type="button" aria-expanded="false" aria-controls="main-nav" hidden>Menu</button>'}<nav id="main-nav" aria-label="Main navigation">${[['top','Home','home'],['work','Projects','work'],['open-source','Open Source','oss'],['background','About','about'],['skills','Skills','skills'],['contact','Contact Me','contact']].map(([id,text,glyph])=>`<a href="${root}#${id}">${icon(glyph)}<span>${text}</span></a>`).join('')}</nav></header>
<main id="main" class="shell">${body}</main><footer class="shell footer">${home ? `<button class="footer-name" type="button" aria-label="Chaitanya Bhardwaj. Fly a paper plane">${wordmark}</button>
<template id="boat-template"><svg class="paper-boat" viewBox="0 0 64 44" width="58" height="40" aria-hidden="true"><g class="boat-folds" stroke="#554a3b" stroke-width="1.15" stroke-linejoin="round"><path d="m13 26 17-22 8 24Z" fill="#fff9e9"/><path d="m30 4 15 22-8 3Z" fill="#dacfb9"/><path d="m4 21 27 10 29-12-10 16H16Z" fill="currentColor"/><path d="m4 21 27 10-15 4Z" fill="#59422c" fill-opacity=".18"/></g><path d="M3 38q7 3 16 0t16 0 18-1m-32 5q6 1 11-1" fill="none" stroke="#577760" stroke-width="1.3" stroke-linecap="round"/></svg></template>
<template id="paper-aircraft"><svg class="flight-trail" aria-hidden="true" focusable="false"><path pathLength="1"/></svg>
<span class="paper-plane" aria-hidden="true"><span></span><span></span><span></span></span></template>` : `<span>${wordmark}</span>`}<a href="#top">Back to top ↑</a></footer>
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
<section class="intro" aria-labelledby="title"><div class="hero-main">${label('Software engineering')}<h1 id="title">Chaitanya Bhardwaj<button class="brand-dot hero-egg" type="button" aria-label="Unfold a little hire me note"><span class="hire-note" aria-hidden="true"><svg viewBox="0 0 28 24" width="27" height="24" fill="none"><path d="M2 4h24v16H2z" fill="#f8bdc8" stroke="#663c37" stroke-linejoin="round"/><path d="m3 5 11 8L25 5" stroke="#a05d67"/><g fill="#633b35"><circle cx="9" cy="13" r="1"/><circle cx="19" cy="13" r="1"/></g><path d="M12 15q2 3 4 0" stroke="#633b35" stroke-linecap="round"/></svg><span>hire me</span></span></button></h1><p class="hero-role">Full-stack developer focused on AI and machine learning.</p><div class="hero-actions"><a class="resume" href="#work">Explore work ↓</a>${resume}<a href="#contact">Get in touch ↗</a></div><div class="hero-email"><a href="mailto:${contactEmail}">${contactEmail}</a>${copyEmail}</div></div></section>
<section id="work" class="section"><div class="section-head"><div><h2>Selected work</h2></div>
<div class="filters" aria-label="Filter projects" role="group" hidden>${[['all','All'],['agents','Agent tooling'],['web','Web'],['automation','Automation']].map(([id,name])=>`<button type="button" data-filter="${id}" aria-pressed="${id==='all'}">${name}</button>`).join('')}</div></div>
<p class="visually-hidden" data-filter-status role="status"></p>
<div class="grid">${projects.map(card).join('')}</div></section>
<section id="open-source" class="section"><div class="section-title"><h2>Contributions & community</h2><p>Live GitHub activity and open-source work.</p></div><div class="github-panel"><figure class="calendar" data-calendar><figcaption><p data-calendar-status role="status">GitHub contribution calendar</p><div class="calendar-controls"><label class="visually-hidden" for="calendar-year">Contribution period</label><div><select id="calendar-year"><option value="">Last 12 months</option>${[new Date().getFullYear(),new Date().getFullYear()-1].map(y=>`<option value="${y}">${y}</option>`).join('')}</select><a class="resume" href="${github}">View on GitHub ${arrow}</a></div></div></figcaption><div class="calendar-scroll" tabindex="0" role="region" aria-label="GitHub contribution calendar. Scroll left for earlier months."><div class="calendar-plot" hidden></div></div><p class="calendar-hint" hidden>Scroll to see earlier months.</p></figure><div class="github-metrics"><div><strong data-stat="contributions">—</strong><span>CONTRIBUTIONS IN PERIOD</span></div><div><strong data-stat="days">—</strong><span>ACTIVE DAYS IN PERIOD</span></div><div><strong data-stat="repos">${snapshot.profile.repos}</strong><span>PUBLIC REPOSITORIES</span></div><div><strong data-stat="merged">${snapshot.oss.merged}</strong><span>MERGED OSS PRS · ALL TIME</span></div></div><div class="github-foot"><div><strong>chaitanya-bhardwaj</strong><p>Compilers, developer tools and open-source applications.</p></div><div class="github-actions"><a href="${github}">${icon('github')} View profile ${arrow}</a><a href="#oss-contributions">Explore contributions ↓</a></div></div></div><div class="oss-heading" id="oss-contributions"><h3>Open-source contributions</h3><p class="oss-status" role="status"></p></div><ul class="contributions" data-oss-list data-snapshot-date="${snapshot.oss.updatedAt}">${openSource.map(([name,desc,url])=>`<li><a href="${url}">${name} ${arrow}</a><span>${desc}</span></li>`).join('')}</ul></section>
<section id="background" class="section"><div class="section-title"><h2>About me</h2></div><div class="about-grid"><article><span class="label">01 / Education</span><h3>Computer Science</h3><p>Manipal University Jaipur<br>CGPA 8.74</p></article><article><span class="label">02 / Community</span><h3>IEEE Computer Society</h3><p>Senior Coordinator<br>Technical team</p></article></div></section>
<section id="skills" class="section"><div class="section-title"><h2>Skills & tools</h2></div><div class="skills-grid">${skillGroups.map(renderSkillGroup).join('')}</div></section>
<section id="contact" class="section contact"><div class="section-title"><h2>Get in touch</h2><p>Have an AI or ML engineering opportunity or a project to discuss? Let’s connect.</p></div><div class="contact-layout"><div class="contact-cards">${[['mail','Email','chaitanyabh97@<wbr>gmail.com','mailto:'+contactEmail],['github','GitHub','chaitanya-bhardwaj',github],['linkedin','LinkedIn','Chaitanya Bhardwaj','https://www.linkedin.com/in/chaitanya-bhardwaj-1a1a81372/']].map(([glyph,name,detail,url])=>`<article>${icon(glyph)}<h3><a class="block-link" href="${url}">${name} ${arrow}</a></h3><p>${glyph === 'mail' ? `<span>${detail}</span>${copyEmail}` : detail}</p>${glyph === 'mail' ? '<a class="contact-stub" href="chaitanya-bhardwaj.vcf" download>Save contact</a>' : ''}</article>`).join('')}<article>${icon('resume')}<h3><a class="block-link" href="resume-data.bin" data-resume download="Chaitanya Bhardwaj Resume.docx">Resume</a></h3><p>Word document · DOCX</p></article></div><form class="contact-form" data-recipient="${contactEmail}" hidden><label for="sender-name">Name</label><input id="sender-name" name="name" autocomplete="name" placeholder="Your name" required maxlength="120"><label for="sender-email">Email</label><input id="sender-email" name="email" type="email" autocomplete="email" placeholder="Your email" required maxlength="254"><label for="sender-message">Project / Message</label><textarea id="sender-message" name="message" placeholder="Tell me about the opportunity or project" required maxlength="4000" rows="5"></textarea><button class="resume" type="submit">Prepare email ${icon('contact')}</button><p class="form-note">Prepare your message, then choose how to send it.</p><p class="form-status" role="status"></p><div class="contact-draft" hidden><div class="contact-draft-actions"><a href="mailto:${contactEmail}" data-open-draft>Open in email app</a><button type="button" data-send-email disabled>Send from this site</button><button type="button" data-copy-draft>Copy email draft</button></div><p class="form-note" data-draft-note hidden></p><div data-manual-draft hidden><label for="contact-draft-text">Copy this draft into your email app</label><textarea id="contact-draft-text" readonly rows="5"></textarea></div></div></form><noscript><p>Choose the Email card to get in touch.</p></noscript></div><div class="contact-bottom"><p>Open to paid, remote, part-time internships in AI or ML engineering.</p><div class="coding-profiles"><span>Problem solving</span>${links([['https://leetcode.com/u/CZoV7jWXRY/','LeetCode'],['https://codeforces.com/profile/Chaitanya97','Codeforces']])}</div></div></section>`;
const write = (path, text) => writeFile(new URL('../site/' + path, import.meta.url), text);
await write('index.html', document('Chaitanya Bhardwaj · Software Engineering', home, true));
for (const [index, project] of projects.entries()) {
  const next=projects[(index+1)%projects.length];
  const body=`<a class="back" href="./#work">← All projects</a><section class="case-intro"><div>${label(project.kind)}<h1>${project.name}</h1><p class="lede">${project.overview}</p><p class="stack">${project.stack}</p>${project.links.length ? links(project.links) : ''}${project.id==='oracle-bot'?stars:''}${project.detail?`<p class="case-note">${project.detail}</p>`:''}</div>${visual(project,true)}</section>
  <div class="case-story">${project.sections.map(storySection).join('')}</div>
  <nav class="section next" aria-label="More work"><a href="./#work">← All projects</a><a href="${next.id}.html">Next: ${next.name} →</a></nav>`;
  await write(project.id+'.html', document(project.name+' · Chaitanya Bhardwaj',body));
}
await write('github-merged.js', await readFile(new URL('./github-merged.mjs', import.meta.url)));
const bytes=await readFile(new URL('../resume/current.docx',import.meta.url));
await write('resume-data.bin', bytes);
await write('resume-data.json',JSON.stringify({docx:bytes.toString('base64')}));
