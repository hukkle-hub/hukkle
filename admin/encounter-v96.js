/* 조우 → 겨루기 → 봉인 → 고풀이·씻기기·길닦기 → 동행. 화면만 맡고, 보상과 저장은 부르는 쪽(dungeon-flow.html)이 한다.
   HYEncounter.open(o) → Promise<{won,joined,skipped,jeong,rate,bold}>
   o: card{id,name,grade,faction,img}, region, bg, intro{way,lines,motion}, party(HYCombat 형식+img), owned, guarantee, bold, food, memo{known,tries,lost}, eat() */
(() => {
  'use strict';
  const C = window.HYCombat, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KIND = { strike: '힘', guard: '부름', break: '환영' }, CARD = { strike: '맞서기', guard: '지키기', break: '끊기' }, NEXT = { strike: 'guard', guard: 'break', break: 'strike' };
  const TELL = { strike: '몸을 낮추고 무게를 싣는다', guard: '입이 천천히 벌어진다', break: '윤곽이 흔들린다' };
  const BASE = { 잡귀: 40, 하위신: 40, 신령: 25, 상위신: 10 }, STEP = 10, MISS = 10, MAX = 95;
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c % 28 ? a : b); }, num = n => Math.max(0, Math.round(n)).toLocaleString();
  /* 카드 그림의 흐린 양옆을 빼고 크게 보여 준다 */
  const art = (card, cls = '', alt = '') => { const [l, r] = window.HY_ART_CROP?.[card.id] || [26, 26]; return `<img class="${cls}" alt="${alt}" src="${card.img}" style="object-view-box:inset(0 ${r}% 0 ${l}%);object-position:50% 14%">`; };
  const rateOf = (grade, jeong, tries = 0) => Math.min(MAX, (BASE[grade] ?? 25) + jeong * STEP + tries * MISS);
  const css = `
  #enc,#enc *{box-sizing:border-box;margin:0}#enc h2,#enc p,#enc small,#enc span,#enc b{line-height:1.45;letter-spacing:0}#enc{position:absolute;inset:0;z-index:400;overflow:clip;background:#05070a;color:#f4ecd8;font-family:"Noto Sans KR","Noto Sans CJK KR",system-ui,sans-serif;touch-action:manipulation;user-select:none;-webkit-user-select:none;display:none}#enc.open{display:block}
  #enc button{font-family:inherit;color:inherit;cursor:pointer}#enc .bg{position:absolute;inset:-4%;background-size:cover;background-position:center;transition:filter .8s;filter:brightness(.72)}#enc.dark .bg{filter:brightness(.34) saturate(.7)}
  #enc .ride{animation:encRide 9s linear infinite alternate}#enc .climb{animation:encClimb 9s ease-in-out infinite alternate}#enc .walk{animation:encWalk 5s ease-in-out infinite alternate}#enc .sea{animation:encSea 6s ease-in-out infinite alternate}#enc .bridge{animation:encWalk 3s ease-in-out infinite alternate}
  @keyframes encRide{from{transform:translateX(3.5%)}to{transform:translateX(-3.5%)}}@keyframes encClimb{from{transform:translateY(3%) scale(1.02)}to{transform:translateY(-3%) scale(1.06)}}@keyframes encWalk{from{transform:translate(-.8%,.5%) scale(1.02)}to{transform:translate(.8%,-.5%) scale(1.04)}}@keyframes encSea{from{transform:rotate(-1.1deg) scale(1.04)}to{transform:rotate(1.1deg) scale(1.04)}}
  #enc .shade{position:absolute;inset:0;background:linear-gradient(#05070a99,#05070a00 24%,#05070a22 52%,#05070aee 88%);pointer-events:none}
  #enc .ghost{position:absolute;left:50%;top:7%;height:60%;aspect-ratio:3/4;translate:-50% 0;opacity:0;transition:opacity .9s,filter .9s,left .9s;-webkit-mask:radial-gradient(closest-side,#000 52%,#000a 74%,transparent 98%);mask:radial-gradient(closest-side,#000 52%,#000a 74%,transparent 98%);object-fit:cover;pointer-events:none}
  #enc .ghost.sil{filter:brightness(.12) blur(3px)}#enc .ghost.on{opacity:1;filter:none}#enc .ghost.hit{animation:encHit .4s}#enc .ghost.atk{animation:encAtk .5s}@keyframes encHit{30%{transform:translateX(-9px) scale(.985);filter:brightness(2)}60%{transform:translateX(7px)}}@keyframes encAtk{40%{transform:translateY(26px) scale(1.1)}}
  #enc .where{position:absolute;left:14px;top:12px;padding:6px 13px;border-left:3px solid #e8c478;background:#060a0ea6;font-size:14px;font-weight:700}#enc .pass{position:absolute;right:12px;top:10px;min-height:44px;padding:0 16px;border-radius:22px;border:1px solid #cbb27a88;background:#060a0ea6;font-size:14px}
  #enc .talk{position:absolute;left:10px;right:10px;bottom:12px;min-height:118px;padding:22px 18px 18px;border:1px solid #c9a660;border-radius:18px;background:#0d0b14f0;font-size:16px;line-height:1.65;text-align:left}#enc .talk b.n{position:absolute;left:14px;top:-14px;padding:4px 14px;border-radius:10px;background:linear-gradient(#f3d489,#c69a45);color:#241603;font-size:14px}#enc .talk .go{position:absolute;right:16px;bottom:8px;color:#f0cd83}
  #enc .pick{position:absolute;left:26px;right:26px;bottom:146px;display:grid;gap:9px}#enc .pick button,#enc .wide{min-height:50px;border:0;border-radius:13px;background:#faf0d8f2;color:#231a0c!important;font-size:15.5px;font-weight:800;box-shadow:0 6px 16px #0007;transition:transform .12s;animation:encUp .3s ease both}#enc .pick button small{display:block;font-size:12px;font-weight:500;opacity:.75}#enc button:active{transform:scale(.95)}#enc .pick button[disabled]{opacity:.45}@keyframes encUp{from{opacity:0;transform:translateY(10px)}}
  #enc .foe{position:absolute;left:0;right:0;top:12px;text-align:center;pointer-events:none}#enc .foe small{display:block}#enc .foe h2{font-family:"Noto Serif KR","Noto Serif CJK KR",serif;font-size:23px;text-shadow:0 2px 8px #000}#enc .foe small{font-size:12.5px;color:#e6d3a4}#enc .beads{display:flex;justify-content:center;gap:7px;margin-top:7px}#enc .beads i{position:relative;width:52px;height:13px;border-radius:7px;border:1px solid #d5ae62;background:#0a0d12;overflow:hidden}#enc .beads i.t{width:76px}#enc .beads i:before{content:"";position:absolute;inset:0 auto 0 0;width:var(--w,100%);background:linear-gradient(#f0c46c,#94601f);transition:width .4s}
  #enc .habit{margin:9px 12px 0;padding:8px 12px;border-radius:12px;background:#070b10c4;border:1px solid #5d6b7e88;font-size:13px;line-height:1.5;text-align:center}#enc .habit.known{border-color:#7fc49a}#enc .habit em{font-style:normal;color:#9fe0b7;font-weight:700}#enc .trail{display:inline-flex;gap:4px;margin-left:6px;vertical-align:middle}#enc .trail i{padding:1px 7px;border-radius:8px;background:#2a323d;font-style:normal;font-size:12px}
  #enc .next{position:absolute;left:14px;right:14px;bottom:276px;padding:10px 14px;border-radius:14px;border:1px solid #c98a5a;background:#170c08e0;text-align:center}#enc .next.big{border-color:#ff6a4c;box-shadow:0 0 22px #ff5a3a77}#enc .next b{display:block;font-size:18px}#enc .next span{font-size:13px;color:#e9d9b8}
  #enc .hand{position:absolute;left:8px;right:8px;bottom:72px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;height:168px}#enc .hand button{position:relative;border:1px solid #b9924c;border-radius:11px;overflow:hidden;background:#0b0e13;padding:0;transition:transform .18s,opacity .2s}#enc .hand img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#enc .hand button:after{content:"";position:absolute;inset:45% 0 0;background:linear-gradient(#0000,#000d 62%)}#enc .hand span{position:absolute;z-index:2;left:2px;right:2px;bottom:5px;font-size:12px;line-height:1.3;text-align:center;font-weight:700}#enc .hand span b{display:block;color:#ffd98b;font-size:13px}#enc .hand .hp{position:absolute;z-index:2;left:4px;right:4px;top:4px;height:7px;bottom:auto;border-radius:4px;background:#200c0c;overflow:hidden}#enc .hand .hp i{position:absolute;inset:0 auto 0 0;background:#58b878;transition:width .4s}#enc .hand .hp.low i{background:#d3553f}#enc .hand em{position:absolute;z-index:2;left:4px;top:15px;padding:2px 5px;border-radius:7px;font:800 12px/1.1 system-ui;background:#2d7d4a}#enc .hand em.d{background:#9a2e22}#enc .hand button[disabled]{filter:brightness(.42)}#enc .hand .r{position:absolute;z-index:3;left:0;right:0;top:42%;bottom:auto;font-size:13px}#enc .hand .fly{transform:translateY(-120px) scale(1.12);opacity:.1}
  #enc .block{position:absolute;left:8px;right:8px;bottom:12px;min-height:52px;border-radius:14px;border:1px solid #5d7f92;background:#0f2029;font-size:15px;font-weight:700}#enc .block small{font-weight:400;color:#b9d3df;font-size:12.5px;margin-left:8px}
  #enc .dmg{position:absolute;left:50%;top:30%;translate:-50% 0;font:900 38px/1 "Noto Serif KR",serif;color:#ffe3a0;text-shadow:0 2px 0 #4a2408,0 0 14px #000;animation:encFloat 1.1s ease-out both;pointer-events:none;white-space:nowrap}#enc .dmg.bad{color:#ff8d7a;font-size:28px;top:56%}#enc .dmg.sk{font-size:21px;top:23%;color:#cfe8ff}@keyframes encFloat{0%{opacity:0;transform:translateY(14px) scale(.7)}18%{opacity:1;transform:none}75%{opacity:1}100%{opacity:0;transform:translateY(-26px)}}
  #enc .rite{position:absolute;left:0;right:0;top:18px;text-align:center}#enc .rite h2{font-family:"Noto Serif KR","Noto Serif CJK KR",serif;font-size:24px}#enc .rite p{margin-top:6px;font-size:14px;color:#e8dcbd;line-height:1.5}#enc .jeong{display:inline-flex;gap:5px;margin-top:8px}#enc .jeong i{width:15px;height:15px;border-radius:50%;border:1px solid #f0cd83}#enc .jeong i.on{background:radial-gradient(#fff3c9,#e0a640);box-shadow:0 0 10px #ffcf6b}
  #enc .cloth{position:absolute;left:50%;top:176px;bottom:150px;width:92px;translate:-50% 0;border-radius:8px;background:repeating-linear-gradient(90deg,#0000 0 3px,#0000000a 3px 4px),linear-gradient(90deg,#c9c2b2,#f7f2e6 30%,#efe8d8 70%,#bdb5a4);box-shadow:0 0 40px #0009}#enc .knot{position:absolute;left:50%;width:76px;height:50px;translate:-50% -50%;border:0;border-radius:40%;background:radial-gradient(ellipse at 40% 35%,#fffaf0,#cfc6b2 62%,#968c77);box-shadow:0 5px 12px #0008,inset 0 -6px 10px #0003;touch-action:none}#enc .knot.now{outline:3px solid #ffcf6b;outline-offset:5px;box-shadow:0 0 24px #ffcf6baa}#enc .knot.free{height:8px;box-shadow:none;background:#fff8;pointer-events:none;transition:height .3s}#enc .knot:disabled{opacity:.9}
  #enc .ring{position:absolute;left:50%;top:50%;width:104px;height:104px;translate:-50% -50%;border-radius:50%;pointer-events:none;background:conic-gradient(#ffcf6b var(--p,0%),#0000 0);-webkit-mask:radial-gradient(#0000 61%,#000 63%);mask:radial-gradient(#0000 61%,#000 63%)}#enc .ring.ok{filter:hue-rotate(75deg) brightness(1.2)}
  #enc .word{position:absolute;left:18px;right:18px;bottom:74px;text-align:center;font-family:"Noto Serif KR","Noto Serif CJK KR",serif;font-size:17px;line-height:1.55;min-height:54px}#enc .easy{position:absolute;right:12px;bottom:14px;min-height:44px;padding:0 16px;border-radius:22px;border:1px solid #cbb27a88;background:#0b0e13d9;font-size:13.5px}
  #enc .wash{position:absolute;left:50%;top:112px;width:min(74%,330px);max-height:calc(100% - 320px);aspect-ratio:3/4;translate:-50% 0;border-radius:18px;overflow:hidden;border:1px solid #cbb27a;touch-action:none}#enc .wash img{width:100%;height:100%;object-fit:cover;pointer-events:none}#enc .wash i{position:absolute;inset:0;background:radial-gradient(#1a130c88,#0f0a06f2);opacity:var(--d,1);transition:opacity .2s;pointer-events:none}#enc .waters{position:absolute;left:18px;right:18px;bottom:134px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;font-size:14px}#enc .waters span{padding:11px 0;border-radius:12px;border:1px solid #5d7f92;background:#0d1a21}#enc .waters .on{border-color:#ffcf6b;color:#ffe3a0;font-weight:800}#enc .waters .ok{background:#24513a}
  #enc .road{position:absolute;left:50%;top:190px;bottom:140px;width:128px;translate:-50% 0;border-radius:12px;background:linear-gradient(90deg,#8d8777,#d9d2c1 30%,#cfc7b4 70%,#7d7767);touch-action:none;overflow:hidden}#enc .road:before{content:"";position:absolute;left:0;right:0;bottom:0;height:var(--h,0%);background:linear-gradient(90deg,#e3d2a4,#fff7e2 40%,#f4e5c0);box-shadow:0 0 34px #ffdf9a}#enc .road i{position:absolute;left:50%;bottom:calc(var(--h,0%) - 26px);width:60px;height:60px;translate:-50% 0;border-radius:50%;background:radial-gradient(#fff9e6,#ffcf6b 45%,#0000 70%)}
  #enc .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center;background:radial-gradient(circle at 50% 36%,#7a552066,#07080cf2 66%)}#enc .end img{height:44%;aspect-ratio:3/4;object-fit:cover;border-radius:16px;border:2px solid #f0cd83;box-shadow:0 0 60px #e5a94aaa;animation:encCard .9s ease both}#enc .end.bye img{border-color:#7f8b9a;box-shadow:none;filter:brightness(.6) saturate(.6);animation:none}#enc .end h2{margin-top:18px;font-family:"Noto Serif KR","Noto Serif CJK KR",serif;font-size:25px}#enc .end p{margin:9px 0 18px;font-size:15px;line-height:1.65;color:#eadfc4}#enc .end .wide{width:min(320px,86%)}@keyframes encCard{from{opacity:0;transform:translateY(40px) rotateY(70deg)}}
  #enc .jar{position:absolute;left:50%;top:44%;width:110px;height:150px;translate:-50% -50%;border-radius:46% 46% 42% 42%/30% 30% 60% 60%;background:radial-gradient(circle at 34% 34%,#d9efe2,#6d9c8a 46%,#294a42);box-shadow:0 0 50px #8fe0c466;animation:encUp .5s}#enc .jar:before{content:"";position:absolute;left:34px;top:-26px;width:42px;height:34px;border-radius:10px;background:#4d7a6a}#enc .jar:after{content:"";position:absolute;left:24px;right:24px;top:0;height:9px;border-radius:5px;background:repeating-linear-gradient(60deg,#e8d5a0 0 6px,#a98a4c 6px 11px)}#enc .orb{position:absolute;left:50%;top:26%;width:46px;height:46px;translate:-50% 0;border-radius:50%;background:radial-gradient(#fff6d8,#b28a58 60%,#5a4128);animation:encOrb 1.5s ease-in both}@keyframes encOrb{0%{transform:scale(3);opacity:0}35%{transform:scale(1);opacity:1}100%{transform:translateY(90px) scale(.3);opacity:0}}
  @media (orientation:landscape) and (min-width:900px){#enc .talk,#enc .hand,#enc .block,#enc .next,#enc .habit,#enc .word{left:22%;right:22%}#enc .pick{left:30%;right:30%}}
  @media (max-height:700px){#enc .hand{height:132px}#enc .next{bottom:238px}#enc .ghost{height:52%}}`;
  let root = null, S = null, view = null;
  const mount = () => { if (root) return root; const st = document.createElement('style'); st.textContent = css; document.head.append(st); root = document.createElement('div'); root.id = 'enc'; root.setAttribute('role', 'dialog'); (document.getElementById('game') || document.body).append(root); return root; };
  const sleep = ms => new Promise(r => setTimeout(r, still() ? Math.min(ms, 40) : ms)), $ = s => root.querySelector(s);
  const base = o => { root.innerHTML = `<div class="bg ${still() ? '' : o.motion || ''}" style="background-image:url('${o.bg}')"></div><div class="shade"></div>`; };
  const pick = list => new Promise(res => { let box = $('.pick'); if (!box) { box = document.createElement('div'); box.className = 'pick'; root.append(box); } box.innerHTML = ''; view.choices = list.map(x => x[0]); list.forEach(([v, t, sub, off]) => { const b = document.createElement('button'); b.dataset.pick = v; b.innerHTML = t + (sub ? `<small>${sub}</small>` : ''); b.disabled = !!off; b.onclick = () => { box.remove(); view.choices = null; res(v); }; box.append(b); }); });
  /* 대화창. 누르면 다음으로. wait=false 면 글만 띄우고 바로 돌아온다. */
  const talk = (who, text, wait = true) => { let t = $('.talk'); if (!t) { t = document.createElement('div'); t.className = 'talk'; root.append(t); } t.innerHTML = `${who ? `<b class="n">${who}</b>` : ''}${text}${wait ? '<span class="go">▼</span>' : ''}`; if (!wait) { t.onclick = null; return Promise.resolve(); } view.tap = true; return new Promise(r => { t.onclick = () => { t.onclick = null; view.tap = false; r(); }; }); };

  /* 1. 만남 */
  async function meet(o) {
    view.step = 'meet'; const I = o.intro; base({ bg: I.bg, motion: I.motion });
    root.insertAdjacentHTML('beforeend', `${art(o.card, 'ghost sil')}<div class="where">${I.way}</div><button class="pass" data-pick="pass">지나간다</button>`);
    let passed = false; const pass = new Promise(r => { $('.pass').onclick = () => { passed = true; r('pass'); }; }), g = $('.ghost');
    for (const [text, dark, x] of I.lines) { g.style.opacity = dark; g.style.left = x + '%'; if (await Promise.race([talk('', text), pass]) === 'pass') break; }
    if (passed) return 'pass';
    g.style.left = '50%'; g.style.opacity = ''; g.classList.remove('sil'); g.classList.add('on'); root.classList.add('dark');
    talk(o.card.name, `${o.card.grade} · ${o.card.faction} 속성${o.owned ? ' · 이미 동행한 넋과 같은 이름이다' : ''}`, false);
    const c = await Promise.race([pick([['talk', '말을 건넨다'], ['food', '주먹밥을 건넨다', o.food > 0 ? `가진 것 ${o.food}개 · 정성 한 칸을 먼저 얻는다` : '주먹밥이 없다', !(o.food > 0)], ['pass', '지나간다', '벌은 없다. 다음에 또 만난다']]), pass]);
    if (c === 'pass') return 'pass'; $('.pass').remove(); view.choices = null; $('.pick')?.remove();
    if (c === 'food' && await o.eat?.()) { o.gift = 1; await talk('아인', '먼 길 왔는데, 이거라도 좀 드세요.'); }
    await talk(o.card.name, `${window.HY_CARD_SYSTEM[o.card.id]?.flavor || '아무 말이 없다'}.`); await talk('아인', '…맺힌 게 있구나. 먼저 기운부터 가라앉힐게요.'); return c;
  }

  /* 2. 겨루기 */
  function renderFight(o) {
    const known = !!o.memo.known[o.card.id], m = S.move, lie = C.HABIT[S.opt.habit.key].lie, plain = known || o.card.grade === '잡귀';
    const shown = S.B.miss ? '수를 놓쳤다 · 어떤 카드로도 이긴다' : plain ? `${KIND[m[2]]}${known && lie ? ` (겉으로는 ${KIND[S.shown]})` : ''}` : lie ? `${KIND[S.shown]}처럼 보인다` : [KIND[m[2]], KIND[S.turn % 2 ? NEXT[m[2]] : NEXT[NEXT[m[2]]]]].sort().join(' 또는 ');
    $('.beads').innerHTML = S.knots.map((k, i) => `<i class="${k.max > S.knots[0].max * 1.5 ? 't' : ''}" style="--w:${i < S.k || S.over === 'won' ? 0 : Math.max(0, k.left / k.max * 100)}%"></i>`).join('');
    const h = $('.habit'); h.classList.toggle('known', known); h.innerHTML = known ? `<em>버릇 · ${S.opt.habit.name}</em> ${S.opt.habit.text}` : `버릇을 아직 모른다. 지켜보자 <span class="trail">${view.trail.slice(-6).map(k => `<i>${KIND[k]}</i>`).join('')}</span>`;
    const none = Object.keys(CARD).filter(k => !S.A.some(u => u.kind === k)); if (none.length) h.innerHTML += `<br><span style="color:#ffb59e">${none.map(k => `${CARD[k]} 카드가 없어 ${jo(KIND[k], '을', '를')}`).join(', ')} 꺾지 못한다. 버티며 다음 수를 기다리자</span>`;
    const n = $('.next'), strong = S.strong && !S.B.seal; n.classList.toggle('big', strong); n.innerHTML = `<b>${shown}${strong ? ' · 강수' : ''}</b><span>${S.B.miss ? '틈이 생겼다' : TELL[plain ? m[2] : S.shown] || ''}</span>`;
    view.need = S.B.miss ? null : m[2]; view.turn = S.turn; view.over = S.over;
    root.querySelectorAll('.hand button').forEach(b => { const u = S.A.find(x => x.id === b.dataset.card), ok = C.canPlay(S, u) && !view.busy; b.disabled = !ok; b.classList.remove('fly'); b.querySelector('.hp i').style.width = Math.max(0, u.hp / u.max * 100) + '%'; b.querySelector('.hp').classList.toggle('low', u.hp < u.max * .35); b.querySelector('.r').textContent = !u.up ? '쓰러짐' : u.rest > 0 ? '쉬는 중' : ''; });
    $('.block').disabled = !!view.busy;
  }
  const float = (t, c = '') => { const e = document.createElement('output'); e.className = 'dmg ' + c; e.textContent = t; root.append(e); setTimeout(() => e.remove(), 1200); };
  function fight(o) {
    return new Promise(done => {
      view.step = 'fight'; view.trail = []; view.busy = false; base({ bg: o.bg }); root.classList.add('dark');
      S = C.ghostFight({ region: o.region, party: o.party, id: o.card.id, grade: o.card.grade, faction: o.card.faction, bold: o.bold });
      root.insertAdjacentHTML('beforeend', `${art(o.card, 'ghost on', o.card.name)}<div class="foe"><h2>${o.card.name}</h2><small>${o.card.grade} · ${o.card.faction} 속성${o.bold ? ' · 거칠게 맞섬' : ''}</small><div class="beads"></div><div class="habit"></div></div><div class="next" aria-live="polite"></div><div class="hand">${o.party.map(p => { const u = S.A.find(x => x.id === p.id), a = C.affinity(u.fac, S.B.fac); return `<button data-card="${p.id}" data-kind="${u.kind}" aria-label="${p.name} ${CARD[u.kind]}">${art(p)}<span class="hp"><i></i></span>${a ? `<em class="${a < 0 ? 'd' : ''}">${a > 0 ? '유리' : '불리'}</em>` : ''}<span class="r"></span><span><b>${CARD[u.kind]}</b>${p.name}</span></button>`; }).join('')}</div><button class="block">버티기<small>피해를 크게 줄이고 버릇을 지켜본다</small></button>`);
      const act = async (id, btn) => {
        if (view.busy || S.over) return; view.busy = true; const mv = S.move[2], miss = S.B.miss, before = S.A.map(u => u.hp), R = C.play(S, id); if (!R) { view.busy = false; return; }
        if (!miss) view.trail.push(mv); btn?.classList.add('fly'); await sleep(190); const g = $('.ghost');
        if (R.won) { g.classList.remove('hit'); void g.offsetWidth; g.classList.add('hit'); float(num(R.dealt), ''); const sy = window.HY_CARD_SYSTEM[id], nm = R.used === 'uniq' ? sy?.uq.n : R.used === 'skill' ? sy?.sk.n : ''; if (nm) float(nm, 'sk'); }
        else if (!miss) { g.classList.remove('atk'); void g.offsetWidth; g.classList.add('atk'); const lost = S.A.reduce((n, u, i) => n + Math.max(0, before[i] - u.hp), 0); if (lost) float('−' + num(lost), 'bad'); }
        await sleep(R.untied ? 620 : 420); view.busy = false; renderFight(o);
        if (S.over) { const won = S.over === 'won'; if (won) { o.memo.known[o.card.id] = 1; } else { o.memo.lost[o.card.id] = (o.memo.lost[o.card.id] || 0) + 1; if (o.memo.lost[o.card.id] >= 2) o.memo.known[o.card.id] = 1; } await sleep(420); done(won); }
      };
      root.insertAdjacentHTML('beforeend', '<button class="pass">물러난다</button>'); $('.pass').onclick = () => { if (!view.busy && !S.over) done('leave'); };
      root.querySelectorAll('.hand button').forEach(b => b.onclick = () => act(b.dataset.card, b)); $('.block').onclick = () => act(null, null); renderFight(o);
    });
  }

  /* 3. 봉인 */
  async function seal(o) { view.step = 'seal'; base({ bg: o.bg }); root.classList.add('dark'); root.insertAdjacentHTML('beforeend', '<div class="orb"></div><div class="jar"></div>'); await talk('아인', `가두는 게 아니에요. 씻겨 드릴 때까지만 모실게요.<br><small style="color:#cdbf9c">흙 구슬에 ${jo(o.card.name, '의', '의')} 넋을 옮겨 호리병에 모시고 금줄을 둘렀다.</small>`); }

  const head = (t, d, j) => `<div class="rite"><h2>${t}</h2><p>${d}</p>${j == null ? '' : `<div class="jeong" aria-label="정성 ${j}칸">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= j ? 'on' : ''}"></i>`).join('')}</div>`}</div>`;
  /* 4. 고풀이: 매듭을 누르고 있다가 고리가 찰 때 놓는다 */
  const HOLD = 1150, SOFT = .72, OPEN = .34;
  function knots(o) {
    return new Promise(done => {
      view.step = 'knots'; base({ bg: o.bg }); root.classList.add('dark'); let i = 0, good = 0, t0 = 0, raf = 0; const own = window.HY_CARD_SYSTEM[o.card.id]?.flavor, pool = window.HY_KNOT_WORDS?.[o.card.faction] || [], n0 = Number(o.card.id.slice(1)), words = [own, ...pool.map((_, k) => pool[(k + n0) % pool.length])];
      const jeong = () => Math.min(5, Math.round(good * 5 / 7) + (o.gift || 0));
      root.insertAdjacentHTML('beforeend', `<div class="head"></div><div class="cloth">${Array.from({ length: 7 }, (_, k) => `<button class="knot" style="top:${7 + k * 14.3}%" aria-label="매듭 ${k + 1}"></button>`).join('')}</div><div class="word"></div><button class="easy">대신 풀어 줘 · 정성 2칸</button>`);
      const K = [...root.querySelectorAll('.knot')], paint = () => { $('.head').innerHTML = head('고풀이', '매듭을 꾹 누르고, 고리가 다 찰 때 놓는다. 서두르면 다시 맺힌다.', jeong()); K.forEach((k, n) => { k.classList.toggle('now', n === i); k.classList.toggle('free', n < i); k.disabled = n !== i; }); view.knot = i; view.jeong = jeong(); };
      const stop = () => { cancelAnimationFrame(raf); root.querySelector('.ring')?.remove(); };
      const finish = async j => { stop(); view.busy = true; await sleep(700); view.busy = false; done(j); };
      const up = () => { if (!t0) return; const p = (performance.now() - t0) / HOLD; t0 = 0; stop(); if (p < OPEN) { $('.word').textContent = '너무 서둘렀다. 매듭이 다시 조여든다.'; return; } if (p >= SOFT && p <= 1.18) good++; $('.word').textContent = words[i] ? `“${words[i]}.”` : ''; i++; paint(); if (i === 7) finish(jeong()); };
      K.forEach(k => { const down = e => { e.preventDefault(); if (K.indexOf(k) !== i || t0) return; t0 = performance.now(); k.insertAdjacentHTML('beforeend', '<span class="ring"></span>'); const tick = () => { const p = (performance.now() - t0) / HOLD, r = k.querySelector('.ring'); if (!r || !t0) return; r.style.setProperty('--p', Math.min(100, p * 100) + '%'); r.classList.toggle('ok', p >= SOFT && p <= 1.18); if (p > 1.5) return up(); raf = requestAnimationFrame(tick); }; tick(); }; k.onpointerdown = down; k.onpointerup = up; k.onpointerleave = up; k.onpointercancel = up; k.oncontextmenu = e => e.preventDefault(); });
      $('.easy').onclick = () => { i = 7; paint(); finish(Math.min(5, 2 + (o.gift || 0))); }; paint();
    });
  }
  /* 5. 씻기기: 세 가지 물로 문지른다 */
  function wash(o) {
    return new Promise(done => {
      view.step = 'wash'; base({ bg: o.bg }); root.classList.add('dark'); const W = ['쑥물', '향물', '맑은 물']; let w = 0, d = 0, last = null; const NEED = 620;
      root.insertAdjacentHTML('beforeend', `${head('씻기기', '손끝으로 천천히 문질러 씻긴다.')}<div class="wash">${art(o.card, '', o.card.name)}<i></i></div><div class="waters">${W.map(x => `<span>${x}</span>`).join('')}</div><button class="easy">대신 씻겨 줘</button>`);
      const box = $('.wash'), paint = () => { box.style.setProperty('--d', Math.max(0, 1 - (w + d / NEED) / 3)); root.querySelectorAll('.waters span').forEach((s, k) => { s.className = k < w ? 'ok' : k === w ? 'on' : ''; }); view.water = w; }, end = async () => { w = 3; d = 0; paint(); box.onpointermove = null; await sleep(650); done(); };
      box.onpointerdown = e => { last = [e.clientX, e.clientY]; box.setPointerCapture?.(e.pointerId); }; box.onpointerup = box.onpointercancel = () => { last = null; };
      box.onpointermove = e => { if (!last) return; d += Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; if (d >= NEED) { d = 0; w++; if (w === 3) return end(); } paint(); }; $('.easy').onclick = end; paint();
    });
  }
  /* 6. 길 닦기: 아래에서 위로 민다. 끝까지 닦으면 따라올지 정해진다 */
  function road(o, rate) {
    return new Promise(done => {
      view.step = 'road'; view.rate = rate; base({ bg: o.bg }); root.classList.add('dark'); root.insertAdjacentHTML('beforeend', `${head('길 닦기', o.guarantee ? '하얀 베를 아래에서 위로 민다.<br>첫 씻김이라, 반드시 함께 걷는다.' : `하얀 베를 아래에서 위로 민다.<br>함께 걸을 확률 <b style="color:#ffd98b">${rate}%</b>`, view.jeong)}<div class="road"><i></i></div><button class="easy">대신 닦아 줘</button>`);
      const R = $('.road'); let h = 0, on = false; const set = v => { h = Math.max(h, Math.min(100, v)); R.style.setProperty('--h', h + '%'); }, end = async () => { R.onpointermove = null; set(100); await sleep(700); done(); };
      const mv = e => { if (!on) return; const r = R.getBoundingClientRect(), v = (r.bottom - e.clientY) / r.height * 100; if (v < h + 34) set(v); if (h >= 96) { on = false; end(); } }; R.onpointerdown = e => { on = true; R.setPointerCapture?.(e.pointerId); mv(e); }; R.onpointermove = mv; R.onpointerup = R.onpointercancel = () => { on = false; }; $('.easy').onclick = end;
    });
  }
  const ending = (o, cls, title, text, btn = '계속') => new Promise(r => { view.step = 'end'; base({ bg: o.bg }); root.classList.add('dark'); root.insertAdjacentHTML('beforeend', `<div class="end ${cls}">${art(o.card, '', o.card.name)}<h2>${title}</h2><p>${text}</p><button class="wide" data-pick="end">${btn}</button></div>`); $('.end .wide').onclick = r; });

  async function open(o) {
    mount(); root.className = 'open'; view = { step: 'open', jeong: 0 }; o.memo.known ||= {}; o.memo.tries ||= {}; o.memo.lost ||= {}; o.gift = 0; const close = r => { root.className = ''; root.innerHTML = ''; S = null; view = null; return r; };
    if (o.intro && await meet(o) === 'pass') return close({ won: false, joined: false, skipped: true });
    for (;;) { const f = await fight(o); if (f === true) break; if (f === 'leave') return close({ won: false, joined: false, skipped: false }); const known = o.memo.known[o.card.id]; base({ bg: o.bg }); talk('아인', known ? '이제 버릇이 보여요. 공책에 적어 뒀어요.' : '한 번 더 보면 버릇을 알 것 같아요.', false); view.step = 'lost'; if (await pick([['again', '다시 겨룬다'], ['leave', '물러난다', '잃는 것은 없다']]) === 'leave') return close({ won: false, joined: false, skipped: false }); }
    if (o.raid) return close({ won: true, joined: true, skipped: false });
    await seal(o);
    if (o.owned) { talk('아인', `${jo(o.card.name, '과', '와')}는 이미 함께 걷고 있다. 씻겨 보내면 기록 조각을 더 남긴다.`, false); view.step = 'owned'; if (await pick([['wash', '씻겨 준다', '정성에 따라 조각 +1~3'], ['send', '바로 보내 준다', '조각만 받는다']]) === 'send') return close({ won: true, joined: false, owned: true, extra: 0 }); }
    const jeong = await knots(o); view.jeong = jeong; await wash(o);
    if (o.owned) { const extra = 1 + Math.floor(jeong / 2); await ending(o, '', '맑아졌습니다', `${jo(o.card.name, '이', '가')} 기록 조각 ${extra}개를 더 남기고 길을 떠났습니다.`); return close({ won: true, joined: false, owned: true, extra, jeong }); }
    const tries = o.memo.tries[o.card.id] || 0, rate = o.guarantee ? 100 : rateOf(o.card.grade, jeong, tries); view.jeong = jeong; await road(o, rate);
    const joined = o.guarantee || Math.random() * 100 < rate; if (joined) delete o.memo.tries[o.card.id]; else o.memo.tries[o.card.id] = tries + 1;
    await ending(o, joined ? '' : 'bye', joined ? `${o.card.name}, 함께 걷습니다` : `${jo(o.card.name, '은', '는')} 남기로 했습니다`, joined ? `정성 ${jeong}칸. 카드가 되어 동행합니다.` : `고맙다며 재료와 기록 조각을 건넸습니다.<br>다시 만나면 확률이 ${MISS}% 더 높아집니다.`);
    return close({ won: true, joined, skipped: false, jeong, rate });
  }
  window.HYEncounter = { open, rateOf, view: () => view && { ...view, cards: S ? S.A.map(u => ({ id: u.id, kind: u.kind, ready: C.canPlay(S, u), hp: Math.round(u.hp / u.max * 100) })) : null } };
})();
