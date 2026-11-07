const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs');
const targets=[
 ['SummitSphere demo','https://summitsphere-gamma.vercel.app/'],
 ['SummitSphere source','https://github.com/chaitanya-bhardwaj/SummitSphere'],
 ['Duet source','https://github.com/chaitanya-bhardwaj/codex-antigravity-orchestrator'],
 ['Cortex source','https://github.com/chaitanya-bhardwaj/cortex'],
 ['Oracle Bot releases','https://github.com/chaitanya-bhardwaj/oracle-bot/releases'],
 ['LinkedIn','https://www.linkedin.com/in/chaitanya-bhardwaj-1a1a81372/'],
 ['LeetCode','https://leetcode.com/u/CZoV7jWXRY/'],
 ['Codeforces','https://codeforces.com/profile/Chaitanya97']
];
(async()=>{const browser=await chromium.launch({executablePath:process.env.EDGE_PATH});try{
  const results=await Promise.all(targets.map(async([label,url])=>{
    const page=await browser.newPage();
    try {const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:13000});return {label,status:response.status()}}
    catch(error){return {label,error:error.message.split('\n')[0]}}
    finally {await page.close()}
  }));
  const page=await browser.newPage();
  await page.goto('http://127.0.0.1:8770/');
  const starCount=page.locator('[data-stars]').filter({hasNotText:'snapshot'});
  try{await starCount.waitFor({timeout:8000});results.push({label:'Live star count',value:await starCount.textContent()})}
  catch{results.push({label:'Live star count',value:'Snapshot fallback'})}
  fs.writeFileSync('review/external.json',JSON.stringify(results,null,2)+'\n');
  console.log(results);
}finally{await browser.close()}})().catch(error=>{console.error(error);process.exitCode=1});
