import {chromium} from './tooling/node_modules/playwright-core/index.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const report={routes:[],previews:0,axe:[]};await mkdir('review/mobile/after',{recursive:true});
try{
 for(const [width,height] of [[320,740],[360,740],[375,812],[390,844],[414,896],[430,932],[600,900],[768,1024],[740,360]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  for(const route of ['/','/duet','/summitsphere','/cortex','/oracle-bot']){
   assert.equal((await p.goto('http://127.0.0.1:8771'+route)).status(),200);await p.evaluate(()=>document.fonts.ready);
   for(const img of await p.locator('img:visible').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(e=>e.decode())}
   const problems=await p.evaluate(()=>{
    const issues=[];if(document.documentElement.scrollWidth>innerWidth)issues.push('page overflow');
    for(const e of document.querySelectorAll('h1,h2,h3,p,a,button,label,li,input,textarea')){if(!e.checkVisibility()||e.closest('.calendar-scroll')||getComputedStyle(e).clipPath!=='none')continue;const r=e.getBoundingClientRect();if(r.width&&(r.left< -1||r.right>innerWidth+1))issues.push(e.textContent.slice(0,80));}
    if(innerWidth<=650)for(const e of document.querySelectorAll('.specimen.photo')){if(!e.checkVisibility())continue;if(e.querySelector('img').getBoundingClientRect().bottom>e.querySelector('figcaption').getBoundingClientRect().top+1)issues.push('caption overlaps image')}
    for(const e of document.querySelectorAll('.specimen li')){if(!e.checkVisibility())continue;const a=e.getBoundingClientRect(),parent=e.closest('.specimen'),r=parent.getBoundingClientRect(),c=parent.querySelector('figcaption').getBoundingClientRect();if(a.top<r.top-1||a.bottom>r.bottom+1||a.bottom>c.top+1)issues.push('workflow text clipped or covered');}
    return issues;
   });assert.deepEqual(problems,[],`${width} ${route}`);report.routes.push({width,height,route});
   if([320,390].includes(width)){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`review/mobile/after/${route==='/'?'home':route.slice(1)}-${width}.png`,fullPage:true})}
  }
  await p.goto('http://127.0.0.1:8771/');
  for(const name of ['Duet','SummitSphere','Cortex','Oracle Bot']){
   await p.getByRole('button',{name:'Preview '+name,exact:true}).tap();const panel=p.locator('.project-preview:visible');assert.equal(await panel.evaluate(e=>e.scrollWidth>e.clientWidth),false);
   const action=panel.locator('.preview-actions a').last();await action.scrollIntoViewIfNeeded();assert.equal(await action.evaluate(e=>{const a=e.getBoundingClientRect(),r=e.closest('.project-preview').getBoundingClientRect();return a.top>=r.top&&a.bottom<=r.bottom+1}),true,'last action reachable');
   await panel.locator('.preview-close').tap();assert.equal(await panel.count(),0);report.previews++;
  }
  if([320,390].includes(width)){
   for(const id of ['work','skills','contact','open-source']){await p.locator('#'+id).scrollIntoViewIfNeeded();for(const img of await p.locator('#'+id+' img:visible').all())await img.evaluate(e=>e.decode());await p.locator('#'+id).screenshot({path:`review/mobile/after/${id}-${width}.png`})}
   await p.addScriptTag({path:require.resolve('./tooling/node_modules/axe-core/axe.min.js')});
   for(const dark of [false,true]){if(dark)await p.getByRole('button',{name:'Switch to dark theme'}).tap();const a=await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));report.axe.push({width,dark,ids:a.violations.map(v=>v.id)});assert.deepEqual(a.violations.map(v=>v.id),[])}
  }
  await p.close();
 }
 console.log('Passed 45 route/viewport checks, 36 touch preview/scroll/close checks, and light/dark axe at 320/390.');
}finally{await browser.close();await writeFile('review/mobile/results.json',JSON.stringify(report,null,2))}
