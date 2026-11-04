const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.EDGE_PATH});try{
 for(const concept of ['editorial','exhibit','notebook']) for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.goto(pathToFileURL(path.resolve('review/concepts/'+concept+'.html')).href);
  await page.screenshot({path:'review/previews/'+concept+'-'+width+'.png',fullPage:true});
  await page.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
