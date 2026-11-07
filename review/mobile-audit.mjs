import {chromium} from './tooling/node_modules/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
await mkdir('review/mobile',{recursive:true});
const findings=[];
for(const width of [320,360,375,390,414,430,600,768]){
 const p=await b.newPage({viewport:{width,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 for(const route of ['/','/duet','/summitsphere','/cortex','/oracle-bot']){
  await p.goto('http://127.0.0.1:8771'+route);await p.evaluate(()=>document.fonts.ready);
  const issues=await p.evaluate(()=>{const out=[];for(const e of document.querySelectorAll('h1,h2,h3,p,a,button,label,li,input,textarea')){if(!e.checkVisibility())continue;if(e.closest('.calendar-scroll'))continue;const r=e.getBoundingClientRect();if(r.width&& (r.left< -1||r.right>innerWidth+1))out.push({text:e.textContent.slice(0,90),type:'outside viewport',left:r.left,right:r.right});if(e.clientWidth&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX==='hidden')out.push({text:e.textContent.slice(0,90),type:'clipped'});}return out});
  if(issues.length)findings.push({width,route,issues});
  if(route==='/'&&[320,390].includes(width)){
   for(const id of ['top','work','contact']){if(id!=='top')await p.locator('#'+id).scrollIntoViewIfNeeded();await p.screenshot({path:`review/mobile/before-${id}-${width}.png`});}
  }
 }
 await p.close();
}
await b.close();await writeFile('review/mobile/before-findings.json',JSON.stringify(findings,null,2));console.log(JSON.stringify(findings));
