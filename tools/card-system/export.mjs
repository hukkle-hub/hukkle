/* node export.mjs → ../../card-system.js (게임이 읽는 카드 자료) */
import fs from 'node:fs';import {base,sysOf,tuned,bonds,C} from './sys.mjs';import {FINAL_NORMAL,FINAL_RARE,HIDDEN} from './author.mjs';
if(HIDDEN.length!==125||new Set(HIDDEN).size!==125)throw Error('히든 이름');
const t=tuned(),out={},rows=[];for(const b of base){const x=sysOf(b,t[b.id]);x.stat=x.stat.map(s=>[...s,Math.round(C.powerOf(s))]);out[b.id.toLowerCase()]=x;rows.push({id:b.id,name:b.name,grade:b.grade,faction:b.faction,role:b.role,kind:x.kind,stat:x.stat,flavor:x.flavor,...C.describe(x),bonds:bonds.filter(z=>z.cards.includes(b.id.toLowerCase())).map(z=>z.name)})}
const js=`/* 자동 생성: tools/card-system/export.mjs — 직접 고치지 말 것 */\nwindow.HY_CARD_SYSTEM=${JSON.stringify(out)};\nwindow.HY_CARD_BONDS=${JSON.stringify(bonds)};\nwindow.HY_FINAL_TRAITS=${JSON.stringify({normal:FINAL_NORMAL,rare:FINAL_RARE})};\n`;
fs.writeFileSync('../../card-system.js',js);const all=JSON.stringify(rows);console.log(rows.length,Buffer.byteLength(js),/undefined|NaN|null/.test(all));
if(process.env.ROWS)fs.writeFileSync(process.env.ROWS,JSON.stringify({rows,bonds}));
