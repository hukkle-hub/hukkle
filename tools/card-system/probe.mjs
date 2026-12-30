import {base,rate} from './build.mjs';const t0=Date.now();
for(const st of[1,6]){const r=base.map(b=>[b.id,b.name,b.role,b.grade,b.skill.type,b.trait.k,rate(b,st,{},400).w]);r.sort((a,b)=>a[6]-b[6]);const v=r.map(x=>x[6]);console.log('성',st,'평균',(v.reduce((a,b)=>a+b)/v.length).toFixed(3),'최소',v[0],'최대',v.at(-1));console.log(r.slice(0,8).map(x=>x.join(' ')).join('\n'));console.log('…');console.log(r.slice(-10).map(x=>x.join(' ')).join('\n'));
for(const k of[2,4])for(const g of new Set(r.map(x=>x[k]))){const a=r.filter(x=>x[k]===g).map(x=>x[6]);console.log(g,(a.reduce((x,y)=>x+y)/a.length).toFixed(3),a.length)}}
console.log(rate(base[0],6,{},200).t,(Date.now()-t0)/1000)
