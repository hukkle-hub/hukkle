/* 리더 효과와 인연을 재고 맞춘다.
   node leader.mjs            지금 값 재기
   node leader.mjs tune 0 2   카드 절반씩 리더 효과 맞추기 → /tmp/l0.json
   node leader.mjs merge      합쳐서 tuned-lead.json
   node leader.mjs bonds      인연 맞추기 → tuned-bonds.json */
import fs from 'node:fs';import {base,game,REG} from './sim.mjs';import {sysOf,tuned,moveOf,mkBond,BONDS,bonds,C} from './sys.mjs';
const t=tuned(),sys=Object.fromEntries(base.map(b=>[b.id.toLowerCase(),sysOf(b,t[b.id])])),K=['strike','guard','break'];
/* 지역마다 4성 덱이 반반으로 이기는 세기. 여기서 재야 작은 차이도 드러난다 */
let H={yeoja:2.47,nokdong:1.78,palyoung:1.25,geogeum:1.01,naro:.78};
let s=5;const rr=()=>(s=s*16807%2147483647)/2147483647,pick=a=>a[rr()*a.length|0],P=ids=>ids.map(n=>({id:n,name:n,star:4}));
const fill=(ids,not=[],same)=>{const out=[...ids],ks=out.map(i=>sys[i].mv);while(out.length<5){const need=K.find(k=>!ks.includes(k))||pick(K);let x,n=0;do x=pick(base).id.toLowerCase();while(out.includes(x)||not.includes(x)||sys[x].mv!==need||(same&&n++<60&&sys[x].fac!==same));out.push(x);ks.push(need)}return out};
/* 리더의 갈래·속성에만 듣는 효과도 있으니 절반은 같은 속성으로 채운다 */
const decks=(b,N)=>{s=5;return Array.from({length:N},(_,i)=>P(fill([b.id.toLowerCase()],[],i%2?b.faction:null)))};
const wins=(D,S,o={})=>D.reduce((n,p,i)=>n+game(p,REG[i%5],S,{seed:i*31+7,hard:H[REG[i%5]],...o}).won,0)/D.length*100;
const GOAL={잡귀:4,하위신:4.5,신령:5,상위신:5.5,대신:6},isEco=b=>b.leader.ops.every(o=>o.op==='explore'||o.op==='convert');
const goal=b=>isEco(b)?GOAL[b.grade]*.6:GOAL[b.grade];
const delta=(b,q,D,off)=>wins(D,{...sys,[b.id.toLowerCase()]:sysOf(b,{...t[b.id],...q})})-off;
const offOf=(b,D)=>{const id=b.id.toLowerCase();return wins(D,{...sys,[id]:{...sys[id],ld:{n:'',ops:[]}}})};
const [,,cmd,part,of]=process.argv;
if(cmd==='tune'){const out={};base.forEach((b,i)=>{if(i%of!=part)return;const N=1500,D=decks(b,N),off=offOf(b,D),g=goal(b);let q={l:1,e:0},d=delta(b,q,D,off);
  if(Math.abs(d-g)>1){let best=[q,d];const up=d<g;let lo=up?0:.3,hi=up?22:1;for(let k=0;k<6;k++){const m=(lo+hi)/2,z=up?{l:1,e:Math.round(m)}:{l:m,e:0},v=delta(b,z,D,off);if(Math.abs(v-g)<Math.abs(best[1]-g))best=[z,v];if(v<g)lo=m;else hi=m}[q,d]=best}
  out[b.id]={l:+q.l.toFixed(2),e:q.e,dl:+d.toFixed(1)}});fs.writeFileSync(`/tmp/l${part}.json`,JSON.stringify(out))}
