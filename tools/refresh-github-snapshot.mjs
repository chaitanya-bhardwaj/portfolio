import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {writeFile} from 'node:fs/promises';
import {collectMerged} from './github-merged.mjs';

const exec = promisify(execFile);

async function request(path) {
  const {stdout} = await exec('gh', ['api', path], {
    timeout: 20000,
    maxBuffer: 8 * 1024 * 1024,
    windowsHide: true
  });
  return JSON.parse(stdout);
}

const [user, oss] = await Promise.all([request('users/chaitanya-bhardwaj'), collectMerged(request)]);
if (!Number.isInteger(user.public_repos)) throw new Error('Invalid public repository count');

const profile = {repos: user.public_repos, updatedAt: oss.updatedAt};
await writeFile(new URL('./github-snapshot.json', import.meta.url), JSON.stringify({profile, oss}, null, 2) + '\n');
console.log('Verified', profile.repos, 'public repositories and', oss.merged, 'qualifying merged PRs.');
