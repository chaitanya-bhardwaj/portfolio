const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-before-'));
for (const file of execFileSync('git', ['ls-tree', '--name-only', '98e9fe1:site'], {encoding:'utf8'}).trim().split(/\r?\n/)) {
  fs.writeFileSync(path.join(root, file), execFileSync('git', ['show', '98e9fe1:site/' + file]));
}
const servers = [
  spawn(process.execPath, ['tools/serve.mjs','8881',root]),
  spawn(process.execPath, ['tools/serve.mjs','8882'])
];
const ready = process => new Promise((resolve, reject) => {
  process.stdout.once('data', resolve);
  process.once('exit', code => reject(Error('Server exited ' + code)));
});
(async()=>{
  await Promise.all(servers.map(ready));
  const skill = process.env.FLASH_BENCH;
  if (!skill) throw Error('Set FLASH_BENCH to the installed Huashu Flash bench.py');
  const readyCondition = "document.readyState !== 'loading' && !!document.querySelector('h1') && !!document.querySelector('#work a[href$=\".html\"]')";
  const bench = spawn('py', ['-3',skill,'--url','http://127.0.0.1:8881/','--url-b','http://127.0.0.1:8882/','--runs','10','--profile','fast4g','--width','390','--height','844','--ready',readyCondition,'--out','review/flash-mobile.json'], {stdio:'inherit',env:{...process.env,PYTHONIOENCODING:'utf-8'}});
  const code = await new Promise((resolve,reject)=>{bench.on('error',reject);bench.on('exit',resolve)});
  if (code !== 0) throw Error('Benchmark exited ' + code);
})().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>{
  for(const server of servers) server.kill();
  fs.rmSync(root,{recursive:true,force:true});
});
