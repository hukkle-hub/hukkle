/* author.mjs + master-db + tuned.json → 전투가 읽는 카드 자료 */
import fs from 'node:fs';import {base,statAt,cardAt,BONDS} from './build.mjs';import {HIDDEN} from './author.mjs';import '../../card-combat.js';
export const C=globalThis.HYCombat;
const SN={dp:'방어',ap:'공격',hp:'체력',spd:'속도',crit:'치명',heal_up:'회복량'};
/* 맡는 수: 카드의 스킬 갈래로 정한다. 별이 올라도 바뀌지 않는다. */
export const moveOf=b=>{const t=b.skill.type;return['debuff','seal','special'].includes(t)||(t==='aoe'&&b.faction==='저승')?'break':['buff','heal','summon','revive'].includes(t)?'guard':'strike'};
export const KIND={single:'공격',aoe:'광역',special:'연속 행동',buff:'강화',debuff:'약화',heal:'회복',seal:'봉쇄',counter:'반격',summon:'지원',revive:'되살림'};
const rate=r=>Math.min(70,r*C.T.RATE_MUL+C.T.RATE_ADD);
export function sysOf(b,q={}){const at=s=>cardAt(b,s,q),st=[1,2,3,4,5,6].map(s=>{const x=at(s).stat;return[x.ap,x.dp,x.hp,x.spd,x.cost]});
 return{fac:b.faction,role:b.role,mv:moveOf(b),kind:KIND[b.skill.type],stat:st,sk:{n:b.skill.name,d:b.skill.desc,r:[1,3,6].map(s=>rate(at(s).skill.rate)),a:[1,3,6].map(s=>at(s).skill.actions)},tr:{n:b.trait.name,...at(6).trait},ld:{n:b.leader.name,ops:b.leader.ops},uq:{n:b.uniq.name,d:b.uniq.text,e:[at(5).uniq.effects,at(6).uniq.effects]},flavor:b.flavor,hid:HIDDEN[Number(b.id.slice(1))-1]}}
export const tuned=()=>{try{return JSON.parse(fs.readFileSync(new URL('./tuned.json',import.meta.url)))}catch{return{}}};
export const bonds=BONDS.map(([name,desc,ids,s,v])=>({name,desc,cards:ids.toLowerCase().split(' '),s,stat:SN[s],v}));
export {base};
