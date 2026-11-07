import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const exec = promisify(execFile);
const user = 'Chaitanya-970';
// gh keeps local credentials out of both the source and the browser. On other hosts,
// use a server-only GITHUB_TOKEN or the public GitHub API.
async function github(path) {
  if (!/^(search\/issues\?|repos\/[\w.-]+\/[\w.-]+$)/.test(path)) throw new Error('Invalid GitHub path');
  if (!process.env.GITHUB_TOKEN) {
    try { return JSON.parse((await exec('gh', ['api', path], {timeout:20000,maxBuffer:8*1024*1024,windowsHide:true})).stdout); }
    catch(error) { if(error.code!=='ENOENT') throw new Error('GitHub request unavailable'); }
  }
  const response=await fetch('https://api.github.com/'+path,{signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.github+json','User-Agent':'Chaitanya-portfolio',...(process.env.GITHUB_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_TOKEN}:{})}});
  if(!response.ok)throw new Error('GitHub unavailable');
  return response.json();
}
export function qualifies(repo){
 return repo.owner?.type==='Organization' && repo.owner?.login?.toLowerCase()!==user.toLowerCase() && repo.fork===false && repo.private===false && repo.stargazers_count>100 && repo.name?.toLowerCase()!=='cortex';
}
export async function collectMerged(request=github){
 const items=[];
 for(let page=1;page<=10;page++){
  const result=await request('search/issues?q='+encodeURIComponent(`author:${user} is:pr is:merged`)+`&per_page=100&page=${page}`);
  if(result.incomplete_results || result.total_count>1000)throw new Error('Incomplete GitHub search');
  if(!Array.isArray(result.items))throw new Error('Invalid GitHub search');
  items.push(...result.items);
  if(items.length>=result.total_count)break;
 }
 const grouped=new Map();
 for(const item of items){
  const match=/^https:\/\/api.github.com\/repos\/([\w.-]+\/[\w.-]+)$/.exec(item.repository_url||'');
  if(!match)continue;
  const name=match[1];if(name.toLowerCase().startsWith(user.toLowerCase()+'/') || name.split('/')[1].toLowerCase()==='cortex')continue;
  if(!grouped.has(name))grouped.set(name,new Set());grouped.get(name).add(item.number);
 }
 const repos=[];
 // Limited parallel requests to respect upstream quotas.
 const entries=[...grouped];
 for(let offset=0;offset<entries.length;offset+=4){
  await Promise.all(entries.slice(offset,offset+4).map(async([name,numbers])=>{
   const repo=await request('repos/'+name);if(!qualifies(repo))return;
   repos.push({name:repo.name,fullName:repo.full_name,organization:repo.owner.login,stars:repo.stargazers_count,merged:numbers.size,url:'https://github.com/'+name+'/pulls?q='+encodeURIComponent(`is:pr is:merged author:${user}`)});
  }));
 }
 repos.sort((a,b)=>b.merged-a.merged||a.fullName.localeCompare(b.fullName));
 return {merged:repos.reduce((n,r)=>n+r.merged,0),repos,updatedAt:new Date().toISOString(),criteria:'Merged PRs in public, non-fork organization repositories with more than 100 stars. Personal projects and Cortex excluded.'};
}
let cached;
export async function mergedContributions(){
 if(!cached || Date.now()>cached.expires){cached={expires:Date.now()+600000,promise:collectMerged().catch(error=>{cached=undefined;throw error;})};}
 return cached.promise;
}