else if(cmd==='merge'){const o={...JSON.parse(fs.readFileSync('/tmp/l0.json')),...JSON.parse(fs.readFileSync('/tmp/l1.json'))};fs.writeFileSync('tuned-lead.json',JSON.stringify(Object.fromEntries(base.map(b=>[b.id,o[b.id]]))).replace(/},/g,'},\n'));const bad=base.filter(b=>Math.abs(o[b.id].dl-goal(b))>1.5);console.log('목표 ±1.5%p 밖',bad.length,bad.map(b=>`${b.name} ${o[b.id].dl}/${goal(b)} e${o[b.id].e}`).join(', '))}
else if(cmd==='bonds'){const G=[3,5.5,8],out={};for(const raw of BONDS){const ids=raw[2].toLowerCase().split(' '),x=[4,4,4],row=[];for(const n of[2,3,4]){const k=n-2;if(ids.length<n){x[k]=x[k-1];continue}s=11;const D=Array.from({length:2000},()=>P(fill([...ids].sort(()=>rr()-.5).slice(0,n),ids))),off=wins(D,sys),f=v=>wins(D,sys,{bonds:[mkBond(raw,[v,v,v].map((q,i)=>i===k?q:x[i]))]})-off;let lo=k?x[k-1]:4,hi=40,best=null;for(let i=0;i<6;i++){const m=(lo+hi)/2,v=f(m);if(!best||Math.abs(v-G[k])<Math.abs(best[1]-G[k]))best=[m,v];if(v<G[k])lo=m;else hi=m}x[k]=Math.round(best[0]);row.push(best[1].toFixed(1))}/* 잰 값의 흔들림을 눌러 장수가 늘수록 꼭 오르게 한다 */const c=(v,a,b)=>Math.min(Math.max(v,a),b);x[0]=c(x[0],8,18);x[1]=c(x[1],x[0]+3,24);x[2]=c(x[2],x[1]+3,30);out[raw[0]]=x;console.log(raw[0].padEnd(10),row.join(' / ').padEnd(18),mkBond(raw,x).fx.map(f=>f[0]+' '+f[1].join('/')).join('  '))}fs.writeFileSync('tuned-bonds.json',JSON.stringify(out).replace(/\],/g,'],\n'))}
else if(cmd==='check'){for(const b of bonds){const ids=b.cards,row=[];for(const n of[2,3,4]){if(ids.length<n)break;s=23;const D=Array.from({length:1500},()=>P(fill([...ids].sort(()=>rr()-.5).slice(0,n),ids)));row.push((wins(D,sys,{bonds:[b]})-wins(D,sys)).toFixed(1))}console.log(b.name.padEnd(10),row.join(' / ').padEnd(18),b.fx.map(f=>f[0]+' '+f[1].join('/')).join('  '))}}
else if(cmd==='form'){for(const[id,F]of Object.entries(C.FORM))for(const n of[3,4]){s=7;const inn=base.filter(b=>F.kinds.includes(sys[b.id.toLowerCase()].kind)).map(b=>b.id.toLowerCase()),D=Array.from({length:2500},()=>{let o;for(;;){o=[...inn].sort(()=>rr()-.5).slice(0,n);while(o.length<5){const x=pick(base).id.toLowerCase();if(!o.includes(x)&&!inn.includes(x))o.push(x)}if(new Set(o.map(i=>sys[i].mv)).size>2||rr()<.02)break}return P(o)}),on=wins(D,sys),v=F.v;const k=F.kinds;F.kinds=[];console.log(F.name,n,'장',F.v[n-3],'+'+(on-wins(D,sys)).toFixed(1)+'%p','켰을 때',on.toFixed(1),'카드',inn.length);F.kinds=k}}
else if(cmd==='facset'){for(const n of[3,4,5])for(const f of['당','물','저승']){s=7;const D=Array.from({length:1500},()=>{let o;do{o=fill([pick(base.filter(b=>b.faction===f)).id.toLowerCase()],[],f);while(o.filter(i=>sys[i].fac===f).length>n){const k=o.findLastIndex(i=>sys[i].fac===f);let x;do x=pick(base).id.toLowerCase();while(sys[x].fac===f||o.includes(x)||sys[x].mv!==sys[o[k]].mv);o[k]=x}}while(o.filter(i=>sys[i].fac===f).length!==n);return P(o)});const on=wins(D,sys),z=C.FACSET[n];delete C.FACSET[n];console.log(n,f,JSON.stringify(z),(on-wins(D,sys)).toFixed(1));C.FACSET[n]=z}}
else{const N=+cmd||1200,o=base.map(b=>{const D=decks(b,N);return{b,d:wins(D,sys)-offOf(b,D)}}).sort((x,y)=>x.d-y.d);const v=o.map(x=>x.d.toFixed(1));console.log('최소',v[0],'10%',v[12],'중앙',v[62],'90%',v[112],'최대',v[124]);for(const x of[...o.slice(0,8),...o.slice(-8)])console.log(x.d.toFixed(1).padStart(5),x.b.name,x.b.grade,C.lead(sys[x.b.id.toLowerCase()].ld))}
