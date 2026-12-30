import {base,rate} from './build.mjs';import fs from 'node:fs';
const [,,part,of]=process.argv,G={잡귀:.985,하위신:.992,신령:1,상위신:1.012,대신:1.03},E={1:.97,6:1.045};
const bis=(f,lo,hi,n=7)=>{const a=f(lo),b=f(hi);if(a>=.5)return[lo,a];if(b<=.5)return[hi,b];let w;for(let i=0;i<n;i++){const m=(lo+hi)/2;w=f(m);if(w<.5)lo=m;else hi=m}const m=(lo+hi)/2;return[+m.toFixed(3),w]};
const out={};base.forEach((b,i)=>{if(i%of!=part)return;const N=500,q={k:1,n:1,s:1,t:1,g:1};let w;
 const e1=E[1]*G[b.grade],e6=E[6]*G[b.grade];
 [q.k,w]=bis(x=>rate(b,1,{...q,k:x},N,e1).w,.62,1.7);if(Math.abs(w-.5)>.05)[q.n,w]=bis(x=>rate(b,1,{...q,n:x},N,e1).w,.93,1.1);const w1=rate(b,1,q,1200,e1,5).w;
 [q.s,w]=bis(x=>rate(b,6,{...q,s:x},N,e6).w,.25,2);if(Math.abs(w-.5)>.05)[q.t,w]=bis(x=>rate(b,6,{...q,t:x},N,e6).w,.5,1.6);if(Math.abs(w-.5)>.05)[q.g,w]=bis(x=>rate(b,6,{...q,g:x},N,e6).w,.86,1.12);const w6=rate(b,6,q,1200,e6,5).w;
 out[b.id]={...q,w1:+w1.toFixed(3),w6:+w6.toFixed(3)}});
fs.writeFileSync(`/tmp/t${part}.json`,JSON.stringify(out));
