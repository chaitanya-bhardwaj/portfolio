const user = 'chaitanya-bhardwaj';
const excludedRepos = new Set(['is-a-dev/register', 'free-domains/is-a.bot', 'is-a-dev/is-a.bot']);

export function qualifies(repo){
 return repo.owner?.type==='Organization' && repo.owner?.login?.toLowerCase()!==user.toLowerCase() && repo.fork===false && repo.private===false && repo.stargazers_count>100 && repo.name?.toLowerCase()!=='cortex' && !excludedRepos.has(repo.full_name?.toLowerCase());
}
export async function collectMerged(request){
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
 return {merged:repos.reduce((n,r)=>n+r.merged,0),repos,updatedAt:new Date().toISOString(),criteria:'Merged PRs in public, non-fork organization repositories with more than 100 stars. Personal projects, Cortex, and domain registry requests excluded.'};
}
