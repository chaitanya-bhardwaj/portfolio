const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_PATH});
 const targets = [
  ['SummitSphere demo','https://summitsphere-gamma.vercel.app/'],
  ['LinkedIn','https://www.linkedin.com/in/chaitanya-bhardwaj-1a1a81372/'],
  ['LeetCode','https://leetcode.com/u/CZoV7jWXRY/'],
  ['Codeforces','https://codeforces.com/profile/Chaitanya97'],
  ['Oracle API','https://api.github.com/repos/Chaitanya-970/oracle-bot'],
  ['Merged PR API','https://api.github.com/search/issues?q=is%3Apr+is%3Amerged+author%3AChaitanya-970&sort=updated&per_page=5']
 ];
 try {
 const results=await Promise.all(targets.map(async ([name,url])=>{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  try {
   const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:14000});
   if(name==='SummitSphere demo' && response.ok()) {
    await page.locator('body').waitFor();
    if((await page.locator('body').innerText()).includes('SummitSphere')) await page.screenshot({path:'site/assets/summitsphere-demo.png'});
   }
   return {name,status:response.status(),title:await page.title()};
  }catch(e){return {name,error:e.message.split('\n')[0]}}
  finally{await page.close()}
 }));
 fs.writeFileSync('review/external.json',JSON.stringify(results,null,2)+'\n');
 console.log(results);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
