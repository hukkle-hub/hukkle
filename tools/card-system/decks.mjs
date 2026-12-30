/* 실제 덱으로 다섯 지역을 돈다: 별 단계별·추천 덱·무작위 플레이 */
import {base,game,REG} from './sim.mjs';import {sysOf,tuned,bonds,C,moveOf} from './sys.mjs';
const t=tuned(),sys=Object.fromEntries(base.map(b=>[b.id.toLowerCase(),sysOf(b,t[b.id])])),B=Object.fromEntries(base.map(b=>[b.id.toLowerCase(),b]));
const P=(id,star,man,final=[],hidden)=>({id,name:B[id].name,star,manifested:!!man,final,hidden});
const run=(name,mk,o={})=>{const row=REG.map((r,k)=>{let w=0,n=0,h=0,N=o.n||500;for(let i=0;i<N;i++){const g=game(mk(i),r,sys,{bonds,seed:i*97+k*13+1,...o});w+=g.won;n+=g.turns;h+=g.won?g.hp:0}return`${(w/N*100).toFixed(0)}%/${(n/N).toFixed(1)}수`});console.log(name.padEnd(16),row.join('  '))};
let s=7;const rr=()=>(s=s*16807%2147483647)/2147483647,pick=a=>a[rr()*a.length|0],K=['strike','guard','break'];
const rand=(star)=>()=>{const p=[...K,pick(K),pick(K)],ids=[];for(const k of p){let b;do b=pick(base);while(moveOf(b)!==k||ids.includes(b.id));ids.push(b.id)}return ids.sort(()=>rr()-.5).map(i=>P(i.toLowerCase(),star))};
console.log(''.padEnd(16),REG.join('      '));
run('처음 받는 덱',()=>[P('c075',6,1,['N01','N03']),P('c071',5),P('c045',4),P('c121',6),P('c034',5)]);
run('검수 mixed',()=>[P('c075',6,1),P('c001',3),P('c002',2),P('c121',5),P('c034',4)]);
run('검수 low',()=>[P('c075',3),P('c001',1),P('c002',2),P('c121',2),P('c034',2)]);
for(const st of[1,2,3,4,5,6])run(`아무 덱 ${st}성`,rand(st));
run('시왕 6성 인연',()=>['c117','c113','c121','c124','c123'].map(i=>P(i,6)));
run('6성 엉터리 플레이',rand(6),{random:true});run('3성 엉터리 플레이',rand(3),{random:true});
if(process.argv[2]){const L=base.map(b=>{let w=0,N=300;for(let i=0;i<N;i++){const m=rand(5)().filter(p=>p.id!==b.id.toLowerCase()).slice(0,4);w+=game([P(b.id.toLowerCase(),5),...m],REG[i%5],sys,{bonds:[],seed:i*31+5,hard:1.25}).won}return[b.id+b.name,w/N]}).sort((a,b)=>a[1]-b[1]);console.log('리더로 세웠을 때 약함',L.slice(0,8).join(' '),'\n강함',L.slice(-8).join(' '),'중앙',L[62][1]);
 const D={};for(let i=0;i<6000;i++){const p=rand(5)(),k=p.map(x=>B[x.id].skill.type).sort();const w=game(p,REG[i%5],sys,{bonds,seed:i,hard:1.25}).won;for(const x of new Set(k)){(D[x]??=[0,0])[0]+=w;D[x][1]++}}console.log('갈래별 덱 승률',Object.entries(D).map(([k,v])=>k+' '+(v[0]/v[1]*100).toFixed(0)).join(' '))}
