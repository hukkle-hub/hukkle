/* 카드 체계 만들기: node build.mjs [--tune]  → ../../card-system.js, sheet.json */
import fs from 'node:fs';import {TRAITS,KITS,BONDS,RENAME} from './author.mjs';import {unit,fight,R} from './engine.mjs';
const html=fs.readFileSync('../../index.html','utf8').split('\n'),ln=html.find(l=>l.startsWith('const cards=['));
const live=(new Function(ln+';return cards'))(),grades=(new Function(html.find(l=>l.startsWith('const CARD_GRADE_IDS='))+';return CARD_GRADE_IDS'))();
const db=Object.fromEntries(JSON.parse(fs.readFileSync('master-db.json')).map(r=>[r.id,r]));
const gradeOf=id=>Object.keys(grades).find(g=>grades[g].includes(id.toLowerCase()));
/* 별 단계별 바탕: 서버 master_tier 1~5성 + 새로 이은 6성 */
export const TIER=[[140,55,700,12,80],[238,94,1190,19,90],[405,159,2023,30,100],[688,270,3439,46,110],[1403,551,7016,82,120],[2105,826,10524,118,128]];
/* 역할 능력치: 서버 원안은 막이가 모든 면에서 두루보다 셌다. 합계가 비슷하도록 맞췄다. */
const RS={탱커:{ap:.88,dp:1.16,hp:1.17,spd:-2},밸런스:{ap:1.03,dp:1.04,hp:1.06,spd:0},암살자:{ap:1.17,dp:.85,hp:.88,spd:6}};
const PERSONA={잡귀:.94,하위신:.97,신령:1,상위신:1.04,대신:1.08};
const mean=(role,k)=>{const a=live.filter(c=>c.role===role);return a.reduce((s,c)=>s+c[k],0)/a.length},cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const TEXT={C086:'허수아비가 대신 맞고 부러진다.'};
const HAND=['C018','C038','C045','C060','C071','C072','C075','C101','C121','C124'];
const traits=Object.fromEntries(TRAITS.trim().split('\n').map(l=>{const m=l.match(/^(C\d+) (.+?)\|(\w+)\|(\d+)$/);return[m[1],{name:m[2],k:m[3],v:+m[4]}]}));
const clean=n=>n.replace(/\([^)]*\)/g,'').trim();
/* 고유기 다듬기: 때리거나 채우지 않는 고유기는 한 대를 곁들이고, 시작할 때만 켜지던 것은 네 차례마다 다시 켜진다. */
function tidy(effects){const E=effects.map(e=>({...e,actions:[...e.actions]})),hit=a=>['dmg','drain','heal','revive','summon'].includes(a.op);let c=E.find(e=>e.trigger==='on_cast');
 if(!c){const st=E.find(e=>e.trigger==='battle_start'),A=(st?st.actions:[]).filter(a=>!['explore','stack','convert','regen'].includes(a.op));c={trigger:'on_cast',actions:[...A]};E.push(c)}
 if(!c.actions.some(hit))c.actions.unshift({op:'dmg',coef:1.35,target:'enemy_one'});return E}
const base=live.map(c=>{const id=c.sourceId,r=db[id],kit=KITS[id],h=HAND.includes(id)?c.skills.map(s=>s.name):null,g=gradeOf(id),ro=RS[c.role];
 const a=cl(1+(c.basePower/mean(c.role,'basePower')-1)*.35,.92,1.08),hp=cl(1+(c.baseHp/mean(c.role,'baseHp')-1)*.35,.92,1.08),d=cl((1-a*.33-hp*.462)/.208,.88,1.12);
 const lean={ap:a,dp:d,hp},spd=kit?kit.spd:r.spd_mod;
 const u=kit?{name:kit.unique,text:kit.text,effects:kit.effects}:r.unique_effect,L=kit?kit.leader:r.leader_effect;
 return{id,name:c.name,faction:c.faction,role:c.role,grade:g,lean,spd,per:PERSONA[g],ro,
  skill:{name:h?h[0]:clean(kit?kit.skill:r.skill),type:kit?kit.type:r.skill_type,rate:kit?kit.rate:r.skill_rate,coef:Number(kit?kit.coef:r.skill_coef),desc:kit?kit.desc:r.skill_desc},
  trait:{...traits[id],name:h?h[2]:traits[id].name},leader:{name:h?h[3]:RENAME[id]?.[0]||clean(L.text||r.leader_bonus),ops:L.ops},uniq:{name:h?h[5]:RENAME[id]?.[1]||clean(u.name),text:TEXT[id]||u.text,effects:tidy(u.effects)},flavor:kit?kit.flavor:r.flavor}});
