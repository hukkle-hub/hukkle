/* 실제 게임과 같은 전투를 화면 없이 돌린다 */
export {base} from "./sys.mjs";
import {C,sysOf,base,bonds} from './sys.mjs';
export const REG=Object.keys(C.BOSS);
export const game=(party,region,sys,o={})=>C.auto(party,region,{...o,sys,bonds:o.bonds||[]});
/* 견줄 때 쓰는 특징 없는 카드 */
const TI=[[140,55,700,80],[238,94,1190,90],[405,159,2023,100],[688,270,3439,110],[1403,551,7016,120],[2105,826,10524,128]];
const plain=(mv,fac)=>({fac,role:'밸런스',mv,kind:'-',stat:TI.map(t=>[...t,0]),sk:{n:'',d:'',r:[34,38,42],a:[1,1.15,1.3].map(c=>[{op:'dmg',coef:c,target:'enemy_one'}])},tr:{n:'',k:'crit',v:5},ld:{n:'',ops:[]},uq:{n:'',d:'',e:[1.5,1.8].map(c=>[{trigger:'on_cast',actions:[{op:'dmg',coef:c,target:'enemy_one'}]}])},flavor:'',hid:''});
export const PLAIN=Object.fromEntries(['strike','guard','break'].flatMap(m=>['당','물','저승'].map(f=>[`n${m}${f}`,plain(m,f)])));
const K=['strike','guard','break'],FC=['당','물','저승'];
export function rateCard(b,star,q,n,hard,seed=1){const x=b?sysOf(b,q):null,sys={...PLAIN,X:x},mv=x?x.mv:null,fac=x?x.fac:null;let w=0,t=0,u=0,h=0;
 for(let i=0;i<n;i++){const m=mv||K[i%3],o=K.filter(k=>k!==m),f=fac||FC[(i/3|0)%3],g=FC.filter(z=>z!==f);if(i&1)o.reverse();const mates=[`n${o[0]}${g[0]}`,`n${o[0]}${f}`,`n${o[1]}${g[1]}`,`n${m}${g[i%2]}`].map(id=>({id,name:id,star}));
  const P=[...mates,x?{id:'X',name:'X',star}:{id:`n${m}${f}`,name:'N',star}];if(!x)P[1]={...P[1]};const seen=new Set;P.forEach(p=>{while(seen.has(p.id)&&p.id!=='X'){const alt=Object.keys(PLAIN).find(k=>k.startsWith(p.id.slice(0,p.id.length-(/저승$/.test(p.id)?2:1)))&&!seen.has(k));if(!alt)break;p.id=alt}seen.add(p.id)});
  const r=game(P,REG[i%5],sys,{seed:seed*7919+i*104729,hard,watch:'X',power:TIERP[star-1]*5});w+=r.won;t+=r.turns;u+=r.uses;h+=r.hp}
 return{w:w/n,t:t/n,u:u/n,h:h/n}}
export const TIERP=TI.map(t=>t[0]+t[1]*1.6+t[2]*.28);
