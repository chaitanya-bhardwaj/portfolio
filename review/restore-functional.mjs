import {chromium} from './tooling/node_modules/playwright-core/index.mjs';
import assert from 'node:assert/strict';
import {writeFile,readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const base='http://127.0.0.1:8771';const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const report={widths:[],checks:[],errors:[]};
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>report.errors.push(e.message));
 for(const width of [360,390,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  for(const route of ['/','/duet','/summitsphere','/cortex','/oracle-bot']){
   assert.equal((await page.goto(base+route)).status(),200);
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route+' overflow at '+width);
   for(const img of await page.locator('img:visible').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());}
  }
  report.widths.push(width);
 }
 await page.goto(base);await page.evaluate(()=>document.fonts.ready);
 for(const name of ['Duet','SummitSphere','Cortex','Oracle Bot']){
  const toggle=page.getByRole('button',{name:'Preview '+name,exact:true});await toggle.focus();await page.keyboard.press('Enter');
  await page.waitForTimeout(320);assert.equal(await page.locator('.project-preview:visible').count(),1);
  assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('preview-close')),true);
  await page.keyboard.press('Escape');await page.waitForTimeout(240);
  assert.equal(await page.locator('.project-preview:visible').count(),0);
  assert.equal(await toggle.evaluate(el=>el===document.activeElement),true);
 }
 report.checks.push('All four previews: keyboard Enter, focus, Escape and restoration');
 const art=page.locator('.card>.specimen').first();await art.hover();await page.waitForTimeout(430);assert.equal(await page.locator('.is-previewing').count(),1);
 await page.mouse.move(1,1);await page.waitForTimeout(440);assert.equal(await page.locator('.is-previewing').count(),0);
 report.checks.push('Mouse preview opening and animated dismissal');
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Preview Duet',exact:true}).focus();await page.keyboard.press('Enter');await page.keyboard.press('Escape');assert.equal(await page.locator('.project-preview:visible').count(),0);report.checks.push('Reduced motion preview dismissal');
 await page.getByRole('button',{name:'Web',exact:true}).click();assert.equal(await page.locator('.card:visible').count(),1);await page.getByRole('button',{name:'All',exact:true}).click();assert.equal(await page.locator('.card:visible').count(),4);report.checks.push('Project filters');
 await page.locator('#calendar-year').selectOption('2025');await page.waitForFunction(()=>document.querySelector('[data-calendar-status]').textContent.includes('in 2025'));
 await page.locator('#calendar-year').selectOption('');await page.waitForFunction(()=>document.querySelector('[data-calendar-status]').textContent.includes('last 12 months'));report.checks.push('Both contribution year selections');
 await page.waitForFunction(()=>document.querySelector('[data-stat="merged"]').textContent!=='—');report.oss=await page.locator('[data-stat="merged"]').textContent();
 assert.equal(await page.locator('[data-stat="followers"]').count(),0);assert.equal(await page.locator('.about-grid article').count(),2);
 assert.equal(await page.locator('.skills-grid li').first().evaluate(el=>getComputedStyle(el,'::before').content),'none');
 assert.equal(await page.getByRole('link',{name:'LeetCode',exact:true}).getAttribute('href'),'https://leetcode.com/u/CZoV7jWXRY/');
 assert.equal(await page.getByRole('link',{name:'Codeforces',exact:true}).getAttribute('href'),'https://codeforces.com/profile/Chaitanya97');
 assert.equal(await page.locator('.contributions').textContent().then(s=>s.toLowerCase().includes('cortex')),false);report.checks.push('Annotated removals, qualified OSS and coding profile URLs');
 const downloadPromise=page.waitForEvent('download');await page.locator('.hero-actions [data-resume]').click();const download=await downloadPromise;
 assert.equal(download.suggestedFilename(),'Chaitanya Bhardwaj Resume.docx');assert((await readFile(await download.path())).equals(await readFile('resume/current.docx')));report.checks.push('Actual Word download byte-for-byte matches approved resume');
 await page.getByRole('button',{name:'Prepare email',exact:true}).click();assert.equal(await page.evaluate(()=>document.activeElement.id),'sender-name');
 await page.locator('#sender-name').fill('Review');await page.locator('#sender-email').fill('not-an-email');await page.locator('#sender-message').fill('Test');assert.equal(await page.locator('#sender-email').evaluate(el=>el.validity.valid),false);report.checks.push('Contact required fields and email validation; no message sent');
 await page.getByRole('button',{name:'Switch to dark theme',exact:true}).click();await page.addScriptTag({path:require.resolve('./tooling/node_modules/axe-core/axe.min.js')});
 report.darkViolations=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));});
 const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});await nojs.goto(base);assert.equal(await nojs.locator('.case-link:visible').count(),4);await nojs.goto(base+'/duet');assert.equal(await nojs.locator('.steps details[open]').count(),3);await nojs.close();report.checks.push('No-JavaScript project links and static walkthrough');
 assert.equal(report.errors.length,0);console.log(JSON.stringify(report,null,2));
 await writeFile('review/restore-review/functional.json',JSON.stringify(report,null,2));
}finally{await browser.close();}