const S={AOE:.28,BDP:26,BAP:16,DEB:22,SG:30,SP:34,SUM:30,SUA:12,CDP:18,SPG:26,REV:35};
const SUP={buff:4,debuff:4,heal:4,summon:4,revive:3};
const STEP=[1,1,1.15,1.15,1.15,1.3],RATE=[0,0,2,2,2,4];
export function skillAt(k,star,q=1){const m=STEP[star-1]*q,c=(k.coef||1.2)*m,p=v=>Math.round(v*m),t=k.type,o=(...a)=>a;
 const actions={single:o({op:'dmg',coef:c,target:'enemy_one'}),aoe:o({op:'dmg',coef:c*S.AOE,target:'enemy_all'}),heal:o({op:'heal',coef:c,target:'lowest_hp'}),
 buff:o({op:'stat',stat:'dp',pct:p(S.BDP),turns:3,target:'party'},{op:'stat',stat:'ap',pct:p(S.BAP),turns:3,target:'party'}),debuff:o({op:'stat',stat:'ap',pct:-p(S.DEB),turns:3,target:'enemy_all'}),
 seal:o({op:'gauge',pct:-p(S.SG),target:'enemy_all'},{op:'stat',stat:'ap',pct:-p(S.SP),turns:2,target:'enemy_one'}),counter:o({op:'stat',stat:'dp',pct:p(S.CDP),turns:2,target:'self'},{op:'dmg',coef:c,target:'enemy_one'}),
 summon:o({op:'gauge',pct:p(S.SUM),target:'party'},{op:'stat',stat:'ap',pct:p(S.SUA),turns:2,target:'party'}),special:o({op:'dmg',coef:c,target:'enemy_one'},{op:'gauge',pct:p(S.SPG),target:'self'}),
 revive:o({op:'revive',hp_pct:p(S.REV),target:'ally_one'},{op:'heal',coef:c*.6,target:'lowest_hp'})}[t];
 return{actions:actions.map(a=>a.coef?{...a,coef:Math.round(a.coef*100)/100}:a),rate:k.rate+RATE[star-1]+(SUP[t]||0)}}
const NOSCALE=new Set(['explore','cleanse','dispel','taunt','barrier','sacrifice']);
export function scaleActs(acts,s){return acts.map(a=>{if(NOSCALE.has(a.op))return a;const b={...a};if(b.coef!=null){const wide=b.target==='party'||b.target==='ally_all';b.coef=Math.round(b.coef*s*(b.op==='heal'&&wide?.26:b.op==='regen'&&wide?.6:b.op==='dmg'&&b.target==='enemy_all'?.75:1)*100)/100}for(const k of['pct','chance','amp','ap_pct','hp_pct'])if(b[k]!=null){const v=Math.round(b[k]*s);b[k]=(k==='pct'&&!v)?Math.sign(b[k]):k==='chance'?Math.min(90,v):k==='hp_pct'?Math.min(90,v):v}if(b.op==='revive')b.hp_pct=Math.max(12,Math.round(a.hp_pct*.4));return b})}
export function statAt(b,star,n=1){const t=TIER[star-1],p=b.per*n;return{ap:Math.round(t[0]*b.ro.ap*b.lean.ap*p),dp:Math.round(t[1]*b.ro.dp*b.lean.dp*p),hp:Math.round(t[2]*b.ro.hp*b.lean.hp*p),spd:t[4]+b.spd+b.ro.spd,cost:Math.round(t[3]*b.per)}}
export function cardAt(b,star,q={}){const s=q.s||1;return{name:b.name,faction:b.faction,role:b.role,stat:statAt(b,star,(q.n||1)*(1+((q.g||1)-1)*(star-1)/5)),skill:skillAt(b.skill,star,q.k||1),trait:star>=2?{k:b.trait.k,v:Math.max(1,Math.round(b.trait.v*(q.t||1)))}:null,uniq:star>=5?{effects:b.uniq.effects.map(e=>({...e,actions:scaleActs(e.actions,s*(star===6?1.2:1))}))}:null}}
const F=['당','물','저승'];
function neutral(f,star,role='밸런스',m=1){const t=TIER[star-1],r=RS[role];return{name:'n',faction:f,role,stat:{ap:t[0]*r.ap*m,dp:t[1]*r.dp*m,hp:t[2]*r.hp*m,spd:t[4]+r.spd},skill:{actions:[{op:'dmg',coef:1.4,target:'enemy_one'}],rate:12},uniq:star>=5?{effects:[{trigger:'on_cast',actions:[{op:'dmg',coef:1.7,target:'enemy_one'}]}]}:null}}
export function rate(b,star,q,n,m=1,seed=1){const c=cardAt(b,star,q),o=F.filter(f=>f!==b.faction),N=neutral;let w=0,t=0;
 for(let i=0;i<n;i++){const A=[c,N(b.faction,star,b.role==='탱커'?'암살자':'탱커'),N(b.faction,star),N(o[0],star),N(o[1],star)].map(d=>unit(d,0)),B=[N(F[i%3],star,'밸런스',m),N('당',star,'탱커',m),N('물',star,'밸런스',m),N('저승',star,'밸런스',m),N(F[(i+1)%3],star,'암살자',m)].map(d=>unit(d,1));const r=fight(A,B,seed*7919+i*104729);w+=r.w;t+=r.t}return{w:w/n,t:t/n}}
export {base,BONDS,live};
