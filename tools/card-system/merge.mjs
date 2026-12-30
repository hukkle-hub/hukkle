import fs from 'node:fs';import {base} from './sys.mjs';const t={...JSON.parse(fs.readFileSync('/tmp/t0.json')),...JSON.parse(fs.readFileSync('/tmp/t1.json'))};fs.writeFileSync('tuned.json',JSON.stringify(Object.fromEntries(base.map(b=>[b.id,t[b.id]]))).replace(/},/g,'},\n'));
for(const k of['d1','d6']){const v=base.map(b=>t[b.id][k]).sort((a,b)=>a-b);console.log(k,'목표와 차이 최소',v[0],'최대',v[124],'±4%p 밖',v.filter(x=>Math.abs(x)>.04).length)}
console.log(base.filter(b=>Math.abs(t[b.id].d1)>.04||Math.abs(t[b.id].d6)>.04).map(b=>b.id+b.name+JSON.stringify(t[b.id])).join('\n'));
