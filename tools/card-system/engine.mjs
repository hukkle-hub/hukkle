/* 균형 점검용 전투 계산. api/engine.ts 의 규칙에 고유기·특성 동작을 모두 더했다. 게임 화면에서는 쓰지 않는다. */
export const R={DP_K:320,G:100,MAX:90,BASIC:.4,CRIT:.05,CM:1.6,ADV:1.15,DIS:.9,TAUNT:.72,ROLE:{탱커:{hp:1.25,dp:1.2,ap:1,spd:0},밸런스:{hp:1,dp:1,ap:1,spd:0},암살자:{hp:.9,dp:.85,ap:1.2,spd:8,p:1}}};
const BEATS={당:'저승',저승:'물',물:'당'};
export function rng(s){s>>>=0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function unit(d,side){const s=d.stat;return{d,side,name:d.name,fac:d.faction,role:d.role,ap:s.ap,dp:s.dp,hp:s.hp,max:s.hp,spd:s.spd,g:0,alive:1,b:[],dots:[],cd:0,n:0,shield:0,barrier:0,taunt:0,seal:0,stun:0,ref:0,refT:0,mark:0,markT:0,regen:[],stacks:[],hit:0,rev:0,below:0,token:0}}
function sum(u,k){let p=0;for(const b of u.b)if(b.s===k)p+=b.p;return p}
export function fight(A,B,seed,leader){const r=rng(seed),all=[...A,...B];
 const mates=u=>all.filter(x=>x.side===u.side&&x.alive),foes=u=>all.filter(x=>x.side!==u.side&&x.alive),T=(u,k)=>u.d.trait&&u.d.trait.k===k?u.d.trait.v:0;
 const weak=a=>a.reduce((x,y)=>x.hp/x.max<=y.hp/y.max?x:y),kin=u=>Math.min(4,mates(u).filter(x=>x!==u&&x.fac===u.fac&&!x.token).length);
 const val=(u,k)=>{let p=sum(u,k);for(const s of u.stacks)if(s.s===k)p+=s.p*s.n;if(k==='ap'){p+=T(u,'kin')*kin(u);if(u.hp<u.max*.5)p+=T(u,'lowA');if(u.n>=4)p+=T(u,'late')}if(k==='dp'){p+=T(u,'kinD')*kin(u);if(u.hp<u.max*.5)p+=T(u,'lowD')}if(k==='spd'&&u.n<3)p+=T(u,'early');return Math.max(1,u[k]*(1+p/100))};
 const die=(t,s)=>{if(t.hp>0||!t.alive)return;t.hp=0;const e=t.d.uniq&&t.d.uniq.effects.find(e=>e.trigger==='on_death');if(e&&!t.rev){t.rev=1;const a=e.actions.find(a=>a.op==='revive'&&a.target==='self');if(a){t.hp=t.max*a.hp_pct/100;return}t.alive=0;run(t,e.actions)}t.alive=0;const v=T(t,'downG');if(v)for(const m of mates(t))m.g+=v;for(const m of mates(t)){const x=m.d.uniq&&m.d.uniq.effects.find(e=>e.trigger==='on_ally_death');if(x&&m.rev<2){m.rev++;run(m,x.actions)}}if(s&&s.alive){s.g+=T(s,'killG');const x=s.d.uniq&&s.d.uniq.effects.find(e=>e.trigger==='on_kill');if(x)run(s,x.actions)}};
 const hurt=(s,t,c,quiet,leech)=>{if(!t.alive)return;if(t.barrier){t.barrier--;return}if(r()<sum(t,'eva')/100)return;const pierce=(R.ROLE[s.role].p?.5:1)*(1-sum(s,'pierce')/100),dp=val(t,'dp')*pierce;let f=BEATS[s.fac]===t.fac?R.ADV:BEATS[t.fac]===s.fac?R.DIS+(1-R.DIS)*T(s,'disad')/100:1;const cr=r()<R.CRIT+(sum(s,'crit')+T(s,'crit'))/100;
  let v=val(s,'ap')*c*(1-dp/(dp+R.DP_K))*f*(cr?R.CM:1)*(.95+r()*.1)*(1+t.mark/100);if(!t.hit){v*=1-T(t,'first')/100;t.hit=1}if(t.shield){const a=Math.min(t.shield,v);t.shield-=a;v-=a}t.hp-=v;const l=(leech||0)+sum(s,'leech');if(l)s.hp=Math.min(s.max,s.hp+v*l/100);
  if(!quiet){const th=t.ref+T(t,'thorn');if(th&&t.hp>0){s.hp-=v*th/100;die(s,t)}const x=t.d.uniq&&t.d.uniq.effects.find(e=>e.trigger==='on_hit_taken');if(x&&t.hp>0&&!t.hitUsed){t.hitUsed=1;run(t,x.actions)}if(cr){const x=s.d.uniq&&s.d.uniq.effects.find(e=>e.trigger==='on_crit');if(x&&!s.critUsed){s.critUsed=1;run(s,x.actions)}}}
  die(t,s);if(t.alive&&t.hp<t.max*.5&&!t.below){const x=t.d.uniq&&t.d.uniq.effects.find(e=>e.trigger==='hp_below');if(x){t.below=1;run(t,x.actions)}}};
 const pick=(u,k)=>{const F=foes(u),M=mates(u);switch(k){case'enemy_all':return F;case'party':case'ally_all':return M;case'self':return[u];case'lowest_hp':case'ally_one':return M.length?[weak(M)]:[];default:{if(!F.length)return[];const t=F.filter(x=>x.taunt>0);if(t.length)return[t[r()*t.length|0]];if(R.ROLE[u.role].p)return[weak(F)];const k=F.filter(x=>x.role==='탱커');if(k.length&&r()<R.TAUNT)return[k[r()*k.length|0]];return[F[r()*F.length|0]]}}};
 function run(u,acts){for(const a of acts||[]){const D={dispel:'enemy_one',taunt:'self',reflect:'self',barrier:'self',sacrifice:'self',summon:'self',execute:'enemy_one'};for(const t of a.op==='revive'?[u]:pick(u,a.target||D[a.op]||'enemy_one')){const bad=()=>r()<(T(t,'firm')+sum(t,'resist'))/100;switch(a.op){
  case'dmg':hurt(u,t,a.coef);break;case'drain':hurt(u,t,a.coef,0,a.leech_pct);break;
  case'heal':t.hp=Math.min(t.max,t.hp+val(u,'ap')*a.coef*.9*(1+(sum(u,'heal_up')+T(u,'heal'))/100));break;
  case'stat':if(t.side!==u.side&&bad())break;t.b.push({s:a.stat,p:a.pct,t:a.turns||3});break;
  case'gauge':if(a.pct<0&&bad())break;t.g=Math.max(0,t.g+a.pct);break;
  case'dot':t.dots.push({v:val(u,'ap')*a.coef*.6,t:a.turns});break;
  case'regen':t.regen.push({v:val(u,'ap')*a.coef*(1+T(u,'heal')/100),t:a.turns});break;
  case'cleanse':{let n=a.count;t.b=t.b.filter(b=>!(b.p<0&&n-->0));t.dots.splice(0,a.count);break}
  case'dispel':{let n=a.count;t.b=t.b.filter(b=>!(b.p>0&&b.t<900&&n-->0));break}
  case'shield':t.shield+=val(u,'ap')*a.coef*1.2;break;case'barrier':t.barrier+=a.count;break;case'taunt':t.taunt=a.turns;break;
  case'reflect':t.ref=a.pct;t.refT=a.turns;break;case'counter':t.ref=a.pct;t.refT=a.turns;break;
  case'seal':if(r()<a.chance/100&&!bad())t.seal=Math.max(t.seal,a.turns);break;case'stun':if(r()<a.chance/100&&!bad())t.stun=Math.max(t.stun,a.turns);break;
  case'mark':t.mark=a.amp;t.markT=a.turns;break;case'stack':if(!t.stacks.some(s=>s.src===u))t.stacks.push({src:u,s:a.stat,p:a.pct,m:a.max_stack,n:0});break;
  case'sacrifice':u.hp=Math.max(1,u.hp-u.max*a.hp_pct/100);break;
  case'execute':for(const f of foes(u))if(f.hp<f.max*a.hp_below/100&&r()<a.chance/100){f.hp=0;f.rev=9;die(f,u);break}break;
  case'revive':{const d=all.filter(x=>x.side===u.side&&!x.alive&&!x.token);if(d.length){const x=d[r()*d.length|0];x.alive=1;x.hp=x.max*a.hp_pct/100;x.g=0;x.dots=[];x.b=[]}break}
  case'summon':{const s=unit({name:a.token,faction:u.fac,role:'밸런스',stat:{ap:u.ap*a.ap_pct/100,dp:u.dp*.6,hp:u.max*.22,spd:u.spd}},u.side);s.token=a.turns;all.push(s);break}
 }}}}
 for(const u of all)u.g=(r()*100|0)+T(u,'gauge');
 if(leader)for(const o of leader.ops){if(o.op==='first_strike')for(const u of A)u.g+=o.pct;if(o.op==='reflect')for(const u of A)if(o.filter==='all'||o.filter===u.role)u.ref+=o.pct,u.refT=99;if(o.op==='seal_start'&&B.length)B[0].seal=1;if(o.op!=='stat')continue;const S=o.filter==='enemy'?B:A.filter(u=>!o.filter||o.filter==='all'||o.filter===u.fac||o.filter===u.role);for(const u of S)if(o.stat==='hp'){u.max*=1+o.pct/100;u.hp=u.max}else u.b.push({s:o.stat,p:o.pct,t:999})}
 for(const u of[...all]){const e=u.d.uniq;if(e)for(const x of e.effects)if(x.trigger==='battle_start')run(u,x.actions)}
 let t=0;while(t<R.MAX){t++;for(const u of all)if(u.alive)u.g+=val(u,'spd');const q=all.filter(u=>u.alive&&u.g>=100).sort((a,b)=>b.g-a.g);
  for(const u of q){if(!u.alive)continue;u.g-=100;u.hitUsed=u.critUsed=0;const k=u.d;
   for(const d of u.dots){u.hp-=d.v*(1-T(u,'dot')/100);d.t--}u.dots=u.dots.filter(d=>d.t>0);die(u);if(!u.alive)continue;
   for(const g of u.regen){u.hp=Math.min(u.max,u.hp+g.v);g.t--}u.regen=u.regen.filter(g=>g.t>0);u.hp=Math.min(u.max,u.hp+u.max*T(u,'regen')/100);
   if(u.token&&--u.token<=0){u.alive=0;continue}
   if(u.stun>0)u.stun--;else{const on=k.uniq&&k.uniq.effects.find(e=>e.trigger==='on_cast');
    if(on&&u.cd<=0&&!u.seal){u.cd=on.cd||4;run(u,on.actions)}
    else if(k.skill&&!u.seal&&r()<(k.skill.rate+T(u,'rate')+sum(u,'rate'))/100)run(u,k.skill.actions);
    else hurt(u,pick(u,'enemy_one')[0]||u,R.BASIC*(1+T(u,'basic')/100));
    const at=k.uniq&&k.uniq.effects.find(e=>e.trigger==='on_attack');if(at&&foes(u).length)run(u,at.actions);const te=k.uniq&&k.uniq.effects.find(e=>e.trigger==='turn_end');if(te&&u.n%3===0)run(u,te.actions)}
   u.n++;if(u.cd>0)u.cd--;if(u.seal>0)u.seal--;if(u.taunt>0)u.taunt--;if(u.refT>0&&u.refT<99&&--u.refT===0)u.ref=0;if(u.markT>0&&--u.markT===0)u.mark=0;for(const s of u.stacks)s.n=Math.min(s.m,s.n+1);
   for(const b of u.b)if(b.t<900)b.t--;u.b=u.b.filter(b=>b.t>0);
   if(!foes(u).length||!mates(u).length)break}
  const a=A.some(u=>u.alive),b=B.some(u=>u.alive);if(!a||!b)return{w:a?1:b?0:.5,t}}
 const h=S=>S.reduce((s,u)=>s+(u.alive?u.hp/u.max:0),0);return{w:h(A)>h(B)?1:0,t}}
