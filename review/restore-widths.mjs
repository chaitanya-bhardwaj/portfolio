import {chromium} from './tooling/node_modules/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
for(const width of [360,768,1024]){const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});await page.goto('http://127.0.0.1:8771/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);for(const img of await page.locator('img:visible').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode())}await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`review/restore-review/after/home-${width}.png`,fullPage:true});await page.close()}
await browser.close();
