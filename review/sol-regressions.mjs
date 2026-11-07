import {chromium} from './tooling/node_modules/playwright-core/index.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.goto('http://127.0.0.1:8771/');
 const card=page.locator('.card').nth(1),caption=card.locator(':scope > .specimen figcaption a');
 await caption.hover();await page.waitForTimeout(450);
 assert.equal(await page.locator('.project-preview:visible').count(),0,'caption must remain clickable');
 const popup=page.waitForEvent('popup');await caption.click();const imagePage=await popup;await imagePage.waitForLoadState();assert.match(imagePage.url(),/summitsphere-demo.webp/);await imagePage.close();
 const art=card.locator(':scope > .specimen');await art.hover({position:{x:100,y:40}});await card.locator('h3').first().hover();await page.waitForTimeout(450);assert.equal(await page.locator('.project-preview:visible').count(),0,'cancel abandoned hover');
 await page.locator('.calendar-days span').first().waitFor();
 const start=await page.locator('.calendar-days span').first().getAttribute('title');const cutoff=new Date(new Date().toISOString().slice(0,10)+'T00:00:00Z');cutoff.setUTCFullYear(cutoff.getUTCFullYear()-1);assert.ok(start.slice(0,10)>=cutoff.toISOString().slice(0,10));
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 await page.getByRole('button',{name:'Preview Duet',exact:true}).click();await page.waitForTimeout(350);
 await page.addScriptTag({path:require.resolve('./tooling/node_modules/axe-core/axe.min.js')});
 const result=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));assert.deepEqual(result.violations.map(v=>v.id),[]);
 console.log('Sol regressions passed: screenshot click, abandoned hover, rolling calendar cutoff, active dark preview axe.');
}finally{await browser.close()}

