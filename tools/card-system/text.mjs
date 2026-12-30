/* 효과 → 사람이 읽는 문장 */
const N={ap:'공격',dp:'방어',hp:'체력',spd:'속도',crit:'치명',eva:'회피',rate:'스킬 확률',resist:'상태 저항',heal_up:'회복량',leech:'흡혈',pierce:'방어 관통',exec_rate:'처치 확률'};
const W={enemy_one:'적 하나',enemy_all:'적 전체',party:'아군 전체',ally_all:'아군 전체',self:'자신',lowest_hp:'가장 다친 아군',ally_one:'가장 다친 아군'};
const pc=c=>Math.round(c*100)+'%',sg=(v,u='%')=>(v>0?'+':'−')+Math.abs(v)+u;
export function act(a){const w=W[a.target||'enemy_one'];switch(a.op){
 case'dmg':return`${w}에게 공격의 ${pc(a.coef)} 피해`;
 case'drain':return`${w}에게 공격의 ${pc(a.coef)} 피해, 준 피해의 ${a.leech_pct}% 회복`;
 case'heal':return`${w} 체력을 공격의 ${pc(a.coef*.9)}만큼 회복`;
 case'stat':return`${w} ${N[a.stat]} ${sg(a.pct)}${a.turns?` (${a.turns}차례)`:''}`;
 case'gauge':return`${w} 행동 순서 ${Math.abs(a.pct)}% ${a.pct>0?'당김':'늦춤'}`;
 case'dot':return`${w}에게 차례마다 공격의 ${pc(a.coef*.6)} 지속 피해 (${a.turns}차례)`;
 case'regen':return`${w} 차례마다 공격의 ${pc(a.coef)} 회복 (${a.turns}차례)`;
 case'cleanse':return`${w}의 해로운 효과 ${a.count}개 씻음`;
 case'dispel':return`적 하나의 이로운 효과 ${a.count}개 지움`;
 case'shield':return`${w}에게 공격의 ${pc(a.coef*1.2)}만큼 보호막`;
 case'barrier':return`다음 공격 ${a.count}번 완전히 막음`;
 case'taunt':return`적의 공격을 자신에게 끌어옴 (${a.turns}차례)`;
 case'reflect':case'counter':return`받은 피해의 ${a.pct}% 되돌림 (${a.turns}차례)`;
 case'seal':return`${a.chance}% 확률로 ${w} 스킬 봉인 (${a.turns}차례)`;
 case'stun':return`${a.chance}% 확률로 ${w} 한 차례 멈춤`;
 case'mark':return`${w}이 받는 피해 +${a.amp}% (${a.turns}차례)`.replace('적 하나이','적 하나가').replace('적 전체이','적 전체가');
 case'stack':return`차례마다 ${w} ${N[a.stat]} +${a.pct}%씩 쌓임 (최대 ${a.max_stack}번)`;
 case'sacrifice':return`자신의 체력 ${a.hp_pct}% 소모`;
 case'execute':return`체력 ${a.hp_below}% 아래인 적을 ${a.chance}% 확률로 바로 쓰러뜨림`;
 case'revive':return a.target==='self'?`체력 ${a.hp_pct}%로 한 번 되살아남`:`쓰러진 아군 하나를 체력 ${a.hp_pct}%로 일으킴`;
 case'summon':return`${a.token}을 불러 함께 싸움 (공격 ${a.ap_pct}%, ${a.turns}차례)`.replace(/([가-힣])을 불러/,(m,c)=>(c.charCodeAt(0)-44032)%28?m:c+'를 불러');
 case'explore':return`탐험 중 ${{드롭:'재료 획득',엽전:'돈 획득',부정:'부정 쌓임',상점:'상점 값',신표:'기록 조각 획득'}[a.field]||a.field} ${sg(a.pct)}`;
 case'convert':return`탐험 중 ${a.godhood_filter}와 겨루지 않고 넘어갈 확률 +${a.chance}%`;
}throw Error('문장 없음 '+a.op)}
const TR={battle_start:'시작할 때',on_cast:'네 차례마다',on_hit_taken:'맞았을 때',on_ally_death:'아군이 쓰러지면',on_death:'쓰러질 때',on_kill:'적을 쓰러뜨리면',turn_end:'세 차례마다',on_attack:'공격할 때',hp_below:'체력이 절반 아래면',on_crit:'치명타가 나면'};
export const uniqText=e=>e.map(x=>`[${TR[x.trigger]}] ${x.actions.map(act).join(', ')}`);
export const skillText=s=>`[확률 ${s.rate}%] ${s.actions.map(act).join(', ')}`;
export function leadText(L){return L.ops.map(o=>{const w={all:'아군 전체',enemy:'적 전체',당:'당 속성 아군',물:'물 속성 아군',저승:'저승 속성 아군',탱커:'탱커 아군',암살자:'암살자 아군',밸런스:'밸런스 아군',summon:'불러낸 넋'}[o.filter||'all'];switch(o.op){
 case'stat':return`${w} ${N[o.stat]} ${sg(o.pct)}`;case'first_strike':return`아군 전체 첫 행동 ${o.pct}% 당김`;case'explore':case'convert':return act(o);case'revive_hp':return`되살아날 때 체력 +${o.pct}%`;
 case'reflect':return`${w}${/적 전체|전체$/.test(w)?'가':'이'} 받은 피해의 ${o.pct}% 되돌림`;case'seal_start':return'시작할 때 적 하나의 스킬을 한 차례 봉인';case'on_ally_death_ap':return`아군이 쓰러질 때마다 남은 아군 공격 +${o.pct}%`;case'revive_once':return`${w} 하나가 한 번 되살아남`}throw Error('리더 '+o.op)}).join(', ')}
export const traitText=(k,v)=>({gauge:`첫 행동이 ${v}% 빨라짐`,crit:`치명 +${v}%`,rate:`스킬 확률 +${v}%`,basic:`기본 공격 피해 +${v}%`,dot:`지속 피해를 ${Math.min(v,90)}% 덜 받음`,disad:`불리한 속성을 만나도 피해가 거의 줄지 않음 (${Math.min(v,100)}% 만회)`,kin:`같은 속성 아군 한 명마다 공격 +${v}%`,kinD:`같은 속성 아군 한 명마다 방어 +${v}%`,lowA:`체력이 절반 아래면 공격 +${v}%`,lowD:`체력이 절반 아래면 방어 +${v}%`,downG:`쓰러질 때 남은 아군의 행동 순서를 ${v}% 당김`,regen:`차례마다 체력 ${v}% 회복`,killG:`적을 쓰러뜨리면 다음 행동 ${v}% 당김`,thorn:`받은 피해의 ${v}% 되돌림`,first:`처음 받는 공격 피해 −${v}%`,firm:`봉인·멈춤·약화를 ${Math.min(v,90)}% 확률로 막음`,heal:`주는 회복량 +${v}%`,boss:`보스에게 주는 피해 +${v}%`,late:`네 번째 차례부터 공격 +${v}%`,early:`첫 세 차례 동안 속도 +${v}%`}[k]);
