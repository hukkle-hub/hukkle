/* 실제 게임과 같은 전투를 화면 없이 돌린다 */
export {base} from "./sys.mjs";
import {C,sysOf,base,bonds} from './sys.mjs';
export const MOVES={yeoja:[['a',18,'break'],['b',26,'guard'],['c',21,'strike']],nokdong:[['a',21,'break'],['b',29,'guard'],['c',24,'strike']],palyoung:[['a',24,'break'],['b',32,'guard'],['c',27,'strike']],geogeum:[['a',27,'break'],['b',35,'guard'],['c',30,'strike']],naro:[['a',30,'break'],['b',38,'guard'],['c',33,'strike']]};
export const MOVES2={yeoja:[['d',30,'strike'],['e',32,'guard'],['f',29,'break']],nokdong:[['d',33,'guard'],['e',31,'break'],['f',36,'strike']],palyoung:[['d',34,'break'],['e',37,'guard'],['f',39,'strike']],geogeum:[['d',40,'guard'],['e',42,'strike'],['f',38,'break']],naro:[['d',43,'guard'],['e',46,'strike'],['f',41,'break']]};
export const FAV={yeoja:'break',nokdong:'guard',palyoung:'break',geogeum:'strike',naro:'break'},HEAT={yeoja:0,nokdong:1,geogeum:0,naro:3,palyoung:1},REG=Object.keys(FAV);
export function rng(s){s>>>=0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* 사람처럼: 아는 수는 맞는 카드로, 처음 보는 수는 반반, 맞는 카드가 쉬면 버틴다. skill 이 낮으면 실수가 잦다. */
export function game(party,region,sys,o={}){const r=rng(o.seed||1),S=C.create({region,party,sys,bonds:o.bonds||[],rng:r,moves:MOVES[region],moves2:MOVES2[region],favored:FAV[region],heat:HEAT[region],hard:o.hard,power:o.power}),known=new Set(['a','b','c']),skill=o.skill??.95,comp=party.find(p=>p.manifested);
 let blocks=0,uses=0;while(!S.over&&S.turn<70){if(S.pushOpen&&C.hpPct(S)>55&&r()<skill)C.push(S);const F=S.A.filter(u=>C.canPlay(S,u));let k=S.move[2];if(!known.has(S.move[0])&&r()<.5||r()>skill)k=['strike','guard','break'][r()*3|0];
  if(o.random)k=null;let L=S.B.miss||!k?F:F.filter(u=>u.kind===k||S.companion===u.id);if(!L.length&&F.length&&o.random)L=F;known.add(S.move[0]);
  let id=null;if(L.length){L.sort((a,b)=>o.watch?(b.id===o.watch)-(a.id===o.watch):(b.uq&&b.cd<=0)-(a.uq&&a.cd<=0)||b.ap*b.hp/b.max-a.ap*a.hp/a.max);id=(o.random?L[r()*L.length|0]:L[0]).id}else blocks++;
  if(id&&id===o.watch)uses++;const R=C.play(S,id);if(S.phase===3&&comp&&!S.companion&&S.A.find(u=>u.id===comp.id).up)S.companion=comp.id}
 return{won:S.over==='won',turns:S.turn,hp:C.hpPct(S),blocks,uses,down:S.A.filter(u=>!u.up).length}}
/* 견줄 때 쓰는 특징 없는 카드 */
const TI=[[140,55,700,80],[238,94,1190,90],[405,159,2023,100],[688,270,3439,110],[1403,551,7016,120],[2105,826,10524,128]];
const plain=(mv,fac)=>({fac,role:'밸런스',mv,kind:'공격',stat:TI.map(t=>[...t,0]),sk:{n:'',d:'',r:[34,38,42],a:[1,1.15,1.3].map(c=>[{op:'dmg',coef:c,target:'enemy_one'}])},tr:{n:'',k:'crit',v:5},ld:{n:'',ops:[]},uq:{n:'',d:'',e:[1.5,1.8].map(c=>[{trigger:'on_cast',actions:[{op:'dmg',coef:c,target:'enemy_one'}]}])},flavor:'',hid:''});
export const PLAIN=Object.fromEntries(['strike','guard','break'].flatMap(m=>['당','물','저승'].map(f=>[`n${m}${f}`,plain(m,f)])));
const K=['strike','guard','break'],FC=['당','물','저승'];
export function rateCard(b,star,q,n,hard,seed=1){const x=b?sysOf(b,q):null,sys={...PLAIN,X:x},mv=x?x.mv:null,fac=x?x.fac:null;let w=0,t=0,u=0,h=0;
 for(let i=0;i<n;i++){const m=mv||K[i%3],o=K.filter(k=>k!==m),f=fac||FC[(i/3|0)%3],g=FC.filter(z=>z!==f);if(i&1)o.reverse();const mates=[`n${o[0]}${g[0]}`,`n${o[0]}${f}`,`n${o[1]}${g[1]}`,`n${m}${g[i%2]}`].map(id=>({id,name:id,star}));
  const P=[...mates,x?{id:'X',name:'X',star}:{id:`n${m}${f}`,name:'N',star}];if(!x)P[1]={...P[1]};const seen=new Set;P.forEach(p=>{while(seen.has(p.id)&&p.id!=='X'){const alt=Object.keys(PLAIN).find(k=>k.startsWith(p.id.slice(0,p.id.length-(/저승$/.test(p.id)?2:1)))&&!seen.has(k));if(!alt)break;p.id=alt}seen.add(p.id)});
  const r=game(P,REG[i%5],sys,{seed:seed*7919+i*104729,hard,watch:'X',power:TIERP[star-1]*5});w+=r.won;t+=r.turns;u+=r.uses;h+=r.hp}
 return{w:w/n,t:t/n,u:u/n,h:h/n}}
export const TIERP=TI.map(t=>t[0]+t[1]*1.6+t[2]*.28);
