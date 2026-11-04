import { writeFile } from 'node:fs/promises';
const cards = [
 ['Duet','Developer tooling','Antigravity investigates. Codex reviews the evidence.','diagram'],
 ['SummitSphere','Full-stack web','Find a trek by location and check the route before booking.','summitsphere-demo'],
 ['Cortex','Rust contribution','A terminal coding agent with a tool registry and task routing.','cortex-tui'],
 ['Oracle Bot','Browser automation','A desktop utility that navigates courses and tracks progress.','diagram']
];
const info = [
 ['editorial','Work in print','A warm paper journal. The project index and marginal figures share a two-column spread.','Georgia,serif','#f4eada','#302216','#963b27'],
 ['exhibit','Work with the evidence','A dark gallery. Four same-size exhibits pair each project with a real artifact or a process diagram.','system-ui,sans-serif','#161b15','#eff3dc','#c9f582'],
 ['notebook','Build log','A graph-paper ledger. An index rail links to dated-free engineering entries with annotated figures.','ui-monospace,monospace','#e5eafa','#182b4b','#245087']
];
for(const [id,title,note,font,paper,ink,accent] of info){
 const entries = cards.map(([name,kind,desc,asset],i)=>`<article id="p${i}"><header><small>0${i+1} / ${kind}</small><h2>${name}</h2><p>${desc}</p></header><figure>${asset==='diagram' ? `<ol><li>${i===0?'Investigate':'Navigate'}</li><li>${i===0?'Review evidence':'Record progress'}</li></ol>` : `<img src="../../site/assets/${asset}.png" alt="${name} interface">`}</figure></article>`).join('');
 await writeFile(new URL(`${id}.html`,import.meta.url),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Design exploration</title>
 <style>
 *{box-sizing:border-box}body{margin:0;background:${paper};color:${ink};font:16px/1.55 ${font}}a,small{color:${accent}}a:focus-visible{outline:2px solid;outline-offset:3px}a{display:inline-flex;align-items:center;min-height:44px}main,.mast,footer{width:min(1200px,calc(100% - 40px));margin:auto}.mast,footer{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid}.mast b{align-self:center}h1{font-size:clamp(42px,8vw,108px);line-height:.98;letter-spacing:-.07em;margin:.23em 0}h2{margin:0;font-size:clamp(23px,3vw,39px);letter-spacing:-.04em}p{max-width:55ch;margin:8px 0}figure{margin:0}img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}ol{padding:14px 26px;margin:0}small{font:700 12px/1.4 monospace;text-transform:uppercase;letter-spacing:.07em}.intro{padding:40px 0}.grid{display:grid;gap:18px;margin-bottom:50px}
 .editorial .intro{border-bottom:4px double}.editorial .grid{grid-template-columns:1fr 1fr;gap:0 5vw}.editorial article{padding:24px 0;border-bottom:1px solid}.editorial figure{max-width:420px;margin-top:12px;background:#e6d8c1}.editorial article:nth-child(even){margin-top:45px}
 .exhibit .intro{display:grid;grid-template-columns:2fr 1fr;gap:30px;align-items:end}.exhibit .grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.exhibit article{border:1px solid #55624b;background:#242d20;display:flex;flex-direction:column-reverse;justify-content:flex-end}.exhibit article header{padding:14px}.exhibit figure{background:#303d28;min-height:130px;display:grid;align-items:center}.exhibit img{height:150px}
 .notebook{background-image:linear-gradient(#bfcae5 1px,transparent 1px);background-size:100% 28px}.notebook main{display:grid;grid-template-columns:170px 1fr;gap:25px}.notebook .intro{grid-column:2}.notebook aside{grid-row:2}.notebook aside a{display:flex}.notebook .grid{gap:0}.notebook article{display:grid;grid-template-columns:1fr 1fr;gap:18px;border-top:1px solid;padding:18px 0}.notebook figure{background:#f6f8ff;border:1px solid #56759d}
 @media(max-width:780px){.exhibit .intro,.notebook main{display:block}.exhibit .grid{grid-template-columns:1fr 1fr}.notebook aside{display:flex;flex-wrap:wrap;gap:0 14px}.editorial article:nth-child(even){margin:0}}
 @media(max-width:480px){.editorial .grid,.exhibit .grid,.notebook article{grid-template-columns:1fr}.intro{padding:28px 0}}
 </style><body class="${id}"><div class="mast"><b>Chaitanya Bhardwaj</b><a href="#work">Work index ↓</a></div><main><section class="intro"><div><small>Software engineering portfolio</small><h1>${title}</h1></div><p>${note}</p></section>${id==='notebook'?'<aside aria-label="Index">'+cards.map(([name],i)=>`<a href="#p${i}">0${i+1} ${name}</a>`).join('')+'</aside>':''}<section class="grid" id="work" aria-label="Selected work">${entries}</section></main><footer><span>Concept / ${id}</span><a href="#work">Return to work ↑</a></footer></body></html>`);
}
