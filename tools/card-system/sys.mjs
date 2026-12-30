/* author.mjs + master-db + tuned.json → 전투가 읽는 카드 자료 */
import fs from 'node:fs';import {base,statAt,cardAt,BONDS} from './build.mjs';import {HIDDEN} from './author.mjs';import '../../card-combat.js';
export const C=globalThis.HYCombat;
/* 맡는 수: 카드의 스킬 갈래로 정한다. 별이 올라도 바뀌지 않는다. */
export const moveOf=b=>{const t=b.skill.type;return['debuff','seal','special'].includes(t)||(t==='aoe'&&b.faction==='저승')?'break':['buff','heal','summon','revive'].includes(t)?'guard':'strike'};
export const KIND={single:'공격',aoe:'광역',special:'연속 행동',buff:'강화',debuff:'약화',heal:'회복',seal:'봉쇄',counter:'반격',summon:'지원',revive:'되살림'};
/* 리더 효과: 원본에 배율(l)을 곱하고, 모자란 만큼 갈래에 맞는 능력(e)을 더한다 */
export const leadExtra=b=>b.role==='탱커'||['buff','heal','summon','revive'].includes(b.skill.type)?'hp':'ap';
export function leadOps(b,q={}){const m=q.l||1,ops=[];for(const o of b.leader.ops){const x={...o};if(x.op==='explore'||x.op==='convert'){const f=ops.find(y=>y.op==='explore'&&y.field!=='부정'&&x.field!=='부정'&&x.field!=='신표'&&y.field!=='신표');if(f){f.pct=Math.abs(f.pct)+Math.abs(x.pct||x.chance);continue}}else if(x.pct)x.pct=Math.round(x.pct*(x.pct<0&&x.filter!=='enemy'?1:m));ops.push(x)}
 const e=Math.round(q.e||0);if(e){const s=leadExtra(b),h=ops.find(o=>o.op==='stat'&&o.stat===s&&o.filter==='all');if(h)h.pct+=e;else ops.push({op:'stat',stat:s,pct:e,filter:'all'})}return ops}
const rate=r=>Math.min(70,r*C.T.RATE_MUL+C.T.RATE_ADD);
export function sysOf(b,q={}){const at=s=>cardAt(b,s,q),st=[1,2,3,4,5,6].map(s=>{const x=at(s).stat;const m=q.m||1;return[Math.round(x.ap*m),Math.round(x.dp*m),Math.round(x.hp*m),x.spd,x.cost]});
 return{fac:b.faction,role:b.role,mv:moveOf(b),kind:KIND[b.skill.type],stat:st,sk:{n:b.skill.name,d:b.skill.desc,r:[1,3,6].map(s=>rate(at(s).skill.rate)),a:[1,3,6].map(s=>at(s).skill.actions)},tr:{n:b.trait.name,...at(6).trait},ld:{n:b.leader.name,ops:leadOps(b,q)},uq:{n:b.uniq.name,d:b.uniq.text,e:[at(5).uniq.effects,at(6).uniq.effects]},flavor:b.flavor,hid:HIDDEN[Number(b.id.slice(1))-1]}}
const load=f=>{try{return JSON.parse(fs.readFileSync(new URL(f,import.meta.url)))}catch{return{}}};
/* tuned.json 카드 세기, tuned-lead.json 리더 효과, tuned-bonds.json 인연 */
export const tuned=()=>{const a=load('./tuned.json'),l=load('./tuned-lead.json');return Object.fromEntries(base.map(b=>[b.id,{...a[b.id],...l[b.id]}]))};
export const tunedBonds=()=>load('./tuned-bonds.json');
/* 인연: 이름에 맞는 능력(앞) + 받쳐 주는 능력(뒤). x 는 2·3·4장일 때의 세기 */
const BM={dp:[12,18,25],spd:[5,8,12],heal_up:[15,25,35],crit:[6,10,15]},rd=n=>Math.round(n);
export const mkBond=([name,desc,ids,s],x=[10,13,16])=>({name,desc,cards:ids.toLowerCase().split(' '),fx:BM[s]?[[s,BM[s]],[s==='crit'?'ap':'hp',x.map(rd)]]:[[s,x.map(rd)],[s==='hp'?'ap':'hp',x.map(n=>rd(n*.6))]]});
export const bonds=BONDS.map(b=>mkBond(b,tunedBonds()[b[0]]));
export {base,BONDS};
