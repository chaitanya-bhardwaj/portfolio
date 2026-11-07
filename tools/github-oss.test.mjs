import assert from 'node:assert/strict';
import {qualifies,collectMerged} from './github-oss.mjs';
const good={name:'project',full_name:'org/project',owner:{type:'Organization',login:'org'},fork:false,private:false,stargazers_count:101};
assert(qualifies(good));
for (const full_name of ['is-a-dev/register', 'free-domains/is-a.bot', 'is-a-dev/is-a.bot']) {
  assert.equal(qualifies({...good, full_name}), false);
}
for(const change of [{fork:true},{private:true},{stargazers_count:100},{name:'cortex'},{owner:{type:'User',login:'someone'}},{owner:{type:'Organization',login:'chaitanya-bhardwaj'}}])assert(!qualifies({...good,...change}));
const response=await collectMerged(async path=>path.startsWith('search/')?{total_count:4,incomplete_results:false,items:[{repository_url:'https://api.github.com/repos/org/project',number:1},{repository_url:'https://api.github.com/repos/org/project',number:1},{repository_url:'https://api.github.com/repos/org/project',number:2},{repository_url:'https://api.github.com/repos/user/personal',number:3}]}:path==='repos/org/project'?good:{...good,owner:{type:'User',login:'user'}});
assert.equal(response.merged,2);assert.equal(response.repos.length,1);
await assert.rejects(()=>collectMerged(async()=>({total_count:1001,items:[],incomplete_results:false})),/Incomplete/);
console.log('OSS qualification, strict star threshold, deduplication and incomplete-result checks passed.');
