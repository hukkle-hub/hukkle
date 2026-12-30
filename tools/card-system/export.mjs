import fs from 'node:fs';import {base,statAt,cardAt,BONDS} from './build.mjs';import {FINAL_NORMAL,FINAL_RARE,HIDDEN_EFFECT,HIDDEN} from './author.mjs';import {skillText,uniqText,leadText,traitText} from './text.mjs';
const T=JSON.parse(fs.readFileSync('tuned.json')),out={},rows=[],B={dp:'방어',ap:'공격',hp:'체력',spd:'속도',crit:'치명',heal_up:'회복량'};
const KIND={single:'공격',aoe:'광역',special:'연속 행동',buff:'강화',debuff:'약화',heal:'회복',seal:'봉쇄',counter:'반격',summon:'지원',revive:'되살림'};
for(const b of base){const q=T[b.id],c=s=>cardAt(b,s,q),st=[1,2,3,4,5,6].map(s=>{const x=c(s).stat;return[x.ap,x.dp,x.hp,x.spd,x.cost,Math.round(x.ap+x.dp*1.6+x.hp*.28)]}),tr=c(6).trait;
 const o={kind:KIND[b.skill.type],stat:st,skill:[b.skill.name,b.skill.desc,skillText(c(1).skill),skillText(c(3).skill),skillText(c(6).skill)],trait:[b.trait.name,traitText(tr.k,tr.v)],leader:[b.leader.name,leadText(b.leader)],uniq:[b.uniq.name,b.uniq.text,uniqText(c(5).uniq.effects),uniqText(c(6).uniq.effects)],flavor:b.flavor,hidden:[HIDDEN[Number(b.id.slice(1))-1],HIDDEN_EFFECT[KIND[b.skill.type]]]};
 out[b.id.toLowerCase()]=o;rows.push({id:b.id,name:b.name,grade:b.grade,faction:b.faction,role:b.role,...o,bonds:BONDS.filter(x=>x[2].split(' ').includes(b.id)).map(x=>x[0]),tune:q})}
const bonds=BONDS.map(([name,desc,ids,s,v])=>({name,desc,cards:ids.toLowerCase().split(' '),stat:B[s],v}));
fs.writeFileSync('../../card-system.js',`/* 자동 생성: tools/card-system/export.mjs — 직접 고치지 말 것 */\nwindow.HY_CARD_SYSTEM=${JSON.stringify(out)};\nwindow.HY_CARD_BONDS=${JSON.stringify(bonds)};\nwindow.HY_FINAL_TRAITS=${JSON.stringify({normal:FINAL_NORMAL,rare:FINAL_RARE})};\n`);
fs.writeFileSync('/home/claude/hy/card_rows.json',JSON.stringify({rows,bonds}));
if(HIDDEN.length!==125||new Set(HIDDEN).size!==125)throw Error('히든 이름 '+HIDDEN.length);
const all=JSON.stringify(out);console.log(rows.length,Buffer.byteLength(all),/undefined|NaN|null/.test(all));
for(const k of['skill','trait','leader','uniq']){const n=rows.map(r=>r[k][0]);console.log(k,'같은 이름',[...new Set(n.filter((x,i)=>n.indexOf(x)!==i))].join(','))}
for(const i of['C075','C086','C044','C053','C117','C002'])console.log(JSON.stringify(rows.find(r=>r.id===i),null,0));
console.log('6성 공격 범위',Math.min(...rows.map(r=>r.stat[5][0])),Math.max(...rows.map(r=>r.stat[5][0])),new Set(rows.map(r=>r.stat[5].slice(0,4).join())).size);
