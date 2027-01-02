/* 이야기 장: 마당 목록 → 대화·선택 → 탐색 → 겨루기 → 의례 → 이름 부르기 → 보상.
   글과 그림은 assets/ui/chapter-1.js, 겨루기는 encounter-v96.js, 보상 저장은 부모(index.html)가 맡는다. */
(() => {
  'use strict';
  const ITEM = { paper: '한지', water: '정화수', rope: '금줄', food: '주먹밥' };
  const css = `
  #chap,#chap *{box-sizing:border-box;margin:0;padding:0}#chap{position:absolute;inset:0;z-index:300;overflow:hidden;background:#05080c;color:#f6eedd;font-family:"Noto Sans KR","Noto Sans CJK KR",system-ui,sans-serif;word-break:keep-all;user-select:none;-webkit-user-select:none}
  #chap button{font-family:inherit;color:inherit;cursor:pointer;border:0;background:none;touch-action:manipulation}#chap h1,#chap h2{font-family:"Noto Serif KR","Noto Serif CJK KR",serif;font-weight:900;line-height:1.35}
  #chap .bg{position:absolute;inset:0;background:center/cover;animation:chIn .8s ease both}#chap .sh{position:absolute;inset:0;pointer-events:none;background:linear-gradient(#05080c8c,transparent 22%,transparent 52%,#05080cd9 78%,#05080c)}
  @keyframes chIn{from{opacity:0;transform:scale(1.06)}}@keyframes chUp{from{opacity:0;transform:translateY(14px)}}
  #chap .top{position:absolute;z-index:5;left:14px;right:14px;top:calc(10px + env(safe-area-inset-top));display:flex;justify-content:space-between;align-items:center;text-shadow:0 1px 6px #000}#chap .top h1{font-size:21px}#chap .top small{display:block;color:#e8c478;font-size:13px}
  #chap .pill{min-height:44px;padding:0 16px;border-radius:99px;border:1px solid #e8c47877;background:#0b0f14b8;font-size:14px;font-weight:700}
  #chap button:active{transform:scale(.96);filter:brightness(1.18)}
  #chap .who{position:absolute;z-index:2;left:50%;translate:-50% 0;bottom:21%;height:62%;max-width:96%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 14px 22px #000a);animation:chUp .45s ease both}#chap .who.big{height:70%;bottom:18%}
  #chap .who.pic{height:46%;bottom:30%;-webkit-mask:radial-gradient(closest-side,#000 58%,transparent 100%);mask:radial-gradient(closest-side,#000 58%,transparent 100%)}
  #chap .say{position:absolute;z-index:4;left:50%;translate:-50% 0;width:min(680px,calc(100% - 24px));bottom:calc(14px + env(safe-area-inset-bottom));min-height:132px;padding:18px 18px 30px;border-radius:18px;border:1px solid #e8c47888;background:linear-gradient(#101720ee,#090d13f5);box-shadow:0 10px 30px #000a;text-align:left;font-size:17px;line-height:1.65;display:block}
  #chap .say b{position:absolute;top:-15px;left:16px;padding:3px 14px;border-radius:99px;background:linear-gradient(#f3d692,#b9873a);color:#1b1408;font-size:14px}#chap .say i{position:absolute;right:16px;bottom:9px;font-style:normal;font-size:12px;color:#b9ac90}
  #chap .panel{position:absolute;z-index:4;left:50%;translate:-50% 0;width:min(680px,calc(100% - 24px));bottom:calc(14px + env(safe-area-inset-bottom));max-height:72%;overflow:auto;animation:chUp .35s ease both}
  #chap .panel h2{font-size:21px;margin-bottom:10px;text-shadow:0 2px 8px #000}#chap .panel p{font-size:14px;line-height:1.6;color:#e6dcc6;margin-bottom:10px;text-shadow:0 1px 5px #000}
  #chap .opt{display:block;width:100%;min-height:54px;margin-top:9px;padding:10px 16px;border-radius:14px;border:1px solid #e8c47877;background:#0d131be8;font-size:16px;font-weight:700;text-align:left}#chap .opt.done{border-color:#7ff0cf;background:#10302ae8}#chap .opt.no{animation:chNo .35s}@keyframes chNo{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
  #chap .btn{display:block;width:100%;min-height:54px;margin-top:12px;border-radius:27px;background:linear-gradient(#f3d692,#b9873a);color:#1b1408;font-size:17px;font-weight:900;box-shadow:0 6px 16px #0008}
  #chap .spot{position:absolute;z-index:3;width:64px;height:64px;translate:-50% -50%;border-radius:50%;border:2px solid #ffe6a8!important;background:radial-gradient(circle,#ffe6a855,transparent 68%)!important;animation:chPing 1.6s infinite}#chap .spot span{position:absolute;left:50%;top:100%;translate:-50% 4px;white-space:nowrap;font-size:12.5px;font-weight:700;text-shadow:0 1px 5px #000,0 0 3px #000}#chap .spot.done{animation:none;border-color:#7ff0cf!important;opacity:.65}
  @keyframes chPing{0%{box-shadow:0 0 0 0 #ffe6a899}100%{box-shadow:0 0 0 18px #ffe6a800}}
  #chap .sh.clear{background:linear-gradient(#05080c8c,transparent 18%,transparent 88%,#05080c88)}
  #chap .goal{position:absolute;z-index:3;left:14px;right:14px;top:calc(66px + env(safe-area-inset-top));padding:9px 14px;border-radius:12px;background:#0b0f14c4;border-left:3px solid #e8c478;font-size:14px}
  #chap .list{position:absolute;z-index:3;left:50%;translate:-50% 0;width:min(680px,100%);top:calc(74px + env(safe-area-inset-top));bottom:0;overflow-y:auto;padding:6px 14px calc(24px + env(safe-area-inset-bottom))}
  #chap .row{display:flex;gap:12px;align-items:center;width:100%;min-height:70px;margin-bottom:9px;padding:9px 12px;border-radius:15px;border:1px solid #e8c47844;background:#0b1017d9;text-align:left}#chap .row>b{flex:0 0 38px;height:38px;display:grid;place-items:center;border-radius:50%;border:1px solid #e8c478;font-size:15px}#chap .row div{flex:1;min-width:0}#chap .row strong{display:block;font-size:16px}#chap .row small{display:block;margin-top:2px;font-size:12px;color:#c3b79f;line-height:1.45}
  #chap .row.now{border-color:#f3d692;box-shadow:0 0 18px #f3d69255}#chap .row.done>b{background:#2f6d5a;border-color:#7ff0cf}#chap .row.lock{opacity:.45}#chap .row.chest>b{background:#6d4a1c}
  #chap .get{position:absolute;z-index:6;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:#03060ad9}#chap .get>div{width:min(420px,100%);padding:22px 18px;border-radius:20px;border:1px solid #f3d692;background:linear-gradient(#1a2230,#0a0e15);text-align:center;animation:chPop .45s cubic-bezier(.2,1.4,.4,1) both}@keyframes chPop{from{opacity:0;transform:scale(.7)}}
  #chap .get h2{color:#ffe6a8;font-size:22px;margin-bottom:12px}#chap .get ul{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#chap .get li{min-width:88px;padding:10px 8px;border-radius:12px;border:1px solid #e8c47855;background:#0b0f14;font-size:12px;color:#cfc5b0;animation:chUp .35s ease both}#chap .get li b{display:block;margin-top:3px;font-size:17px;color:#fff}#chap .get li.card{width:120px}#chap .get li img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:8px}
  #chap .facts{margin:-3px 0 12px;border-radius:12px;border:1px solid #e8c47833;background:#0b0f14e6;font-size:13px;line-height:1.55}#chap .facts summary{min-height:44px;padding:11px 14px;cursor:pointer;color:#e8c478;font-weight:700}#chap .facts p{padding:0 14px 10px;color:#ded4bd}#chap .facts b{display:inline-block;margin-right:7px;padding:1px 7px;border-radius:99px;font-size:11px;color:#0b0f14;background:#7ff0cf}#chap .facts b.t1{background:#f3d692}#chap .facts b.t2{background:#c9bfe8}
  #chap .promise{margin-bottom:10px;padding:10px 13px;border-radius:12px;background:#0b0f14d9;border-left:3px solid #e8c478;font-size:13px;line-height:1.55}
  #chap .dim{filter:brightness(.55)}
  @media (max-height:700px){#chap .say{font-size:15px;min-height:112px}#chap .who{height:56%}#chap .row{min-height:60px}}
  @media (prefers-reduced-motion:reduce){#chap *{animation:none!important}}`;

  let A = null, root = null, C = null, run = 0, view = 'list';
  const $ = s => root.querySelector(s), esc = t => String(t).replace(/</g, '&lt;');
  const saved = () => A.ctx().chapter || {}, claimed = k => (saved().claimed || []).includes(k), done = s => claimed('ch1.' + s.id);
  const card = id => (A.ctx().cardBook || []).find(c => c.id === id) || (A.ctx().huntBook || []).find(c => c.id === id);
  const img = p => p && new URL(p, document.baseURI).href;
  const stageBg = (p, cls = '') => `<div class="bg ${cls}" style="background-image:url('${img(p)}')"></div><div class="sh"></div>`;
  /* 고증 수첩: 마당마다 무엇이 사실이고 무엇이 지어낸 것인지 */
  const TAG = { '實': '사실', '俗': '전해 옴', '創': '창작' };
  const notebook = s => s.notes?.length ? `<details class="facts"><summary>고증 수첩</summary>${s.notes.map(([t, v]) => `<p><b class="t${'實俗創'.indexOf(t)}">${TAG[t]}</b>${esc(v)}</p>`).join('')}</details>` : '';
  const head = (small, title, back = '목록') => `<div class="top"><div><small>${small}</small><h1>${title}</h1></div><button class="pill" data-back>${back}</button></div>`;
  const wireBack = () => { const b = $('[data-back]'); if (b) b.onclick = () => { run++; list(); }; };
  const tap = sel => new Promise(res => root.querySelectorAll(sel).forEach(b => b.onclick = () => { window.HYSfx?.play('rim', .5); res(b); }));

  /* 말 한 줄씩. bg 위에 말하는 사람을 세운다. 목록으로 나가면 조용히 멈춘다 */
  async function talk(stage, lines, bg) {
    const me = run; view = 'talk';
    for (let i = 0; i < lines.length; i++) {
      const [who, text] = lines[i], pic = C.people[who] || (who && stage.card && card(stage.card.id)?.name === who ? card(stage.card.id).img : '');
      root.innerHTML = `${stageBg(bg || stage.bg)}${head(`${C.no} · ${stage.name}`, C.place)}${pic ? `<img class="who ${who === '갯마리' ? 'big' : C.people[who] ? '' : 'pic'}" alt="" src="${img(pic)}">` : ''}<button class="say" data-next>${who ? `<b>${who}</b>` : ''}${esc(text)}<i>눌러서 계속 ▶</i></button>`;
      wireBack(); await tap('[data-next]'); if (me !== run) return false;
    }
    return true;
  }

  function merge(a = {}, b = {}) { const out = { ...a }; for (const k of ['gold', 'gem']) if (b[k]) out[k] = (out[k] || 0) + b[k]; for (const k of ['items', 'frags']) if (b[k]) { out[k] = { ...out[k] }; for (const [id, n] of Object.entries(b[k])) out[k][id] = (out[k][id] || 0) + n; } if (b.cards) out.cards = [...(out.cards || []), ...b.cards]; return out; }
  /* 보상: 한 번만 받는다. 부모가 저장하고, 여기서는 받은 것으로 바로 표시한다 */
  async function give(key, reward, title) {
    if (claimed(key)) return;
    const owned = A.ctx().obtainedCards || [], chips = [];
    if (reward.gold) chips.push(['돈', `${reward.gold.toLocaleString()}원`]); if (reward.gem) chips.push(['옥', reward.gem]);
    for (const [k, v] of Object.entries(reward.items || {})) chips.push([ITEM[k] || k, `+${v}`]);
    for (const [k, v] of Object.entries(reward.frags || {})) chips.push([`${card(k)?.name || '기록'} 조각`, `+${v}`]);
    const cards = (reward.cards || []).map(id => ({ c: card(id), had: owned.includes(id) }));
    const c = A.ctx(); c.chapter = { ...c.chapter, claimed: [...(c.chapter?.claimed || []), key] }; c.obtainedCards = [...new Set([...owned, ...(reward.cards || [])])];
    A.emit('hy-chapter-reward', { key, reward });
    view = 'reward'; const box = document.createElement('div'); box.className = 'get';
    box.innerHTML = `<div><h2>${title}</h2><ul>${cards.map(x => x.c ? `<li class="card"><img alt="" src="${x.c.img}"><b>${x.c.name}</b>${x.had ? '조각 +10' : '새 그림'}</li>` : '').join('')}${chips.map(([n, v], i) => `<li style="animation-delay:${.12 + i * .08}s">${n}<b>${v}</b></li>`).join('')}</ul><button class="btn" data-ok>받기</button></div>`;
    root.append(box); window.HYSfx?.play('card', .8); await tap('[data-ok]'); box.remove();
  }

  async function search(s, me) {
    const found = new Set(); let bonus = {};
    while (found.size < s.spots.length) {
      view = 'search';
      root.innerHTML = `${stageBg(s.bg).replace('class="sh"', 'class="sh clear"')}${head(`${C.no} · ${s.name}`, C.place)}<div class="goal">${s.goal} · 단서 ${found.size}/${s.spots.length}</div>${s.spots.map(p => `<button class="spot ${found.has(p.id) ? 'done' : ''}" style="left:${p.x}%;top:${p.y}%" data-spot="${p.id}" aria-label="${p.name}"><span>${found.has(p.id) ? '✓ ' : ''}${p.name}</span></button>`).join('')}`;
      wireBack(); const b = await tap('[data-spot]'); if (me !== run) return false;
      const p = s.spots.find(x => x.id === b.dataset.spot); if (found.has(p.id)) continue;
      if (!await talk(s, p.lines)) return false; found.add(p.id); await give(`ch1.${s.id}.${p.id}`, p.reward, `단서 · ${p.name}`); if (me !== run) return false;
    }
    return true;
  }

  async function fight(s, me) {
    const c = s.card.img ? { ...s.card, img: img(s.card.img) } : { ...card(s.card.id), ...s.card };
    for (;;) {
      const r = await window.HYEncounter.open({ card: c, region: 'yeoja', bg: img(s.bg), party: A.party(), memo: A.meta(), raid: true, quiet: true, mode: 'story' }); A.save();
      if (me !== run) return false; if (r?.won) return true;
      view = 'lost'; root.innerHTML = `${stageBg(s.bg, 'dim')}${head(`${C.no} · ${s.name}`, C.place)}<div class="panel"><h2>다시 겨뤄 볼까요?</h2><p>잃는 것은 없습니다. 편성을 바꾸고 와도 됩니다.</p><button class="btn" data-again>다시 겨루기</button><button class="opt" data-party>편성 바꾸기</button></div>`;
      wireBack(); const b = await tap('[data-again],[data-party]'); if (me !== run) return false; if (b.hasAttribute('data-party')) { A.exit('party'); return false; }
    }
  }

  async function rite(s, me) {
    const order = [2, 0, 3, 1]; let at = 0; view = 'rite';
    root.innerHTML = `${stageBg(s.bg)}${head(`${C.no} · ${s.name}`, C.place)}<div class="panel"><h2>${s.goal}</h2><p data-hint>갯마을 당산제의 차례입니다. 먼저 할 일부터 누르세요.</p>${order.map(i => `<button class="opt" data-step="${i}">${s.steps[i]}</button>`).join('')}</div>`;
    wireBack();
    await new Promise(res => root.querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.step); if (b.classList.contains('done')) return;
      if (i !== at) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); $('[data-hint]').textContent = `점순 할머니: ${s.miss}`; return; }
      at++; b.classList.add('done'); b.textContent = `${at}. ${s.steps[i]}`; $('[data-hint]').textContent = at < s.steps.length ? '좋아요. 다음은?' : '길이 열립니다.'; window.HYSfx?.play('gong', .4); if (at === s.steps.length) setTimeout(res, 900);
    }));
    return me === run;
  }

  async function naming(s, me) {
    view = 'name';
    root.innerHTML = `${stageBg(s.bg)}${head(`${C.no} · ${s.name}`, C.place)}<img class="who" alt="" src="${img(C.people[s.who])}" style="opacity:.35;filter:blur(3px);bottom:34%;height:52%"><div class="panel"><h2>${s.q}</h2><p data-hint>지금까지 모은 단서를 떠올려 보세요.</p>${s.options.map((o, i) => `<button class="opt" data-name="${i}">${o.text}</button>`).join('')}</div>`;
    wireBack();
    await new Promise(res => root.querySelectorAll('[data-name]').forEach(b => b.onclick = () => { const o = s.options[b.dataset.name]; if (o.ok) { b.classList.add('done'); window.HYSfx?.play('gong', .8); setTimeout(res, 800); } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); $('[data-hint]').textContent = `아인: ${o.miss}`; } }));
    return me === run;
  }

  /* 길을 가다 잡귀가 무작위로 나타난다. 마당마다 한 번, 처음 지날 때만. 이기면 그 잡귀의 그림을 얻는다 */
  const ROAD_RATE = .7;
  async function ambush(s, me) {
    const key = `ch1.road.${s.id}`, at = C.stages.indexOf(s);
    if (at < 1 || s.boss || s.type === 'name' || done(s) || claimed(key) || Math.random() >= (window.HY_ROAD_RATE ?? ROAD_RATE)) return true;
    const story = C.stages.map(x => x.card?.id), pool = (A.ctx().cardBook || []).filter(c => c.grade === '잡귀' && !story.includes(c.id));
    if (!pool.length) return true;
    const own = A.ctx().obtainedCards || [], fresh = pool.filter(c => !own.includes(c.id)), from = fresh.length ? fresh : pool, g = from[Math.floor(Math.random() * from.length)];
    if (!await talk(s, [['', `가는 길에 잡귀가 불쑥 나타났다. 「${g.name}」`]])) return false;
    if (!await fight({ ...s, name: '길 위의 잡귀', card: { id: g.id, grade: g.grade } }, me)) return false;
    await give(key, { gold: 500, items: { food: 1 }, cards: [g.id] }, `길 위의 잡귀 · ${g.name}`);
    return me === run;
  }

  async function play(s) {
    const me = ++run;
    if (!await ambush(s, me)) return;
    if (!await talk(s, s.lines)) return;
    let extra = {};
    if (s.choice) {
      view = 'choice'; root.innerHTML = `${stageBg(s.bg)}${head(`${C.no} · ${s.name}`, C.place)}<div class="panel"><h2>${s.choice.q}</h2>${s.choice.options.map((o, i) => `<button class="opt" data-opt="${i}">${o.text}</button>`).join('')}</div>`;
      wireBack(); const b = await tap('[data-opt]'); if (me !== run) return; const o = s.choice.options[b.dataset.opt]; extra = o.reward || {}; if (!await talk(s, o.lines)) return;
    }
    if (s.type === 'search' && !await search(s, me)) return;
    if (s.type === 'fight' && !await fight(s, me)) return;
    if (s.type === 'rite' && !await rite(s, me)) return;
    if (s.type === 'name' && !await naming(s, me)) return;
    if (s.after && !await talk(s, s.after)) return;
    if (s.ending && !await talk(s, s.ending.lines, s.ending.bg)) return;
    const first = !done(s);
    if (first) await give('ch1.' + s.id, merge(s.reward, extra), s.ending ? '1장을 마쳤습니다' : `${s.name} 완료`);
    if (me !== run) return;
    if (first && C.chest.after === s.id) await give('ch1.chest', C.chest.reward, C.chest.name);
    if (me === run) list(s.ending ? C.next : '');
  }

  function list(note = '') {
    view = 'list'; const L = C.stages, n = L.filter(done).length, now = L.findIndex(s => !done(s));
    const line = r => [r.cards?.length ? `그림 ${r.cards.map(id => card(id)?.name || '').join('·')}` : '', r.gold ? `${r.gold.toLocaleString()}원` : '', r.gem ? `옥 ${r.gem}` : ''].filter(Boolean).join(' · ') || Object.entries(r.items || {}).map(([k, v]) => `${ITEM[k]} ${v}`).join(' · ');
    root.innerHTML = `<div class="bg dim" style="background-image:url('${img(C.cover)}')"></div><div class="sh"></div>${head(`${C.no} · ${C.place} · ${n}/${L.length}`, C.title, '메인')}<div class="list">${C.promise && !note ? `<p class="promise">${C.promise}</p>` : ''}${note ? `<div class="row chest"><b>▶</b><div><strong>다음 이야기</strong><small>${note} (준비 중)</small></div></div>` : ''}${L.map((s, i) => { const d = done(s), lock = !d && i !== now; return `<button class="row ${d ? 'done' : lock ? 'lock' : 'now'}" data-stage="${s.id}" ${lock ? 'disabled' : ''}><b>${d ? '✓' : i + 1}</b><div><strong>${s.name}${s.boss ? ' · 보스' : ''}</strong><small>${d ? '다시 보기' : '보상 ' + line(s.reward)}</small></div></button>${d || i === now ? notebook(s) : ''}${C.chest.after === s.id ? `<div class="row chest ${claimed('ch1.chest') ? 'done' : ''}"><b>${claimed('ch1.chest') ? '✓' : '★'}</b><div><strong>${C.chest.name}</strong><small>${line(C.chest.reward)}</small></div></div>` : ''}`; }).join('')}</div>`;
    const back = $('[data-back]'); back.onclick = () => { run++; A.exit('home'); };
    root.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => { window.HYSfx?.play('rim', .5); play(L.find(s => s.id === b.dataset.stage)); });
    const cur = $('.row.now'); if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  window.HYChapter = {
    back() { if (view === 'list' || !root?.innerHTML) return false; run++; list(); return true; },
    start(api) { A = api; C = window.HY_CHAPTERS.ch1; const st = document.createElement('style'); st.textContent = css; document.head.append(st); root = document.createElement('div'); root.id = 'chap'; A.game.dataset.phase = 'chapter'; A.game.append(root); this.ready(); },
    ready() { if (root && !root.innerHTML && (A.ctx().cardBook || []).length) list(); }, view: () => view
  };
})();
