const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const server = spawn(process.execPath, ['tools/serve.mjs','8883']);
const base = 'http://127.0.0.1:8883/';
const projects = ['duet','summitsphere','cortex','oracle-bot'];
const widths = [360,390,768,1024,1440];
(async()=>{
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',code=>reject(Error('Server exited '+code)))});
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH});
 try {
   const context=await browser.newContext({reducedMotion:'reduce'});
   await context.route('https://api.github.com/**',route=>route.abort());
   const page=await context.newPage();
   const visited=new Set();
   for (const width of widths) {
     await page.setViewportSize({width,height:900});
     for (const route of ['',...projects]) {
       assert.equal((await page.goto(base+route)).status(),200);
       assert.equal(await page.locator('h1').count(),1);
       assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route+' at '+width);
       for (const image of await page.locator('main img').all()) {
         if (await image.getAttribute('loading') === 'lazy') await image.scrollIntoViewIfNeeded();
         await image.evaluate(img=>img.decode());
         assert.ok(await image.evaluate(img=>img.naturalWidth>0));
       }
       for (const href of await page.locator('a[href]').evaluateAll(nodes=>nodes.map(node=>node.href))) {
         assert.ok(!/cortex\/(?:pulls?|issues)(?:[/?#]|$)/i.test(href),'Cortex PR or issue surfaced');
         if(!href.startsWith(base)||visited.has(href))continue;
         visited.add(href);
         const url=new URL(href);
         if(url.hash && url.pathname==='/') {
           const home=await page.request.get(base);
           assert.ok((await home.text()).includes('id="'+url.hash.slice(1)+'"'),href);
         } else if (!url.hash) {
           assert.ok((await page.request.get(href)).ok(),href);
         }
       }
       await page.evaluate(()=>window.scrollTo(0,0));
       if(!route || width===390 || width===1440) await page.screenshot({path:'review/previews/'+(route||'home')+'-'+width+'.png',fullPage:true});
     }
   }
   await page.goto(base);
   await page.keyboard.press('Tab');
   assert.ok(await page.locator('.skip').evaluate(el=>el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none'));
   await page.keyboard.press('Enter');
   assert.equal(new URL(page.url()).hash,'#main');
   for(const [category,count] of [['agents',2],['web',1],['automation',1],['all',4]]) {
     const button=page.locator('[data-filter="'+category+'"]');
     await button.focus();
     await page.keyboard.press('Space');
     assert.equal(await button.getAttribute('aria-pressed'),'true');
     assert.equal(await page.locator('.card:visible').count(),count);
     assert.equal(await button.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
   }
   assert.match(await page.locator('[data-stars]').textContent(),/snapshot/);
   assert.equal(await page.locator('a[href^="mailto:"]').count(),1);
   for(const route of projects){
     await page.goto(base+route+'.html');
     const summaries=await page.locator('.steps summary').all();
     for(const summary of summaries.slice(1).concat(summaries[0])){
       await summary.focus();
       assert.ok(await summary.evaluate(el=>el.matches(':focus-visible')));
       await page.keyboard.press('Space');
       assert.equal(await page.locator('.steps details[open]').count(),1);
       assert.ok(await summary.evaluate(el=>el.parentElement.open));
     }
   }
   const download=page.waitForEvent('download');
   await page.locator('[data-resume]').click();
   const result=await download;
   assert.equal(result.suggestedFilename(),'Chaitanya Bhardwaj Resume.docx');
   assert.ok(fs.readFileSync(await result.path()).equals(fs.readFileSync('resume/current.docx')));
   await context.unroute('https://api.github.com/**');
   await context.route('https://api.github.com/**',route=>route.fulfill({json:{stargazers_count:42}}));
   await page.goto(base);
   await page.getByText('42 GitHub stars').waitFor();
   const touch=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
   const mobile=await touch.newPage();
   await mobile.goto(base);
   await mobile.locator('[data-filter="web"]').tap();
   assert.equal(await mobile.locator('.card:visible').count(),1);
   await mobile.getByRole('link',{name:'SummitSphere'}).tap();
   for(const summary of (await mobile.locator('.steps summary').all()).slice(1)){
     assert.ok((await summary.boundingBox()).height>=44);
     await summary.tap();
     assert.ok(await summary.evaluate(el=>el.parentElement.open));
   }
   const plain=await browser.newContext({javaScriptEnabled:false});
   const fallback=await plain.newPage();
   await fallback.goto(base);
   assert.equal(await fallback.locator('.card:visible').count(),4);
   assert.equal(await fallback.locator('.filters').isVisible(),false);
   for(const route of projects){
     await fallback.goto(base+route);
     assert.equal(await fallback.locator('.steps details[open]').count(),3);
   }
   console.log('Passed 25 route-width combinations, image loading, local links, Cortex PR exclusion, filter and all workflow stages, keyboard, touch, reduced motion, static fallback, star states and byte-exact résumé.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
