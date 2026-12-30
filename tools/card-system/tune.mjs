/* node tune.mjs 부분 전체 → /tmp/t부분.json : 카드마다 스킬 세기를 맞춘다 */
import {base,rateCard} from './sim.mjs';import fs from 'node:fs';
const [,,part,of]=process.argv,G={잡귀:-.012,하위신:-.006,신령:0,상위신:.012,대신:.03},H={1:1.4,6:1.7},mid={1:rateCard(null,1,{},4000,H[1]).w,6:0};
const all=[...base].filter((_,i)=>i%5===2).map(b=>rateCard(b,6,{},500,H[6]).w).sort((a,b)=>a-b);mid[6]=all[all.length>>1];const m1=base.filter((_,i)=>i%5===2).map(b=>rateCard(b,1,{},500,H[1]).w).sort((a,b)=>a-b);mid[1]=m1[m1.length>>1];
const N=900,bis=(f,t,lo,hi)=>{let b=null;for(let i=0;i<6;i++){const m=(lo+hi)/2,w=f(m);if(!b||Math.abs(w-t)<Math.abs(b[1]-t))b=[m,w];if(w<t)lo=m;else hi=m}return b};
const out={};base.forEach((b,i)=>{if(i%of!=part)return;const q={k:1,n:1,s:1,t:1,g:1},t1=mid[1]+G[b.grade],t6=mid[6]+G[b.grade];let w;
 w=rateCard(b,1,q,1500,H[1]).w;if(Math.abs(w-t1)>.02){[q.k,w]=bis(x=>rateCard(b,1,{...q,k:x},N,H[1]).w,t1,.6,1.6);if(Math.abs(w-t1)>.03)[q.n,w]=bis(x=>rateCard(b,1,{...q,n:x},N,H[1]).w,t1,.92,1.1)}
 w=rateCard(b,6,q,1500,H[6]).w;if(Math.abs(w-t6)>.02){[q.s,w]=bis(x=>rateCard(b,6,{...q,s:x},N,H[6]).w,t6,.45,1.8);if(Math.abs(w-t6)>.03)[q.t,w]=bis(x=>rateCard(b,6,{...q,t:x},N,H[6]).w,t6,.6,1.5);if(Math.abs(w-t6)>.03)[q.g,w]=bis(x=>rateCard(b,6,{...q,g:x},N,H[6]).w,t6,.9,1.1)}
 for(const k in q)q[k]=+q[k].toFixed(3);out[b.id]={...q,d1:+(rateCard(b,1,q,2500,H[1],9).w-t1).toFixed(3),d6:+(rateCard(b,6,q,2500,H[6],9).w-t6).toFixed(3)}});
fs.writeFileSync(`/tmp/t${part}.json`,JSON.stringify(out));console.log(mid);
