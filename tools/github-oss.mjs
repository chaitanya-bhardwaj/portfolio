import {collectMerged as collectMergedWith} from './github-merged.mjs';
export {qualifies} from './github-merged.mjs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const exec = promisify(execFile);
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
export function collectMerged(request = github) {
  return collectMergedWith(request);
}

let cached;
export async function mergedContributions(){
 if(!cached || Date.now()>cached.expires){cached={expires:Date.now()+600000,promise:collectMerged().catch(error=>{cached=undefined;throw error;})};}
 return cached.promise;
}
