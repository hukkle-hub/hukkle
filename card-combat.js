/* 흥양기 전투 규칙 — 화면이 없는 순수 계산. 게임(admin/dungeon-flow.html)·카드 설명(index.html)·균형 점검(tools/card-system)이 모두 이 파일 하나를 쓴다.
 * 설명에 적힌 수치와 실제 전투가 어긋나지 않게, 문장도 여기서 만든다. */
(function(root){
'use strict';
const T={ /* 전투 전체를 움직이는 값 */
  KNOT:1.56, HIT:.5, SPLASH:.145, BLOCK:.06, STRONG:1.6, CALL_AP:20, FORCE:1.2, CRIT:5, CRIT_MULT:1.6, ADV:1.12, DIS:.9,
  RAGE_FROM:6, RAGE:4, SEAL:30, RATE_MUL:2, RATE_ADD:14, WAKE:1.5, SLOW:1.5, UNIQ_CD:4, MAN:1.1, FOLLOW:.5, TOKEN:.45, TANK:.4, LEAD_HIT:1.15, CARRY:1 };
const THICK=[1,1,1,2,2,3,3],HEAT_CAP=[0,2,3,4];
const BEATS={당:'저승',저승:'물',물:'당'};
const BOSS={yeoja:{fav:'break',heat:0,dmg:[18,26,21,29,32,30],fac:'물',power:6000},nokdong:{fav:'guard',heat:1,dmg:[21,29,24,31,33,36],fac:'저승',power:11000},palyoung:{fav:'break',heat:1,dmg:[24,32,27,34,37,39],fac:'당',power:20000},geogeum:{fav:'strike',heat:0,dmg:[27,35,30,38,40,42],fac:'당',power:36000},naro:{fav:'break',heat:3,dmg:[30,38,33,41,43,46],fac:'물',power:62000}};
const REGION={yeoja:{heavy:2},nokdong:{tide:4},palyoung:{peakReset:1},geogeum:{coldLoss:2},naro:{fastStart:true}};
/* 같은 속성을 모았을 때: 그 카드들의 공격·체력이 오른다 */
const FACSET={3:[6,6],4:[8,8],5:[11,11]};
/* 진(陣): 스킬 갈래가 비슷한 카드를 3장 이상 모으면 싸우는 방식이 바뀐다. v=[3장, 4장 이상] */
const FORM={rush:{name:'몰아치는 진',kinds:['공격','광역'],v:[6,9],text:v=>`합을 잇달아 이길 때마다 피해 +${v}% (최대 네 번)`},
  hold:{name:'버티는 진',kinds:['반격','회복','되살림'],v:[9,11],text:v=>`받는 피해 −${v}%, 밀린 다음 합을 이기면 피해 +${v*3}%`},
  bind:{name:'묶는 진',kinds:['봉쇄','약화','지원'],v:[12,15],text:v=>`수마다 보스의 수를 ${v}% 늦춤 (쌓여서 100%가 되면 보스가 수를 놓침)`},
  flow:{name:'흐르는 진',kinds:['강화','연속 행동'],v:[14,18],text:v=>`스킬 확률 +${v}%, 스킬이 나간 카드는 쉬지 않음`}};
const formOf=kinds=>{for(const k in FORM){const n=kinds.filter(x=>FORM[k].kinds.includes(x)).length;if(n>2){const v=FORM[k].v[n>3?1:0];return{id:k,n,v,name:FORM[k].name,text:FORM[k].text(v)}}}return null};
const REF_SPD=[80,90,100,110,120,128];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const powerOf=s=>s[0]+s[1]*1.6+s[2]*.28;
/* 강화: up=[공격,방어,체력]에 올린 정성. 하나마다 GROW% 오른다 */
const GROW=2,grow=(st,up)=>{if(!up||!up.some(n=>n>0))return st;const r=[0,1,2].map(i=>Math.round(st[i]*(1+(up[i]||0)*GROW/100))).concat(st[3],st[4]);return[...r,Math.round(st[5]*powerOf(r)/powerOf(st))]};
function variant(star){return star<3?0:star<6?1:2}
function unit(p,i,sys){const x=sys[p.id],star=clamp(p.star||1,1,6),st=grow(x.stat[star-1],p.up),m=p.manifested?T.MAN:1,F=new Set(p.manifested?p.final||[]:[]);
  return{id:p.id,i,name:p.name,fac:p.faction||x.fac,role:p.role||x.role,star,kind:x.mv,ap:st[0]*m*(F.has('N01')?1.08:1),dp:st[1]*m*(F.has('N02')?1.1:1),max:st[2]*m*(F.has('N03')?1.1:1),hp:0,spd:st[3]*(F.has('N04')?1.06:1),
    sk:{a:x.sk.a[variant(star)],r:x.sk.r[variant(star)]},tr:star>1?x.tr:null,uq:star>4?x.uq.e[star-5]:null,ld:x.ld,skind:x.kind,hid:p.manifested&&p.hidden?(HIDDEN[p.hidKind]?p.hidKind:x.kind):null,F,man:!!p.manifested,
    rest:0,up:true,b:[],shield:0,barrier:0,taunt:0,ref:0,refT:0,regen:[],stacks:[],cd:0,plays:0,hits:0,below:false,risen:0,strikes:0}}
const tv=(u,k)=>u.tr&&u.tr.k===k?u.tr.v:0;
const sum=(u,k)=>{let n=0;for(const b of u.b)if(b.s===k)n+=b.p;return n};
function kin(S,u){return Math.min(4,S.A.filter(x=>x!==u&&x.up&&x.fac===u.fac).length)}
function val(S,u,k){let p=sum(u,k);for(const s of u.stacks)if(s.s===k)p+=s.p*s.n;const low=u.hp<u.max*.5;
  if(k==='ap'){p+=tv(u,'kin')*kin(S,u)+(low?tv(u,'lowA'):0)+(S.turn>=5?tv(u,'late'):0)+(S.turn<=3?tv(u,'early'):0)+(low&&u.F.has('R08')?20:0)}
  if(k==='dp'){p+=tv(u,'kinD')*kin(S,u)+(low?tv(u,'lowD'):0)+(low&&u.F.has('R08')?40:0)}
  return Math.max(1,u[k]*(1+p/100))}
const alive=S=>S.A.filter(u=>u.up);
const fac=(a,b)=>BEATS[a]===b?1:BEATS[b]===a?-1:0;
const strong=S=>S.strong&&!S.B.seal;
function rnd(S){return S.rng()}
function say(S,t){S.ev.push(t)}
/* 매듭에 피해를 준다. wide 면 다음 매듭에도 같이 들어간다. */
function strike(S,u,coef,o={}){const B=S.B,f=fac(u.fac,B.fac);
  let fm=f>0?T.ADV:f<0?T.DIS+(1-T.DIS)*tv(u,'disad')/100:1;if(u.F.has('R04'))fm=f>0?T.ADV*1.1:Math.max(1,fm);
  const dp=Math.max(0,B.dp*(1+sumB(B,'dp')/100))*(1-Math.min(80,sum(u,'pierce')+(u.role==='암살자'?35:0))/100);
  const cp=T.CRIT+sum(u,'crit')+tv(u,'crit')+(u.F.has('N05')?8:0),crit=!o.quiet&&rnd(S)*100<cp;
  let v=val(S,u,'ap')*coef*fm*2/(1+dp/S.ref.dp)*(crit?T.CRIT_MULT:1)*(.95+rnd(S)*.1)*(1+(B.markT?B.mark:0)/100);
  if(B.seal&&u.hid==='봉쇄')v*=1.35;if(S.leadOn&&u===S.leader)v*=T.LEAD_HIT;const fm2=S.form;if(fm2){if(fm2.id==='rush')v*=1+fm2.v*Math.min(4,S.streak)/100;if(fm2.id==='hold'&&S.grit)v*=1+fm2.v*3/100}
  if(S.k>S.last-3){v*=1+tv(u,'boss')/100;if(u.F.has('R07'))v*=1.3}
  if(!o.quiet){if(!u.strikes&&u.F.has('R03'))v*=1.8;u.strikes++}
  if(o.wide&&u.hid==='광역')v*=1+S.k*.1;
  if(S.beat)v*=S.beat[0];
  const k=S.knots[S.k];k.left-=v;let t=v;if(o.wide&&S.knots[S.k+1]&&S.k<S.last-1){S.knots[S.k+1].left=Math.max(S.knots[S.k+1].max*.15,S.knots[S.k+1].left-v);t+=v}
  S.dealt+=t;if(crit)S.crit=true;
  const l=sum(u,'leech')+(o.leech||0);if(l)heal(S,u,u,v*l/100*1.6);
  return v}
const sumB=(B,k)=>{let n=0;for(const b of B.b)if(b.s===k)n+=b.p;return n};
function heal(S,src,t,n){if(!t.up)return;n*=1+(sum(src,'heal_up')+tv(src,'heal')+(src.F.has('N07')?12:0))/100;const g=Math.min(n,t.max-t.hp);t.hp+=g;S.healed+=g;if(n>g&&src.hid==='회복')t.shield=Math.min(t.max*.3,t.shield+(n-g))}
function fall(S,u){if(u.hp>0||!u.up)return;u.hp=0;
  const self=u.uq&&u.uq.find(e=>e.trigger==='on_death');
  if(u.F.has('R02')&&!u.risen2){u.risen2=1;u.hp=u.max*.3;say(S,`${u.name} 되살아남`);return}
  if(self&&!u.risen){u.risen=1;const r=self.actions.find(a=>a.op==='revive'&&a.target==='self');if(r){u.hp=u.max*r.hp_pct/100;say(S,`${u.name} 되살아남`);return}run(S,u,self.actions)}
  if(S.reviveOnce&&S.reviveOnce===u.fac){S.reviveOnce=null;u.hp=u.max*.3;say(S,`${u.name} 되살아남`);return}
  u.up=false;u.b=u.b.filter(b=>b.t>900);u.regen=[];u.shield=0;S.fell.push(u);say(S,`${u.name} 쓰러짐`);if(u===S.leader&&S.leadOn&&S.leadBuffs.length){leadSet(S,false);say(S,'리더 효과가 꺼짐')}
  const g=tv(u,'downG');for(const m of alive(S)){if(g)m.b.push({s:'ap',p:g,t:3});if(S.deathAp)m.b.push({s:'ap',p:S.deathAp,t:999});const e=m.uq&&m.uq.find(e=>e.trigger==='on_ally_death');if(e&&(m.mourn||0)<2){m.mourn=(m.mourn||0)+1;run(S,m,e.actions)}}}
function hurt(S,u,n,main){if(!u.up)return 0;
  if(main&&u.barrier){u.barrier--;say(S,`${u.name} 공격을 막아냄`);return 0}
  if(main&&rnd(S)*100<sum(u,'eva')+(u.F.has('N06')?6:0)){say(S,`${u.name} 피함`);return 0}
  let v=n*2/(1+val(S,u,'dp')/S.ref.dp);const f=fac(S.B.fac,u.fac);v*=f>0?T.ADV:f<0?T.DIS:1;
  if(S.form?.id==='hold')v*=1-S.form.v/100;
  if(S.beat)v*=S.beat[1];
  if(main&&!u.hits){v*=1-tv(u,'first')/100;u.hits=1}
  if(main&&S.move[2]==='break')v*=1-tv(u,'dot')/100;
  if(u.shield){const a=Math.min(u.shield,v);u.shield-=a;v-=a}
  u.hp-=v;S.taken+=v;
  if(main){const r=(u.refT?u.ref:0)+sum(u,'reflect')+tv(u,'thorn')+(u.F.has('N11')?8:0);if(r&&S.k<=S.last){const back=v*r/100*T.FOLLOW;S.knots[S.k].left-=back;S.dealt+=back;S.reflected+=back;if(u.hid==='반격')heal(S,u,u,back)}
    const e=u.uq&&u.uq.find(e=>e.trigger==='on_hit_taken');if(e&&u.hp>0)run(S,u,e.actions)}
  if(u.hp>0&&u.hp<u.max*.5&&!u.below){u.below=true;const e=u.uq&&u.uq.find(e=>e.trigger==='hp_below');if(e)run(S,u,e.actions)}
  fall(S,u);return v}
function wake(S,u,pct){if(u.up&&u.rest>0&&rnd(S)*100<pct){u.rest=0;S.woke.push(u.name)}}
function slow(S,pct){S.B.debt+=pct*T.SLOW}
function run(S,u,acts){const B=S.B;for(const a of acts||[]){const wide=a.target==='enemy_all',M=a.target==='party'||a.target==='ally_all'?alive(S):a.target==='lowest_hp'||a.target==='ally_one'?(m=>m.length?[m.reduce((x,y)=>x.hp/x.max<=y.hp/y.max?x:y)]:[])(alive(S)):[u],keep=u.hid==='강화'?999:0;
  switch(a.op){
  case'dmg':strike(S,u,a.coef,{wide});break;
  case'drain':strike(S,u,a.coef,{leech:a.leech_pct});break;
  case'heal':for(const m of M)heal(S,u,m,val(S,u,'ap')*a.coef);break;
  case'stat':if(/^enemy/.test(a.target)){const t=(a.turns||3)*(u.hid==='약화'?2:1);B.b.push({s:a.stat,p:a.pct,t})}else for(const m of M)m.b.push({s:a.stat,p:a.pct,t:keep||a.turns||3});break;
  case'gauge':if(/^enemy/.test(a.target||''))slow(S,Math.abs(a.pct));else for(const m of M){if(m===u)S.skip+=a.pct*T.WAKE;else wake(S,m,a.pct*T.WAKE)}break;
  case'dot':B.dots.push({v:val(S,u,'ap')*a.coef*T.FOLLOW,t:a.turns*(u.hid==='약화'?2:1),wide});break;
  case'regen':for(const m of M)m.regen.push({v:val(S,u,'ap')*a.coef,t:a.turns,src:u});break;
  case'cleanse':for(const m of M){let n=a.count;m.b=m.b.filter(b=>!(b.p<0&&n-->0))}break;
  case'dispel':B.rage=Math.max(0,B.rage-a.count*8);if(S.strong&&a.count>1)S.strong=false;break;
  case'shield':for(const m of M)m.shield=Math.max(m.shield,val(S,u,'ap')*a.coef*2);break;
  case'barrier':u.barrier=Math.max(u.barrier,a.count);break;
  case'taunt':u.taunt=Math.max(u.taunt,a.turns);break;
  case'reflect':case'counter':u.ref=Math.max(u.ref,a.pct);u.refT=Math.max(u.refT,a.turns);break;
  case'seal':if(rnd(S)*100<a.chance){B.seal=Math.max(B.seal,a.turns*(u.hid==='약화'?2:1));say(S,'보스 봉인')}break;
  case'stun':if(!B.guard&&rnd(S)*100<a.chance){B.miss=true}break;
  case'mark':B.mark=a.amp;B.markT=a.turns*(u.hid==='약화'?2:1);break;
  case'stack':for(const m of M)if(!m.stacks.some(s=>s.src===u.id&&s.s===a.stat))m.stacks.push({src:u.id,s:a.stat,p:a.pct,m:a.max_stack,n:0});break;
  case'sacrifice':u.hp=Math.max(1,u.hp-u.max*a.hp_pct/100);break;
  case'execute':{const k=S.knots[S.k];if(S.k<S.last&&k.left>0&&k.left<k.max*a.hp_below*2/100&&rnd(S)*100<a.chance+sum(u,'exec_rate')){k.left=0;say(S,'매듭을 단번에 끊음')}break}
  case'revive':{const d=S.A.filter(x=>!x.up);if(d.length&&(S.revives=(S.revives||0)+1)<=4){const x=d[Math.floor(rnd(S)*d.length)];x.up=true;x.hp=x.max*clamp(a.hp_pct+S.reviveHp,5,90)/100;x.rest=u.hid==='되살림'?0:1;x.b=x.b.filter(b=>b.t>900);if(u.hid==='되살림')x.b.push({s:'ap',p:30,t:4});say(S,`${x.name} 다시 일어섬`);if(x===S.leader&&S.leadOn&&S.leadBuffs.length){leadSet(S,true);say(S,'리더 효과가 다시 켜짐')}}break}
  case'summon':S.tokens.push({u,p:a.ap_pct/100*T.TOKEN,t:a.turns,name:a.token});break;
  case'explore':case'convert':S.bonus[a.op==='convert'?'드롭':a.field]=(S.bonus[a.op==='convert'?'드롭':a.field]||0)+Math.abs(a.pct||a.chance);break;
  }}}
function setHeat(S,n){S.heat=clamp(n,0,HEAT_CAP[S.phase])}
/* 귀신마다 정해진 버릇. 알아내면 다음 수를 미리 읽고 카드를 남겨 둘 수 있다. order 는 세 수의 차례 */
const KO={strike:'힘',guard:'부름',break:'환영'},NEXT={strike:'guard',guard:'break',break:'strike'};
const HABIT={
  cycle:{name:'장단',text:o=>`${o.map(k=>KO[k]).join(' → ')} 차례를 되풀이한다`,next:(S,o)=>o[(S.turn-1)%3]},
  twice:{name:'되짚기',text:o=>`${o.map(k=>KO[k]).join(' → ')} 차례인데, 같은 수를 꼭 두 번씩 낸다`,next:(S,o)=>o[((S.turn-1)>>1)%3]},
  shy:{name:'눈치',text:()=>'꺾이면 다른 수로 바꾸고, 통하면 같은 수를 한 번 더 낸다',next:(S,o)=>{if(!S.move)return o[0];const again=!S.lastWon&&!S.held;S.held=again;return again?S.move[2]:NEXT[S.move[2]]}},
  mirror:{name:'흉내',text:()=>'내가 낸 카드를 따라 하고, 버티면 제 차례대로 움직인다. 맞서기에는 힘, 지키기에는 부름, 끊기에는 환영으로 되받는다',next:(S,o)=>S.lastMine||o[(S.turn-1)%3]},
  heavy:{name:'세 번째 걸음',text:o=>`${o.map(k=>KO[k]).join(' → ')} 차례이고, 세 번째 수는 언제나 강수다`,next:(S,o)=>{if(S.turn%3===0)S.strong=true;return o[(S.turn-1)%3]}},
  feint:{name:'눈속임',text:()=>'보이는 기척이 거짓이다. 힘처럼 보이면 부름, 부름처럼 보이면 환영, 환영처럼 보이면 힘이 온다',next:(S,o)=>o[Math.floor(rnd(S)*3)],lie:true}};
const ORDERS=[['strike','guard','break'],['strike','break','guard'],['guard','strike','break'],['guard','break','strike'],['break','strike','guard'],['break','guard','strike']];
const HABIT_BY={잡귀:['cycle','twice'],하위신:['cycle','shy','twice'],신령:['shy','mirror','heavy'],상위신:['mirror','heavy','feint'],대신:['heavy','feint','mirror']};
function habitOf(id,grade){const n=Number(String(id).replace(/\D/g,''))||1,L=HABIT_BY[grade]||HABIT_BY.잡귀,key=L[n%L.length],order=ORDERS[(n*5+1)%6],h=HABIT[key];return{key,order,name:h.name,text:h.text(order)}}
function nextMove(S){if(S.opt.habit){const h=S.opt.habit,k=HABIT[h.key].next(S,h.order);S.shown=HABIT[h.key].lie?Object.keys(NEXT).find(x=>NEXT[x]===k):k;return S.opt.moves.find(m=>m[2]===k)}const o=S.opt,fav=o.favored;let pool=S.phase>=2?o.moves.concat(o.moves2||[]):o.moves,m=pool[0];const w=pool.flatMap(p=>p[2]===fav?[p,p,p,p]:[p,p,p]),l=S.trail;
  for(let k=0;k<24;k++){m=w[Math.floor(rnd(S)*w.length)];if(!(l.length>1&&l.at(-1)===m[2]&&l.at(-2)===m[2])&&m[0]!==S.move?.[0])break}l.push(m[2]);return m}
/* 전투를 연다. party: [{id,name,faction,role,star,manifested,final,hidden}], 첫 장이 리더 */
function leadSet(S,on){for(const[w,b]of S.leadBuffs){const i=w.b.indexOf(b);if(on&&i<0)w.b.push(b);if(!on&&i>=0)w.b.splice(i,1)}}
function create(o){const sys=o.sys||root.HY_CARD_SYSTEM,bonds=o.bonds||root.HY_CARD_BONDS||[],A=o.party.map((p,i)=>unit(p,i,sys)),reg=o.regionRule||REGION[o.region]||{},boss=BOSS[o.region]||BOSS.yeoja;
  const pp=A.reduce((n,u)=>n+powerOf([u.ap,u.dp,u.max]),0)*5/Math.max(1,A.length),E=(o.power||Math.sqrt(boss.power*pp))/5*(o.hard||1),ref={ap:.33*E,dp:.13*E,hp:1.65*E};
  const S={opt:o,sys,A,ref,rng:o.rng||Math.random,reg,turn:1,phase:1,k:0,short:!!o.thick,last:(o.thick||THICK).length-1,lastMine:null,lastWon:null,shown:null,knots:(o.thick||THICK).map(t=>({max:t*T.KNOT*ref.ap,left:t*T.KNOT*ref.ap})),heat:0,strong:false,pushOpen:false,trail:[],streak:0,companion:null,B:{fac:o.fac||boss.fac,dp:ref.dp,b:[],dots:[],mark:0,markT:0,seal:0,debt:0,rage:0,miss:false,guard:0},tokens:[],bonus:{},reviveHp:0,ev:[],fell:[],woke:[],over:null,dealt:0,healed:0,taken:0,reflected:0,skip:0,bondsOn:[]};
  S.avg=o.moves.concat(o.moves2||[]).reduce((n,m)=>n+m[1],0)/(o.moves.length+(o.moves2||[]).length);
  const perm=(L,s,p)=>{for(const u of L)if(s==='hp')u.max*=1+p/100;else if(s==='spd')u.spd*=1+p/100;else u.b.push({s,p,t:999})};
  for(const b of bonds){const L=A.filter(u=>b.cards.includes(u.id));if(L.length>1){const i=Math.min(L.length,4,b.cards.length)-2;for(const[s,v]of b.fx)perm(L,s,v[i]);S.bondsOn.push({name:b.name,n:L.length,text:bondText(b,L.length)})}}
  for(const f of ['당','물','저승']){const L=A.filter(u=>u.fac===f),e=FACSET[L.length];if(e){perm(L,'ap',e[0]);perm(L,'hp',e[1]);S.bondsOn.push({name:`${f} 속성`,n:L.length,text:facText(L.length)})}}
  for(const u of A)if(u.F.has('R06')){perm(A,'ap',6);perm(A,'dp',6)}
  S.form=formOf(A.map(u=>u.skind));S.grit=false;
  S.leader=A[0]||null;S.leadOn=!!A[0]&&A[0].star>3;S.leadBuffs=[];const L=A[0];if(S.leadOn)for(const x of L.ld.ops){const G=x.filter==='enemy'?null:A.filter(u=>!x.filter||x.filter==='all'||x.filter===u.fac||x.filter===u.role);
    if(x.op==='stat'){if(!G)S.leadBuffs.push([S.B,{s:x.stat==='rate'||x.stat==='eva'?'ap':x.stat,p:x.stat==='rate'||x.stat==='eva'?x.pct*.7:x.pct,t:999}]);else if(x.stat==='hp'||x.stat==='spd')perm(G,x.stat,x.pct);else for(const u of x.stat==='heal_up'?A:G)S.leadBuffs.push([u,{s:x.stat,p:x.pct,t:999}])}
    if(x.op==='reflect')for(const u of G)S.leadBuffs.push([u,{s:'reflect',p:x.pct,t:999}]);if(x.op==='first_strike'&&rnd(S)*100<x.pct*3)S.B.miss=true;if(x.op==='seal_start')S.B.seal=2;if(x.op==='revive_hp')S.reviveHp+=x.pct;if(x.op==='on_ally_death_ap')S.deathAp=x.pct;if(x.op==='revive_once')S.reviveOnce=x.filter;if(x.op==='explore'||x.op==='convert')S.bonus[x.field||'드롭']=(S.bonus[x.field||'드롭']||0)+Math.abs(x.pct||x.chance)}
  leadSet(S,true);
  for(const u of A)u.hp=u.max;
  for(const u of A){const e=u.uq&&u.uq.find(e=>e.trigger==='battle_start');if(e)run(S,u,e.actions)}
  if(A.some(u=>u.hid==='지원'))S.B.miss=true;
  S.heat=reg.fastStart?HEAT_CAP[1]:clamp(o.heat||0,0,HEAT_CAP[1]);S.move=nextMove(S);S.dealt=0;S.ev=[];return S}
const canPlay=(S,u)=>!S.over&&u.up&&u.rest<=0;
const kindOf=(S,u)=>S.companion===u.id?S.move[2]:u.kind;
const beats=(S,u)=>S.B.miss||kindOf(S,u)===S.move[2];
function push(S){if(!S.pushOpen||S.over)return false;S.pushOpen=false;S.strong=true;setHeat(S,S.heat+1);return true}
/* 합굿: 다섯이 함께 나선다. 수를 쓰지 않고 지금 매듭을 크게 느슨하게 하며, 쉬던 카드가 모두 일어난다. 매듭을 끝내 푸는 것은 겨루기의 몫이라 조금은 남는다 */
function together(S,k=.8){if(S.over)return null;const n=S.knots[S.k],v=Math.max(0,Math.min(n.left-n.max*.04,k*T.KNOT*S.ref.ap*(.6+.08*alive(S).length)));n.left-=v;const woke=[];for(const u of alive(S))if(u.rest>0){u.rest=0;woke.push(u.name)}return{dealt:v,woke}}
/* 한 수를 치른다. id 가 없으면 버티기. beat: 장단을 받았을 때 [피해, 받는 피해] 의 배율 */
function play(S,id,beat){S.beat=beat||null;const u=id&&S.A.find(x=>x.id===id);if(S.over||(id&&(!u||!canPlay(S,u))))return null;
  Object.assign(S,{ev:[],fell:[],woke:[],dealt:0,healed:0,taken:0,reflected:0,crit:false,skip:0,pushOpen:false});
  const B=S.B,move=S.move,missed=B.miss,wasStrong=strong(S),won=!!u&&beats(S,u),R={turn:S.turn,card:id||null,move,missed,strong:wasStrong,won,block:!u,used:null,name:null,untied:false,phase:0,finale:false};
  if(missed){B.miss=false;B.guard=3}
  if(won){u.plays++;/* 합을 이기면 공격만큼은 언제나 들어가고, 스킬 피해는 그 위에 더해진다 */strike(S,u,1);const at=u.uq&&u.uq.find(e=>e.trigger==='on_attack');if(at)run(S,u,at.actions);
    const cast=u.uq&&u.uq.find(e=>e.trigger==='on_cast');
    if(cast&&u.cd<=0){R.used='uniq';u.cd=u.F.has('R05')?T.UNIQ_CD-1:T.UNIQ_CD;run(S,u,cast.actions)}
    else if(rnd(S)*100<u.sk.r+(sum(u,'rate')+tv(u,'rate')+(u.F.has('N08')?4:0))*T.RATE_MUL+(S.form?.id==='flow'?S.form.v:0)){R.used='skill';run(S,u,u.sk.a);if(u.F.has('R01')&&rnd(S)<.25){run(S,u,u.sk.a);say(S,'스킬이 한 번 더 나감')}}
    
    if(!R.used&&tv(u,'basic'))strike(S,u,tv(u,'basic')/100,{quiet:true});
    if(wasStrong)strike(S,u,.6,{quiet:true});
    if(S.crit){const e=u.uq&&u.uq.find(e=>e.trigger==='on_crit');if(e)run(S,u,e.actions)}
    for(const t of S.tokens)if(t.u.up)strike(S,t.u,t.p,{quiet:true});
    S.grit=false;S.streak++;if(!S.reg.heavy||S.streak%S.reg.heavy===0)setHeat(S,S.heat+1);
  }else if(!missed){const base=T.HIT*S.ref.hp*(move[1]/S.avg)*(1+(B.rage+sumB(B,'ap'))/100)*(wasStrong?T.STRONG:1)*(B.seal?1-T.SEAL/100:1)*(rnd(S)*100<Math.max(0,8+sumB(B,'crit'))?1.4:1);
    if(!u){for(const m of alive(S))hurt(S,m,base*T.BLOCK/T.HIT,false)}
    else{const force=move[2]==='strike'?T.FORCE:1;let t=alive(S).filter(x=>x.taunt>0)[0];if(!t){const tank=alive(S).filter(x=>x.role==='탱커'&&x!==u);t=tank.length&&rnd(S)<T.TANK?tank[0]:u}
      R.target=t.id;const got=hurt(S,t,base*force,true);for(const m of alive(S))if(m!==t)hurt(S,m,base*T.SPLASH/T.HIT,false);
      if(got&&t.up){const safe=rnd(S)*100<tv(t,'firm')+tv(t,'dot')+sum(t,'resist')*2+(t.F.has('N09')?15:0);if(!safe){if(move[2]==='guard'){t.b.push({s:'ap',p:-T.CALL_AP,t:3});say(S,`${t.name} 공격 −${T.CALL_AP}%`)}if(move[2]==='break'){t.rest=Math.max(t.rest,2);say(S,`${t.name} 한 수 더 쉼`)}}}
      S.streak=0;S.grit=true;setHeat(S,S.heat-(S.reg.coldLoss||1))}}
  /* 지속 피해·회복, 효과 줄이기 */
  for(const d of B.dots){S.knots[S.k].left-=d.v;S.dealt+=d.v;d.t--}B.dots=B.dots.filter(d=>d.t>0);
  for(const m of alive(S)){for(const g of m.regen){heal(S,g.src,m,g.v);g.t--}m.regen=m.regen.filter(g=>g.t>0);const r=tv(m,'regen')+(m.F.has('N12')?2:0);if(r)heal(S,m,m,m.max*r/100*.6);
    const e=S.turn%3===0&&m.uq&&m.uq.find(e=>e.trigger==='turn_end');if(e)run(S,m,e.actions);
    if(m.cd>0)m.cd--;if(m.taunt>0)m.taunt--;if(m.refT>0)m.refT--;for(const s of m.stacks)s.n=Math.min(s.m,s.n+1);for(const b of m.b)if(b.t<900)b.t--;m.b=m.b.filter(b=>b.t>0)}
  S.lastMine=u?u.kind:null;S.lastWon=won;
  /* 매듭 */
  const k=S.knots[S.k];
  if(S.k<S.last&&k.left<=0){R.untied=true;S.k++;if(u&&won){if(rnd(S)*100<tv(u,'killG')*1.5)S.skip=100;const e=u.uq&&u.uq.find(e=>e.trigger==='on_kill');if(e)run(S,u,e.actions);if(R.used==='uniq'&&u.hid==='공격')S.skip=100}
    /* 끊고 남은 피해는 다음 매듭으로 이어진다 */
    const nx=S.knots[S.k],over=Math.max(0,-k.left)*T.CARRY;nx.left=Math.max(nx.max*.15,nx.left-over);
    if(!S.short&&S.k===3&&S.phase<2){S.phase=2;R.phase=2}if(!S.short&&S.k===6){S.phase=3;R.phase=3}if(R.phase&&S.reg.peakReset)setHeat(S,S.reg.peakReset)}
  else if(S.k===S.last&&(S.short?k.left<=0:won&&(S.heat>=HEAT_CAP[3]||k.left<=0))){R.finale=true;S.over='won'}
  else if(k.left<=0)k.left=k.max*.05;
  if(!alive(S).length)S.over='lost';
  R.dealt=S.dealt;R.healed=S.healed;R.taken=S.taken;R.crit=S.crit;R.ev=S.ev;R.fell=S.fell.map(x=>x.name);
  if(S.over)return R;
  /* 쉼 */
  for(const m of S.A)if(m.rest>0)m.rest--;
  if(u&&u.up){const x=u.spd/REF_SPD[u.star-1];let r=1;if(rnd(S)<clamp((1-x)*1.6,0,.3))r=2;const free=clamp((x-1)*200,0,40)+tv(u,'gauge')+(u.F.has('N10')?15:0)+(S.form?.id==='flow'&&R.used?100:0)+S.skip+(u.hid==='연속 행동'&&u.plays%3===0?100:0);if(rnd(S)*100<free){r=0;S.woke.push(u.name)}u.rest=Math.max(u.rest,r)}
  R.woke=S.woke;
  /* 보스 */
  for(const b of B.b)if(b.t<900)b.t--;const sp=-sumB(B,'spd');if(sp>0)B.debt+=sp*T.SLOW;B.b=B.b.filter(b=>b.t>0);if(B.markT)B.markT--;if(B.seal)B.seal--;if(B.guard)B.guard--;for(const t of S.tokens)t.t--;S.tokens=S.tokens.filter(t=>t.t>0);
  if(S.turn>=T.RAGE_FROM)B.rage+=T.RAGE*(1-Math.min(60,(S.bonus.부정||0)*2)/100);
  if(S.form?.id==='bind')B.debt+=S.form.v;
  if(B.debt>=100&&!B.guard){B.debt-=100;B.miss=true}
  S.strong=false;S.turn++;
  if(S.reg.tide&&(S.turn-1)%S.reg.tide===0){const h=S.heat;setHeat(S,h>2?h-1:h<2?h+1:2);R.tide=S.heat-h}
  S.pushOpen=won&&S.heat<HEAT_CAP[S.phase];S.move=nextMove(S);return R}
/* 굿거리로 매듭을 풀거나 다시 맺는다. 마지막 매듭은 겨루기로만 푼다. */
function loosen(S,n){for(;n>0&&S.k<S.last-1;n--){S.knots[S.k].left=0;S.k++}for(;n<0&&S.k>0;n++){S.k--;S.knots[S.k].left=S.knots[S.k].max*.6}return S.k}
const hpPct=S=>{const m=S.A.reduce((n,u)=>n+u.max,0);return m?S.A.reduce((n,u)=>n+Math.max(0,u.hp),0)/m*100:0};

/* ── 문장 ── */
const SN={ap:'공격',dp:'방어',hp:'체력',spd:'속도',crit:'치명',eva:'회피',rate:'스킬 확률',resist:'약화 저항',heal_up:'회복량',leech:'흡혈',pierce:'방어 관통',exec_rate:'끊기 확률'};
const W={party:'아군 전체',ally_all:'아군 전체',self:'자신',lowest_hp:'가장 다친 아군',ally_one:'가장 다친 아군'};
const pc=c=>Math.round(c*100)+'%',sg=v=>(v>0?'+':'−')+Math.abs(Math.round(v*10)/10)+'%',R0=Math.round;
const BONUS={드롭:'이기면 재료',엽전:'이기면 재료',상점:'이기면 재료',신표:'이기면 기록 조각'};
function act(a){const w=W[a.target]||'보스',foe=/^enemy/.test(a.target||'');switch(a.op){
  case'dmg':return a.target==='enemy_all'?`지금 매듭과 다음 매듭에 공격의 ${pc(a.coef)} 추가 피해`:`공격의 ${pc(a.coef)} 추가 피해`;
  case'drain':return`공격의 ${pc(a.coef)} 추가 피해, 그 일부만큼 자신 회복`;
  case'heal':return`${w} 체력을 공격의 ${pc(a.coef)}만큼 회복`;
  case'stat':return foe?(a.stat==='spd'?`${a.turns}수 동안 수마다 보스의 수를 ${R0(-a.pct*T.SLOW)}% 늦춤`:`보스 ${SN[a.stat]} ${sg(a.pct)} (${a.turns}수)`):`${w} ${SN[a.stat]} ${sg(a.stat==='rate'?a.pct*T.RATE_MUL:a.stat==='resist'?a.pct*2:a.pct)} (${a.turns}수)`;
  case'gauge':return foe?`보스의 수를 ${R0(Math.abs(a.pct)*T.SLOW)}% 늦춤`:a.target==='self'?`${Math.min(100,R0(a.pct*T.WAKE))}% 확률로 쉬지 않음`:`쉬는 아군이 저마다 ${Math.min(100,R0(a.pct*T.WAKE))}% 확률로 깨어남`;
  case'dot':return`${a.turns}수 동안 수마다 매듭에 공격의 ${pc(a.coef*T.FOLLOW)} 피해`;
  case'regen':return`${a.turns}수 동안 수마다 ${w} 체력을 공격의 ${pc(a.coef)}만큼 회복`;
  case'cleanse':return`${w}의 약화 ${a.count}개 씻음`;
  case'dispel':return`보스의 화를 ${a.count*8}% 가라앉힘`;
  case'shield':return`${w}에게 공격의 ${pc(a.coef*2)}만큼 보호막`;
  case'barrier':return`다음 공격 ${a.count}번 완전히 막음`;
  case'taunt':return`${a.turns}수 동안 아군 대신 맞음`;
  case'reflect':case'counter':return`${a.turns}수 동안 받은 피해의 ${R0(a.pct*T.FOLLOW)}% 되돌림`;
  case'seal':return`${a.chance}% 확률로 보스 봉인 (${a.turns}수, 보스 피해 −${T.SEAL}%)`;
  case'stun':return`${a.chance}% 확률로 보스가 다음 수를 놓침`;
  case'mark':return`매듭이 받는 피해 +${a.amp}% (${a.turns}수)`;
  case'stack':return`수마다 ${w} ${SN[a.stat]} +${a.pct}%씩 쌓임 (최대 ${a.max_stack}번)`;
  case'sacrifice':return`자신의 체력 ${a.hp_pct}% 소모`;
  case'execute':return`매듭이 ${a.hp_below*2}% 아래로 남으면 ${a.chance}% 확률로 바로 끊음`;
  case'revive':return a.target==='self'?`체력 ${a.hp_pct}%로 한 번 되살아남`:`쓰러진 아군 하나를 체력 ${a.hp_pct}%로 일으킴`;
  case'summon':return`${a.turns}수 동안 ${a.token}${(a.token.charCodeAt(a.token.length-1)-44032)%28?'이':'가'} 합을 이길 때마다 공격의 ${R0(a.ap_pct*T.TOKEN)}% 피해를 더함`;
  case'explore':return a.field==='부정'?`보스의 화가 ${Math.min(60,Math.abs(a.pct)*2)}% 덜 쌓임`:`${BONUS[a.field]||'이기면 재료'} +${Math.abs(a.pct)}%`;
  case'convert':return`이기면 재료 +${a.chance}%`}
  throw Error('문장 없음 '+a.op)}
const TRG={battle_start:'시작할 때',on_cast:'네 수에 한 번',on_hit_taken:'맞았을 때',on_ally_death:'아군이 쓰러지면',on_death:'쓰러질 때',on_kill:'매듭을 풀면',turn_end:'세 수마다',on_attack:'합을 이기면',hp_below:'체력이 절반 아래면',on_crit:'치명타가 나면'};
const LW={all:'아군 전체',enemy:'보스',당:'당 속성 아군',물:'물 속성 아군',저승:'저승 속성 아군',탱커:'탱커 아군',암살자:'암살자 아군',밸런스:'밸런스 아군'};
function lead(L){return L.ops.map(o=>{const w=LW[o.filter||'all']||'아군 전체';switch(o.op){
  case'stat':return o.filter==='enemy'?(o.stat==='spd'?`수마다 보스의 수를 ${R0(-o.pct*T.SLOW)}% 늦춤`:o.stat==='rate'||o.stat==='eva'?`보스 공격 ${sg(R0(o.pct*.7))}`:`보스 ${SN[o.stat]} ${sg(o.pct)}`):`${o.stat==='heal_up'?'아군 전체':w} ${SN[o.stat]} ${sg(o.stat==='rate'?o.pct*T.RATE_MUL:o.stat==='resist'?o.pct*2:o.pct)}`;
  case'first_strike':return`${Math.min(100,o.pct*3)}% 확률로 보스가 첫 수를 놓침`;case'explore':case'convert':return act(o);case'revive_hp':return`되살아나는 아군 체력 +${o.pct}%`;
  case'reflect':return`${w}${/전체$/.test(w)?'가':'이'} 받은 피해의 ${R0(o.pct*T.FOLLOW)}% 되돌림`;case'seal_start':return'시작할 때 보스를 2수 동안 봉인';case'on_ally_death_ap':return`아군이 쓰러질 때마다 남은 아군 공격 +${o.pct}%`;case'revive_once':return`${w} 하나가 한 번 되살아남`}throw Error(o.op)}).join(', ')}
function trait(k,v){return{gauge:`낸 뒤 ${v}% 확률로 쉬지 않음`,crit:`치명 +${v}%`,rate:`스킬 확률 +${v*T.RATE_MUL}%`,basic:`스킬이 안 나갔을 때 피해 +${v}%`,dot:`환영의 수에 받는 피해 −${v}%, 약화를 ${v}% 확률로 막음`,disad:`불리한 속성을 만나도 피해가 거의 줄지 않음`,kin:`같은 속성 아군 한 명마다 공격 +${v}%`,kinD:`같은 속성 아군 한 명마다 방어 +${v}%`,lowA:`체력이 절반 아래면 공격 +${v}%`,lowD:`체력이 절반 아래면 방어 +${v}%`,downG:`쓰러질 때 남은 아군 공격 +${v}% (3수)`,regen:`수마다 체력 ${Math.round(v*6)/10}% 회복`,killG:`매듭을 풀면 ${Math.min(100,Math.round(v*1.5))}% 확률로 쉬지 않음`,thorn:`받은 피해의 ${R0(v*T.FOLLOW)}% 되돌림`,first:`처음 맞는 공격 피해 −${v}%`,firm:`약화를 ${v}% 확률로 막음`,heal:`주는 회복량 +${v}%`,boss:`마지막 세 매듭에 주는 피해 +${v}%`,late:`다섯 번째 수부터 공격 +${v}%`,early:`처음 세 수 동안 공격 +${v}%`}[k]}
const HIDDEN={공격:'고유 스킬로 매듭을 풀면 쉬지 않고 다시 나섬',광역:'풀린 매듭 하나마다 광역 피해 +10%','연속 행동':'합을 세 번 이길 때마다 쉬지 않고 다시 나섬',강화:'아군에게 건 강화가 전투가 끝날 때까지 이어짐',약화:'보스에게 건 약화가 두 배로 오래감',회복:'넘친 회복이 보호막으로 바뀜',봉쇄:'봉인된 보스의 매듭에 주는 피해 +35%',반격:'되돌린 피해만큼 자신의 체력을 회복',지원:'보스가 첫 수를 놓침',되살림:'일으킨 아군이 쉬지 않고 바로 나서며 공격 +30%'};
/* 완전 히든은 열릴 때 아래에서 하나를 뽑는다. 그 카드에게 효과가 나는 것만 후보다(제 것은 늘 들어간다) */
const HID_NAME={공격:'몰아치는 기세',광역:'번지는 물결','연속 행동':'쉬지 않는 걸음',강화:'오래가는 축원',약화:'깊이 박힌 살',회복:'넘치는 정',봉쇄:'조여 드는 금줄',반격:'되갚는 넋',지원:'먼저 짚은 수',되살림:'다시 부르는 목'};
function hidPool(x){const uq=x.uq.e[1].flatMap(e=>e.actions),A=[...x.sk.a[2],...uq],has=f=>A.some(f),op=(...o)=>has(a=>o.includes(a.op)),foe=a=>/^enemy/.test(a.target||'');
  const ok={공격:uq.some(a=>['dmg','drain','execute'].includes(a.op)),광역:has(a=>a.op==='dmg'&&a.target==='enemy_all'),'연속 행동':true,강화:has(a=>a.op==='stat'&&!foe(a)),약화:has(a=>['dot','seal','mark'].includes(a.op)||a.op==='stat'&&foe(a)),회복:op('heal'),봉쇄:op('seal'),반격:op('reflect','counter')||x.tr?.k==='thorn',지원:true,되살림:op('revive')};
  return Object.keys(HIDDEN).filter(k=>k===x.kind||ok[k])}
const MOVE={strike:'맞서기',guard:'지키기',break:'끊기'};
const bondText=(b,n)=>b.fx.map(([s,v])=>`${SN[s]} +${v[Math.min(n,4,b.cards.length)-2]}%`).join(', '),facText=n=>FACSET[n]?`공격 +${FACSET[n][0]}%, 체력 +${FACSET[n][1]}%`:'';
function describe(x){const sk=i=>`[합을 이기면 ${x.sk.r[i]}% 확률] ${x.sk.a[i].map(act).join(', ')}`,uq=e=>e.map(t=>`[${TRG[t.trigger]}] ${t.actions.map(act).join(', ')}`);
  return{skill:[x.sk.n,x.sk.d,sk(0),sk(1),sk(2)],trait:[x.tr.n,trait(x.tr.k,x.tr.v)],leader:[x.ld.n,lead(x.ld)],uniq:[x.uq.n,x.uq.d,uq(x.uq.e[0]),uq(x.uq.e[1])],hidden:[x.hid,HIDDEN[x.kind]],move:MOVE[x.mv]}}
/* 귀신과의 짧은 겨루기. 지역이 멀수록, 격이 높을수록 세다. bold 면 더 세게 덤비는 대신 얻는 것이 많다. */
const GHOST={잡귀:{pow:.34,thick:[1,1,1]},하위신:{pow:.46,thick:[1,1,1]},신령:{pow:.6,thick:[1,1,2]},상위신:{pow:.8,thick:[1,2,2]},대신:{pow:1.25,thick:[1,1,2,2,2]}};
const GMOVE={strike:['덮쳐 온다',30,'strike'],guard:['이름을 부른다',30,'guard'],break:['모습이 흐려진다',30,'break']};
function ghostFight(o){const g=GHOST[o.grade]||GHOST.잡귀,b=BOSS[o.region]||BOSS.yeoja,sys=o.sys||root.HY_CARD_SYSTEM,pp=o.party.reduce((n,p)=>n+powerOf((sys[p.id]).stat[clamp(p.star||1,1,6)-1])*(p.manifested?T.MAN:1),0)*5/Math.max(1,o.party.length);
  return create({...o,sys,regionRule:{},thick:g.thick,habit:o.habit||habitOf(o.id,o.grade),moves:Object.values(GMOVE),power:Math.sqrt(b.power*g.pow*g.pow*pp)*(o.bold?1.12:1),fac:o.faction})}
/* ── 저절로 두기: 균형 점검과 '예상 승률', 자동 편성이 쓴다 ── */
function seeded(s){s>>>=0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function auto(party,region,o={}){const b=BOSS[region]||BOSS.yeoja,d=b.dmg,r=seeded(o.seed||1),S=create({region,party,sys:o.sys,bonds:o.bonds,rng:r,hard:o.hard,power:o.power,heat:b.heat,favored:b.fav,moves:[['a',d[0],'break'],['b',d[1],'guard'],['c',d[2],'strike']],moves2:[['d',d[3],'break'],['e',d[4],'guard'],['f',d[5],'strike']]}),known=new Set(['a','b','c']),skill=o.skill??.95,comp=party.find(p=>p.manifested);
  let blocks=0,uses=0;while(!S.over&&S.turn<70){if(S.pushOpen&&hpPct(S)>55&&r()<skill)push(S);const F=S.A.filter(u=>canPlay(S,u));let k=S.move[2];if(!known.has(S.move[0])&&r()<.5||r()>skill)k=['strike','guard','break'][r()*3|0];if(o.random)k=null;
    const L=S.B.miss||!k?F:F.filter(u=>u.kind===k||S.companion===u.id);known.add(S.move[0]);let id=null;
    if(L.length){L.sort((a,b)=>o.watch?(b.id===o.watch)-(a.id===o.watch):(b.uq&&b.cd<=0)-(a.uq&&a.cd<=0)||b.ap*b.hp/b.max-a.ap*a.hp/a.max);id=(o.random?L[r()*L.length|0]:L[0]).id}else blocks++;
    if(id&&id===o.watch)uses++;{const R=play(S,id);if(R&&R.phase===2)loosen(S,o.rite??1)}if(S.phase===3&&comp&&!S.companion&&S.A.find(u=>u.id===comp.id)?.up)S.companion=comp.id}
  return{won:S.over==='won',turns:S.turn,hp:hpPct(S),blocks,uses}}
/* 실제 사람은 실수를 하므로 조금 낮춰(skill .85) 잰다 */
function odds(party,region,n=120){let w=0;for(let i=0;i<n;i++)w+=auto(party,region,{seed:i*97+13,skill:.85}).won;return w/n}
/* 편성 읽기: 화면이 그대로 보여 준다 */
function analyze(party,region,sys=root.HY_CARD_SYSTEM,bonds=root.HY_CARD_BONDS||[]){const b=BOSS[region]||BOSS.yeoja,X=party.map(p=>({p,x:sys[p.id]})).filter(e=>e.x),n={strike:0,guard:0,break:0},F={당:0,물:0,저승:0};for(const{x}of X){n[x.mv]++;F[x.fac]++}
  const L=X[0];return{boss:b,good:Object.keys(BEATS).find(f=>BEATS[f]===b.fac),bad:BEATS[b.fac],moves:n,missing:Object.keys(n).filter(k=>!n[k]),facs:F,up:X.filter(e=>fac(e.x.fac,b.fac)>0).map(e=>e.p.id),down:X.filter(e=>fac(e.x.fac,b.fac)<0).map(e=>e.p.id),
    leader:L?{id:L.p.id,on:(L.p.star||1)>3,name:L.x.ld.n,text:lead(L.x.ld)}:null,form:formOf(X.map(e=>e.x.kind)),sets:Object.entries(F).filter(([,k])=>FACSET[k]).map(([f,k])=>({name:`${f} 속성`,n:k,text:facText(k)})),bonds:bonds.map(z=>({z,k:X.filter(e=>z.cards.includes(e.p.id)).length})).filter(e=>e.k>1).map(({z,k})=>({name:z.name,n:k,text:bondText(z,k)}))}}
/* 가진 카드로 그 지역에 맞는 다섯 장과 리더를 고른다. form: 만들고 싶은 진, keep: 꼭 넣을 카드 */
let PW=null;/* 별마다 평균 전투력. 같은 별이면 카드의 힘은 비슷하게 맞춰져 있어, 겉보기 전투력 대신 이것으로 견준다 */
function suggest(owned,region,o={}){const sys=o.sys||root.HY_CARD_SYSTEM,bonds=o.bonds||root.HY_CARD_BONDS||[],b=BOSS[region]||BOSS.yeoja,keep=owned.filter(p=>(o.keep||[]).includes(p.id)&&sys[p.id]).slice(0,5),has=p=>keep.some(k=>k.id===p.id),mate=p=>keep.some(k=>sys[k.id].fac===sys[p.id].fac)?1.03:1,friend=p=>bonds.some(z=>z.cards.includes(p.id)&&keep.some(k=>z.cards.includes(k.id)))?1.06:1,inForm=p=>o.form?FORM[o.form].kinds.includes(sys[p.id].kind)?1:0:0,rj=seeded((o.seed||0)*7919+11),J={},jig=p=>J[p.id]??=1+(rj()-.5)*(o.seed?.3:.1);
  if(!PW){const all=Object.values(sys);PW=[0,1,2,3,4,5].map(i=>all.reduce((n,x)=>n+powerOf(x.stat[i]),0)/all.length)}
  const val=p=>{const x=sys[p.id],f=fac(x.fac,b.fac);return PW[p.star-1]*jig(p)*(p.manifested?1.2:1)*(f>0?1.12:f<0?.88:1)*(x.mv===b.fav?1.04:1)*mate(p)*friend(p)},rest=owned.filter(p=>sys[p.id]&&!has(p)),pool=[...keep],add=(L,n)=>{for(const p of L.sort((x,y)=>val(y)-val(x)))if(n>0&&!pool.includes(p)){pool.push(p);n--}};
  if(o.form)add(rest.filter(inForm),6);for(const k of['strike','guard','break'])add(rest.filter(p=>sys[p.id].mv===k),o.form?3:4);const v=pool.map(val),out=[];
  const rec=(i,c)=>{if(c.length===5){const n={},F={};let t=0,m=0;for(const j of c){const x=sys[pool[j].id];n[x.mv]=(n[x.mv]||0)+1;F[x.fac]=(F[x.fac]||0)+1;m+=inForm(pool[j]);t+=v[j]}t*=[0,.62,.86,1][Object.keys(n).length]*(Math.max(...Object.values(n))>3?.95:1);t*=1+(FACSET[Math.max(...Object.values(F))]?.[0]||0)/100;if(o.form?m>2:formOf(c.map(j=>sys[pool[j].id].kind)))t*=o.form?2:1.05;for(const z of bonds){const m=c.filter(j=>z.cards.includes(pool[j].id)).length;if(m>1)t*=1+[0,0,.04,.08,.13][Math.min(m,4)]}out.push([t,c]);return}for(let j=i;j<pool.length;j++)rec(j+1,[...c,j])};rec(keep.length,keep.map((_,i)=>i));
  if(!out.length)return owned.slice(0,5);out.sort((x,y)=>y[0]-x[0]);let best=null;const top=out.slice(0,o.wide||10);for(const[,c]of top){const P=c.map(j=>pool[j]),up=P.filter(p=>p.star>3);for(const L of up.length?up:[P[0]]){const Q=[L,...P.filter(p=>p!==L)];let w=0;for(let i=0;i<20;i++){const g=auto(Q,region,{seed:i*61+3,skill:.85,sys,bonds,hard:o.hard||1.15});w+=g.won+g.hp/400}if(!best||w>best[0])best=[w,Q]}}return best[1]}
root.HYCombat={grow,GROW,loosen,HABIT,habitOf,GHOST,ghostFight,affinity:fac,FORM,formOf,auto,odds,analyze,suggest,bondText,FACSET,seeded,T,THICK,HEAT_CAP,BOSS,REGION,create,play,together,push,canPlay,beats,kindOf,hpPct,describe,act,trait,lead,HIDDEN,HID_NAME,hidPool,MOVE,powerOf};
})(typeof window!=='undefined'?window:globalThis);
