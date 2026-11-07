import {chromium} from './tooling/node_modules/playwright-core/index.mjs';
import {writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const phase=process.argv[2]||'before';const base=process.argv[3]||'http://127.0.0.1:8772';
const out=new URL(`./restore-review/${phase}/`,import.meta.url);await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const results=[];
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
  await page.goto(base,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  for(const img of await page.locator('img:visible').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());}
  await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:new URL(`home-${width}.png`,out).pathname.slice(1),fullPage:true});
  for(const id of ['work','open-source','background','skills','contact'])await page.locator('#'+id).screenshot({path:new URL(`${id}-${width}.png`,out).pathname.slice(1)});
  await page.addScriptTag({path:require.resolve('./tooling/node_modules/axe-core/axe.min.js')});
  const axe=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','best-practice']}}));
  const geometry=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,cards:[...document.querySelectorAll('.card')].map(e=>({height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width}))}));
  results.push({width,geometry,violations:axe.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
  await page.close();
 }
 await writeFile(new URL('axe-geometry.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await browser.close();}
