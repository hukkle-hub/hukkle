/* 카드 키우기: 강화(정성) · 진화(별) · 현현(7성). 수치 계산은 card-combat.js(HYCombat.grow), 저장과 조건은 index.html 이 맡고 여기서는 화면과 연출만 한다.
   바꿔 끼울 것은 모두 아래 HY_GROW 에 있다. fx: ember 불티 · thread 금실이 감김 · steam 김 */
window.HY_GROW = {
  perStar: 3,        // 별 하나에 올릴 수 있는 정성
  each: 10,          // 한 능력에 올릴 수 있는 정성
  keep: .1,          // 재료가 그대로 남을 확률
  qty: n => 1 + Math.floor(n / 6),
  gold: n => (n + 1) * 300,
  undoGold: 2000,
  /* 실패하면 재료와 돈만 사라지고 카드·별·정성은 그대로다. 실패할 때마다 add 만큼 오르고, 성공하면 처음 확률로 돌아온다 */
  rate: { enhance: n => Math.max(.6, 1 - n * .025), evolve: { 2: 1, 3: .9, 4: .8, 5: .7, 6: .6 }, add: { enhance: .1, evolve: .15 }, lose: .5 }, // lose: 진화에 실패할 때 사라지는 조각의 비율
  offerings: [
    { id: 'paper', stat: 0, name: '지전', label: '공격', act: '지전을 태운다', img: 'assets/items/paper.webp', from: '던전 어디서나 얻고, 상점에서도 삽니다', fx: 'ember' },
    { id: 'rope', stat: 1, name: '금줄', label: '방어', act: '금줄을 두른다', img: 'assets/items/rope.webp', from: '녹동항 던전에서 얻고, 상점에서도 삽니다', fx: 'thread' },
    { id: 'food', stat: 2, name: '주먹밥', label: '체력', act: '밥을 올린다', img: 'assets/items/food.webp', from: '거금도 던전에서 얻고, 상점에서도 삽니다', fx: 'steam' }
  ],
  tint: { 물: '#7cc4ff', 당: '#ffc766', 저승: '#ff7d8c' }
};
(() => {
  'use strict';
  const G = window.HY_GROW, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, wait = t => new Promise(r => setTimeout(r, still() ? Math.min(t, 120) : t));
  const num = n => Math.round(n).toLocaleString(), buzz = p => { try { navigator.vibrate?.(p); } catch {} };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c % 28 ? a : b); };
  const I = { back: '<svg viewBox="0 0 24 24"><path d="M20 12H4M10 5l-7 7 7 7"/></svg>', home: '<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5M6 10v10h4.500v-6h3v6H18V10"/></svg>', undo: '<svg viewBox="0 0 24 24"><path d="M4 9h10a5.5 5.5 0 0 1 0 11H8M8 4 3 9l5 5"/></svg>', arrow: '<svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg>' };
  let K, el, fx, at = { id: null, tab: 'enhance', pick: 0, back: null, busy: false };

  /* 화면 앞에 그리는 작은 효과. 밝게 더해지는 점과 줄만 쓴다 */
  class Fx {
    constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.p = []; this.rings = []; this.on = false; }
    size() { const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.c.setTransform(d, 0, 0, d, 0, 0); }
    go() { if (this.on) return; if (still()) { this.p = []; this.rings = []; return; } this.on = true; let last = performance.now(); const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; this.draw(dt); if (this.p.length || this.rings.length) requestAnimationFrame(step); else { this.on = false; this.c.clearRect(0, 0, this.w, this.h); } }; requestAnimationFrame(step); }
    add(o) { this.p.push({ t: 0, vx: 0, vy: 0, g: 0, sway: 0, life: 1, r: 2, col: '255,190,110', ...o }); }
    draw(dt) {
      const c = this.c; c.clearRect(0, 0, this.w, this.h); c.globalCompositeOperation = 'lighter';
      this.p = this.p.filter(q => (q.t += dt) < q.life);
      for (const q of this.p) {
        if (q.t < 0) continue; const k = q.t / q.life;
        if (q.to) { const e = k * k * k; q.x = q.x0 + (q.to[0] - q.x0) * e + Math.sin(k * 7 + q.sway) * 22 * (1 - k); q.y = q.y0 + (q.to[1] - q.y0) * e; }
        else { q.vy += q.g * dt; q.x += (q.vx + Math.sin(q.t * 3 + q.sway) * 14) * dt; q.y += q.vy * dt; }
        const a = Math.sin(Math.PI * Math.min(1, k * 1.15 + .04)) * (q.a || 1), r = q.r * (q.grow ? 1 + k * q.grow : 1), s = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 3);
        s.addColorStop(0, `rgba(${q.soft ? q.col : '255,250,235'},${Math.max(0, a)})`); s.addColorStop(.28, `rgba(${q.col},${Math.max(0, a * .75)})`); s.addColorStop(1, `rgba(${q.col},0)`); c.fillStyle = s; c.fillRect(q.x - r * 3, q.y - r * 3, r * 6, r * 6);
      }
      this.rings = this.rings.filter(r => (r.t += dt) < r.life); c.lineCap = 'round';
      for (const r of this.rings) { /* 금실 한 가닥이 아래에서 위로 그림을 감아 오르고, 끝에서 조여들며 가루가 된다 */
        const k = Math.max(0, r.t / r.life), e = 1 - (1 - Math.min(1, k * 1.25)) ** 2.4, head = e * 1.04, tail = Math.max(0, (k - .34) / .66) ** 1.5 * 1.04, fade = k > .82 ? (1 - k) / .18 : 1, pull = 1 - .2 * Math.max(0, k - .45), N = 260;
        const at = (q, off) => { const u = r.o + q * r.turn * 6.283, wid = this.w * (.3 + .15 * Math.sin(q * 3.1)) * pull, z = Math.sin(u), tw = Math.sin(q * 210 + off * 3.1416) * 2.7; return [this.w / 2 + Math.cos(u) * wid, this.h * (.505 - q * .42) + z * wid * .2 + tw, z]; };
        for (const [w, col, al, two] of [[13, '255,170,66', .085, 0], [5, '255,190,96', .2, 0], [1.9, '246,190,96', .95, 1], [.8, '255,251,236', 1, 1]]) for (let off = 0; off <= two; off++) {
          let P = at(tail, off); for (let i = 1; i <= N; i++) { const q = tail + (head - tail) * i / N, Q = at(q, off); if (q > 1) break; const z = (Q[2] + 1) / 2, t = Math.sin(Math.PI * Math.min(1, i / N * .97 + .03)) ** .55; c.strokeStyle = `rgba(${col},${al * fade * t * (.16 + .84 * z)})`; c.lineWidth = w * (.45 + .55 * z); c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(Q[0], Q[1]); c.stroke(); P = Q; }
        }
        if (head < 1) { const H = at(Math.min(1, head), 0), g = c.createRadialGradient(H[0], H[1], 0, H[0], H[1], 26); g.addColorStop(0, 'rgba(255,250,230,.95)'); g.addColorStop(.18, 'rgba(255,214,130,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(H[0] - 26, H[1] - 26, 52, 52); this.add({ x: H[0], y: H[1], vx: (Math.random() - .5) * 30, vy: 14 + Math.random() * 30, r: .7 + Math.random() * 1.3, life: .8 + Math.random() * .7, col: '255,206,122' }); }
        if (tail > 0 && k < .9) { const T = at(tail, 0); for (let i = 0; i < 2; i++) this.add({ x: T[0] + (Math.random() - .5) * 8, y: T[1], vx: (Math.random() - .5) * 26, vy: -10 - Math.random() * 34, r: .6 + Math.random() * 1.4, life: .7 + Math.random() * .8, col: '255,214,140' }); }
      }
      c.globalAlpha = 1;
    }
    ember(n = 46) { for (let i = 0; i < n; i++) this.add({ x: this.w * (.12 + Math.random() * .76), y: this.h * (.62 + Math.random() * .1), vy: -70 - Math.random() * 190, vx: (Math.random() - .5) * 40, sway: Math.random() * 6, r: 1.2 + Math.random() * 2.6, t: -Math.random() * .5, life: 1 + Math.random() * .9, col: Math.random() < .5 ? '255,140,60' : '255,196,110' }); this.go(); }
    thread() { this.rings.push({ t: 0, life: 2.3, o: 2.2, turn: 2.8 }); this.go(); }
    steam(n = 34) { for (let i = 0; i < n; i++) this.add({ x: this.w * (.06 + Math.random() * .88), y: this.h * (.56 + Math.random() * .08), vy: -60 - Math.random() * 150, sway: Math.random() * 6, r: 16 + Math.random() * 20, grow: 1.6, a: .045, soft: 1, t: -Math.random() * .8, life: 1.5 + Math.random() * .8, col: '255,240,214' }); for (let i = 0; i < 26; i++) this.add({ x: this.w * (.08 + Math.random() * .84), y: this.h * .62, vy: -90 - Math.random() * 130, sway: Math.random() * 6, r: 1.6, t: -Math.random() * .6, life: 1.4, col: '255,226,160' }); this.go(); }
    gather(col, n = 90) { const to = [this.w / 2, this.h * .4]; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, d = this.h * (.34 + Math.random() * .3); this.add({ x0: to[0] + Math.cos(a) * d * .72, y0: to[1] + Math.sin(a) * d, x: -99, y: -99, to, sway: Math.random() * 6, r: 1.3 + Math.random() * 2.2, t: -Math.random() * .7, life: .9 + Math.random() * .4, col }); } this.go(); }
    burst(col, n = 110, y = .4) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 420; this.add({ x: this.w / 2, y: this.h * y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90, sway: Math.random() * 6, r: 1.2 + Math.random() * 3, life: .8 + Math.random() * 1.1, col }); } this.go(); }
  }

  const upOf = c => { const u = K.state.cardUp?.[c.id]; return [0, 1, 2].map(i => Math.max(0, Math.min(G.each, Number(u?.[i]) || 0))); };
  const sum = u => u[0] + u[1] + u[2], capOf = c => K.stage(c) * G.perStar, have = id => Number(K.state.itemQty?.[id] || 0);
  const rgb = c => { const h = G.tint[c.faction] || '#ffd58a'; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); };
  const failOf = c => K.state.growFail?.[c.id] || [0, 0], setFail = (c, i, n) => { const f = [...failOf(c)]; f[i] = n; K.state.growFail = { ...(K.state.growFail || {}), [c.id]: f }; };
  /* 지역·고유·희귀·레어 재료 (assets/ui/materials.js) */
  const needs = (c, kind, n) => window.HY_MAT.need(c, K.regionOf(c), kind, n), short = list => list.find(m => have(m.id) < m.qty);
  const spend = (list, each = m => m.qty) => { K.state.itemQty = K.state.itemQty || {}; for (const m of list) K.state.itemQty[m.id] = Math.max(0, have(m.id) - each(m)); };
  const matRows = list => `<div class="gw-mats">${list.map(m => `<div class="${have(m.id) < m.qty ? 'no' : ''}"><span>${m.name}</span><b>${num(have(m.id))} / ${m.qty}</b></div>`).join('')}</div>`;
  const rateE = c => Math.min(1, G.rate.enhance(sum(upOf(c))) + failOf(c)[0] * G.rate.add.enhance), rateV = (c, nx) => Math.min(1, G.rate.evolve[nx] + failOf(c)[1] * G.rate.add.evolve), pc = r => Math.round(r * 100) + '%';
  const inScroll = c => window.HYScroll.has(c) && (at.pre || !K.final(c)), sc = () => el.querySelector('.gw-art .sc'), Sc = () => window.HYScroll;
  const chance = (r, f) => `<em class="gw-rate${r < 1 ? '' : ' sure'}">성공 ${pc(r)}${f && r < 1 ? ' ▲' : ''}</em>`;
  const stars = (n, k = 0) => `<div class="gw-stars" aria-label="${n}성">${(n > 6 ? [1, 2, 3, 4, 5, 6, 7] : [1, 2, 3, 4, 5, 6]).map(i => `<i class="${i <= n ? 'on' : ''}${i === k ? ' new' : ''}">★</i>`).join('')}</div>`;

  const cls = c => 'open ' + at.tab + (inScroll(c) ? ' scr g' + (window.HY_SCROLL.grade[c.grade] || 1) : '');
  function frame(c) {
    el.style.setProperty('--t', G.tint[c.faction] || '#ffd58a'); el.className = cls(c);
    el.innerHTML = `<div class="gw-art">${inScroll(c) ? `<img class="gw-wall" src="${c.img}" alt="">` + Sc().html(c) : `<img src="${c.img}" alt="${c.name}">`}</div><div class="gw-veil"></div><canvas class="gw-fx"></canvas>
    <header><button data-g="back" aria-label="카드로 돌아가기">${I.back}</button><button data-g="home" aria-label="메인으로">${I.home}</button></header>
    <div class="gw-name"><b>${c.name.replace(/\(.*?\)/g, '')}</b><div class="gw-starbox"></div></div><div class="gw-sheet"><div class="gw-grab" aria-hidden="true"></div><nav><button data-tab="enhance">강화</button><button data-tab="evolve">진화</button></nav><section class="gw-panel"></section></div>`; grab(el.querySelector('.gw-sheet'));
    fx = new Fx(el.querySelector('.gw-fx')); fx.size();
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (at.busy) return; at.tab = b.dataset.tab; paint(); });
    el.querySelector('[data-g="back"]').onclick = () => { if (!at.busy) close(); };
    el.querySelector('[data-g="home"]').onclick = () => { if (at.busy) return; shut(); K.route('home'); };
  }
  /* 판의 위쪽을 잡고 아래로 끌면 닫힌다 */
  function grab(sheet) {
    let y0 = null, dy = 0; const end = () => { if (y0 === null) return; y0 = null; sheet.style.transition = ''; if (dy > 80) return close(); sheet.style.transform = ''; };
    sheet.addEventListener('pointerdown', e => { if (at.busy || e.clientY - sheet.getBoundingClientRect().top > 64 || e.target.closest('nav button')) return; y0 = e.clientY; dy = 0; sheet.setPointerCapture(e.pointerId); sheet.style.transition = 'none'; });
    sheet.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; }); sheet.addEventListener('pointerup', end); sheet.addEventListener('pointercancel', end);
  }
  function paint() {
    const c = K.cards.find(x => x.id === at.id); if (!c) return;
    el.className = cls(c); el.querySelectorAll('[data-tab]').forEach(b => { b.classList.toggle('on', b.dataset.tab === at.tab); b.setAttribute('aria-pressed', b.dataset.tab === at.tab); });
    el.querySelector('.gw-starbox').innerHTML = stars(K.final(c) ? 7 : K.stage(c)) + (K.final(c) ? '<em>✦ 현현</em>' : ''); (at.tab === 'enhance' ? enhance : K.stage(c) < 6 ? evolve : manifest)(c, el.querySelector('.gw-panel'));
  }

  /* ── 강화 ── */
  function enhance(c, box) {
    const st = K.stage(c), base = K.stat(c, st), u = upOf(c), n = sum(u), cap = capOf(c), full = n >= cap, now = K.C.grow(base, u), o = G.offerings[at.pick], q = G.qty(n), gold = G.gold(n), stuck = u[o.stat] >= G.each;
    const mats = needs(c, 'enhance', n), miss1 = short(mats), lack = have(o.id) < q || !!miss1, poor = K.state.gold < gold, rt = rateE(c), fl = failOf(c)[0];
    box.innerHTML = `<div class="gw-head"><h3>정성 <b>${n}</b> / ${cap}</h3><span>${st < 6 ? `별이 오를 때마다 ${G.perStar}번 더` : '끝까지 자란 카드'}</span>${n ? `<button data-g="undo">${I.undo}되돌리기</button>` : ''}</div>
    <div class="gw-offers">${G.offerings.map((f, i) => { const a = u[f.stat], nx = [...u]; nx[f.stat]++; const to = K.C.grow(base, nx)[f.stat], max = a >= G.each; return `<button data-o="${i}" class="${i === at.pick ? 'on' : ''}" aria-pressed="${i === at.pick}"><img src="${f.img}" alt=""><b>${f.label}</b><strong>${num(now[f.stat])}</strong><small>${full || max ? (max ? '끝까지 올림' : '&nbsp;') : `▲ ${num(to - now[f.stat])}`}</small><span class="gw-pips">${Array.from({ length: G.each }, (_, k) => `<i class="${k < a ? 'on' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div>
    ${!full && !stuck ? matRows(mats) : ''}
    <p class="gw-note">${full ? (st < 6 ? '이 별에서 올릴 수 있는 정성을 모두 올렸습니다.' : '더 올릴 정성이 없습니다. 되돌려 다르게 나눌 수 있습니다.') : stuck ? `${jo(o.label, '은', '는')} 끝까지 올렸습니다. 다른 정성을 고르세요.` : have(o.id) < q ? `${jo(o.name, '은', '는')} ${o.from}.` : miss1 ? `${jo(miss1.name, '은', '는')} ${miss1.how}.` : rt < 1 ? `실패해도 카드는 그대로, 다음 확률은 ${G.rate.add.enhance * 100}% 오릅니다.` : `정성이 통하면(${G.keep * 100}%) 재료가 그대로 남습니다.`}</p>
    <button class="gw-go" data-g="${full && st < 6 ? 'toEvo' : 'offer'}" ${full && st >= 6 || stuck && !full ? 'disabled' : ''}>${full && st < 6 ? `<b>진화하러 가기</b>` : full ? '<b>정성을 모두 올렸습니다</b>' : `<b>${o.act}${chance(rt, fl)}</b><span><i class="${have(o.id) < q ? 'no' : ''}">${o.name} ${q} <small>(${num(have(o.id))})</small></i><i class="${poor ? 'no' : ''}">${num(gold)}원</i></span>`}</button>`;
    box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (at.busy) return; at.pick = +b.dataset.o; paint(); });
    const go = box.querySelector('.gw-go'); go.onclick = () => go.dataset.g === 'toEvo' ? (at.tab = 'evolve', paint()) : offer(c);
    const un = box.querySelector('[data-g="undo"]'); if (un) un.onclick = () => undo(c, un);
  }
  async function offer(c) {
    if (at.busy) return; const o = G.offerings[at.pick], u = upOf(c), n = sum(u), q = G.qty(n), gold = G.gold(n);
    if (n >= capOf(c) || u[o.stat] >= G.each) return;
    if (have(o.id) < q) return K.toast(`${jo(o.name, '이', '가')} 모자랍니다. ${o.from}.`);
    if (K.state.gold < gold) return K.toast('돈이 모자랍니다.');
    const mats = needs(c, 'enhance', n), m1 = short(mats); if (m1) return K.toast(`${jo(m1.name, '이', '가')} 모자랍니다. ${m1.how}.`);
    at.busy = true; const ok = Math.random() < rateE(c), lucky = ok && Math.random() < G.keep; if (!ok) { spend(mats); return miss(c, o, q, gold); } setFail(c, 0, 0); if (!lucky) spend(mats); if (!lucky) K.state.itemQty[o.id] = have(o.id) - q; K.state.gold -= gold; u[o.stat]++; K.state.cardUp = { ...(K.state.cardUp || {}), [c.id]: u };
    const sp = K.state.cardUpSpent = K.state.cardUpSpent || {}, s = sp[c.id] = sp[c.id] || {}; if (!lucky) { s[o.id] = (s[o.id] || 0) + q; for (const m of mats) s[m.id] = (s[m.id] || 0) + m.qty; } K.save(); K.money();
    buzz(18); fx[o.fx](); if (sc()) Sc().soak(sc(), c); el.classList.remove('glow'); void el.offsetWidth; el.classList.add('glow');
    const from = el.querySelectorAll('.gw-offers strong')[at.pick], a = +from.textContent.replace(/,/g, ''), b = K.C.grow(K.stat(c, K.stage(c)), u)[o.stat]; from.parentElement.classList.add('hit');
    if (!still()) { const t0 = performance.now(); await new Promise(r => { const f = t => { const k = Math.min(1, (t - t0) / 520); from.textContent = num(a + (b - a) * (1 - (1 - k) ** 3)); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); await wait(180); }
    if (lucky) { say('정성이 통했다', `${jo(o.name, '이', '가')} 그대로 남았습니다`); buzz([20, 40, 30]); }
    at.busy = false; paint();
  }
  /* 실패: 불이 두루마리로 옮겨붙었다가 잡힌다. 사라지는 것은 재료와 돈뿐이다 */
  async function miss(c, o, q, gold) {
    K.state.itemQty[o.id] = have(o.id) - q; K.state.gold -= gold; const n = failOf(c)[0] + 1; setFail(c, 0, n); K.save(); K.money(); buzz([40, 30, 40]);
    const tell = () => { say('불길을 잡았다', `그림은 무사합니다. ${jo(o.name, '과', '와')} 돈만 사라졌습니다`); fx.steam(16); };
    if (sc()) { fx.ember(30); await Sc().burn(sc(), c, .36, tell); } else { fx.ember(70); el.classList.add('scorch'); await wait(700); tell(); await wait(500); el.classList.remove('scorch'); }
    at.busy = false; paint();
  }
  function say(t, s) { const d = document.createElement('div'); d.className = 'gw-say'; d.innerHTML = `<b>${t}</b><span>${s}</span>`; el.append(d); setTimeout(() => d.remove(), 1700); }
  function undo(c, b) {
    const s = K.state.cardUpSpent?.[c.id] || {}, back = Object.entries(s).map(([id, n]) => `${G.offerings.find(o => o.id === id)?.name || window.HY_MAT.label(id)} ${n}`).join(', ');
    if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add('sure'); b.innerHTML = `${num(G.undoGold)}원 쓰고 되돌리기`; el.querySelector('.gw-note').textContent = `올린 정성을 모두 거두고 재료를 돌려받습니다${back ? ` (${back})` : ''}. 쓴 돈은 돌아오지 않습니다.`; return; }
    if (K.state.gold < G.undoGold) return K.toast('돈이 모자랍니다.');
    K.state.gold -= G.undoGold; for (const id in s) K.state.itemQty[id] = have(id) + s[id]; delete K.state.cardUp[c.id]; if (K.state.cardUpSpent) delete K.state.cardUpSpent[c.id]; K.save(); K.money(); K.toast('정성을 거두고 재료를 돌려받았습니다.'); paint();
  }

  /* ── 진화 ── */
  const opens = (c, n) => { const x = c.sys; return n === 2 ? ['특성이 열립니다', x.trait[0], x.trait[1]] : n === 3 ? ['스킬이 강해집니다', x.skill[0], x.skill[3]] : n === 4 ? ['리더 효과가 열립니다', x.leader[0], x.leader[1]] : n === 5 ? ['고유 스킬이 열립니다', x.uniq[0], x.uniq[2]] : ['고유 스킬이 완성됩니다', x.uniq[0], x.uniq[3]]; };
  function evolve(c, box) {
    const st = K.stage(c), nx = st + 1, u = upOf(c), a = K.C.grow(K.stat(c, st), u), b = K.C.grow(K.stat(c, nx), u), cost = K.cost[nx], f = Number(K.state.cardFragments?.[c.id] || 0), mats = needs(c, 'evolve', nx), m1 = short(mats), ok = f >= cost && !m1, rt = rateV(c, nx), own = window.HY_MAT.ownId(c.id), trade = window.HY_MAT.trade, canTrade = m1?.id === own && f >= cost + trade, [k, name, text] = opens(c, nx);
    box.innerHTML = `<div class="gw-head"><h3><b>${st}</b>성 ${I.arrow} <b>${nx}</b>성</h3><span>정성 자리 +${G.perStar}</span></div>
    <div class="gw-comp">${['공격', '방어', '체력', '속도'].map((t, i) => `<div><span>${t}</span><em>${num(a[i])}</em>${I.arrow}<b>${num(b[i])}</b></div>`).join('')}</div>
    <div class="gw-open"><small>${k}</small><b>${name}</b><p>${[].concat(text).join('<br>')}</p></div>
    <div class="gw-frag"><span>기록 조각</span><i><u style="width:${Math.min(100, f / cost * 100)}%"></u></i><b>${f} / ${cost}</b></div>
    ${matRows(mats)}${canTrade ? `<button class="gw-trade" data-g="trade">남는 조각 ${trade}개 → ${window.HY_MAT.ownName(c.id)} 1개</button>` : ''}
    <button class="gw-go ${ok ? '' : 'want'}" data-g="evo">${ok ? `<b>${nx}성으로 진화${chance(rt, failOf(c)[1])}</b>${rt < 1 ? `<span><i>실패하면 조각 ${Math.ceil(cost * G.rate.lose)}개와 지역 재료 절반이 사라지고 별은 그대로입니다</i></span>` : ''}` : `<b>${f < cost ? '조각' : '재료'} 모으러 가기</b><span><i>${f < cost ? `${K.where(c)} 던전에서 만나 공수를 들어 주면 많이 남깁니다` : `${m1.name}: ${m1.how}`}</i></span>`}</button>`;
    box.querySelector('.gw-go').onclick = () => ok ? doEvolve(c, nx, cost) : (shut(), K.route('map'));
    const tr = box.querySelector('[data-g="trade"]'); if (tr) tr.onclick = () => { if (at.busy || Number(K.state.cardFragments[c.id] || 0) < cost + trade) return; K.state.cardFragments[c.id] -= trade; K.state.itemQty = { ...K.state.itemQty, [own]: have(own) + 1 }; K.save(); buzz(15); paint(); };
  }
  async function doEvolve(c, nx, cost) {
    if (at.busy) return; const mats = needs(c, 'evolve', nx); if (short(mats)) return; at.busy = true;
    if (Math.random() >= rateV(c, nx)) {
      spend(mats, m => m.lose ? Math.ceil(m.qty * G.rate.lose) : 0);
      const lost = Math.ceil(cost * G.rate.lose); K.state.cardFragments[c.id] -= lost; setFail(c, 1, failOf(c)[1] + 1); K.save(); const next = rateV(c, nx);
      el.classList.add('rite'); buzz(20); await wait(350); fx.gather(rgb(c)); await wait(1300); buzz([60, 40, 60]); fx.ember(80); const tell = () => { say('다시 배접하였다', `그림은 무사합니다. 조각 ${lost}개가 탔습니다<br>다음 확률 ${pc(next)}`); fx.steam(26); };
      if (sc()) await Sc().burn(sc(), c, .62, tell); else { el.classList.add('scorch'); await wait(900); tell(); await wait(600); el.classList.remove('scorch'); } await wait(700); el.classList.remove('rite'); at.busy = false; return paint();
    }
    setFail(c, 1, 0); spend(mats); K.state.cardFragments[c.id] -= cost; K.state.cardStages[c.id] = nx; K.state.cardViewStage = nx; K.save();
    const [k, name, text] = opens(c, nx), col = rgb(c); el.classList.add('rite'); buzz(20); await wait(350); fx.gather(col); await wait(1450);
    sc() ? Sc().soak(sc(), c, 1700) : flash(); fx.burst(col); buzz([30, 30, 60]); el.querySelector('.gw-starbox').innerHTML = stars(nx, nx); el.classList.add('born'); await wait(900);
    const d = document.createElement('div'); d.className = 'gw-done'; d.innerHTML = `<h2>${nx}성</h2><small>${k}</small><b>${name}</b><p>${[].concat(text).join('<br>')}</p><i>눌러서 계속</i>`; el.append(d);
    await new Promise(r => d.onclick = r); d.remove(); el.classList.remove('rite', 'born'); at.busy = false; paint();
  }
  function flash() { const f = document.createElement('div'); f.className = 'gw-flash'; el.append(f); setTimeout(() => f.remove(), 900); }

  /* ── 현현 ── */
  function manifest(c, box) {
    const m = K.manifestCost(c), pend = K.state.finalPending?.[c.id], S = m.need, now = K.final(c) ? K.finalSkills(c) : [], pct = Math.round((K.C.T.MAN - 1) * 100);
    const slot = i => { const t = now[i]; return t ? `<div class="${t.hidden ? 'hid' : t.rare ? 'rare' : ''}"><small>${t.grade}</small><b>${t.name}</b><p>${t.desc}</p></div>` : `<div class="shut"><small>${i < 2 ? `특성 ${i + 1}` : '완전 히든'}</small><b>${i < 2 ? '?' : '???'}</b><p>${i < 2 ? `${K.rare * 100}%로 레어` : `${K.hid * 100}%로 열림`}</p></div>`; };
    box.innerHTML = `<div class="gw-head"><h3><b>${m.again ? '다시 ' : ''}현현</b></h3><span>${m.again ? '새 특성을 받아 온 뒤 고릅니다' : `모든 능력 +${pct}% · ${Sc().has(c) ? '두루마리에서 걸어 나옵니다' : '카드를 깨고 나옵니다'}`}</span></div>
    <div class="gw-slots">${[0, 1, 2].map(slot).join('')}</div>
    <div class="gw-seal"><span>현현 인장</span><i>${Array.from({ length: S }, (_, i) => `<u class="${i < m.seals ? 'on' : ''}">印</u>`).join('')}</i><b>${m.seals} / ${S}</b></div>${m.again ? `<div class="gw-frag"><span>기록 조각</span><i><u style="width:${Math.min(100, m.frag / K.refrag * 100)}%"></u></i><b>${m.frag} / ${K.refrag}</b></div>` : ''}
    <button class="gw-go ${pend || m.ok ? '' : 'want'}" data-g="man">${pend ? '<b>새 특성 고르기</b>' : m.ok ? `<b>${m.again ? '다시 현현' : '현현'}</b>` : `<b>${m.seals < S ? '인장 모으러 가기' : '조각 모으러 가기'}</b><span><i>${m.seals < S ? '보스를 이기면 한 주에 하나 받습니다' : `${K.region(m.region)} 던전에서 모읍니다`}</i></span>`}</button>`;
    box.querySelector('.gw-go').onclick = () => pend ? K.showResult(c, { roll: pend, again: true }) : m.ok ? doManifest(c) : (shut(), K.route('map'));
  }
  /* 카드 테두리 안에 갇혔던 그림에 금이 가고, 조각이 흩어지면 카드 밖의 모습이 드러난다 */
  const CRACK = [[0, 0], [38, 0], [100, 0], [0, 34], [46, 40], [100, 30], [0, 70], [54, 66], [100, 74], [0, 100], [44, 100], [100, 100]], TRI = [[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [3, 4, 7], [3, 7, 6], [4, 5, 8], [4, 8, 7], [6, 7, 10], [6, 10, 9], [7, 8, 11], [7, 11, 10]];
  /* 현현 음악: 모든 현현이 같은 곡. 설정의 사운드를 따르고, 설정 화면의 '보기'는 들으려고 누른 것이라 항상 튼다 */
  let au = null;
  const hush = () => au?.pause(), sing = loud => { if (!loud && !K.state.sound) return; au ||= new Audio('./assets/manifest-v/theme.m4a'); au.currentTime = 0; au.play().catch(() => {}); };
  /* 움직이는 현현 영상이 있는 카드: 족자 속 그림이 그대로 살아나 화면 가득 번진다. 영상 첫 장면 = 카드 그림 */
  const HASVID = { c091: './assets/manifest-v/c091.mp4' };
  async function stepOutVideo(c, pre) {
    at.busy = true; const col = rgb(c), s = sc(); el.classList.add('rite', 'out-of'); buzz(20);
    const ready = fetch(HASVID[c.id]).then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(b => new Promise((res, rej) => {
      const v = document.createElement('video'); v.className = 'gw-vid'; v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.onloadeddata = () => res(v); v.onerror = rej; v.src = URL.createObjectURL(b); v.load(); })).catch(() => null);
    await wait(500); fx.gather(col, 70); await wait(700); const v = await ready;
    if (!v) { at.busy = false; return stepOut(c, pre, true); }
    const h = el.getBoundingClientRect(), p = s.querySelector('.sc-pic').getBoundingClientRect();
    const put = (x, y, w, ht) => Object.assign(v.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: ht + 'px' });
    const k = el.offsetWidth / h.width || 1; put((p.left - h.left) * k, (p.top - h.top) * k, p.width * k, p.height * k); el.append(v); v.getBoundingClientRect();
    v.classList.add('on'); buzz([15, 120, 15]); await wait(700);
    const over = new Promise(res => { const end = () => res(); v.onended = end; v.ontimeupdate = () => { if (v.currentTime >= v.duration - .06) end(); }; setTimeout(end, (v.duration + 4) * 1000); });
    v.play().catch(() => {}); await wait(700); v.classList.add('full'); put(0, 0, el.offsetWidth, el.offsetHeight); buzz([20, 60, 90]); el.classList.add('walked', 'world');
    await over;
    if (!pre) K.unlock(c);
    const e = document.createElement('div'); e.className = 'gw-done vid'; e.innerHTML = `<h2>${c.name.replace(/\(.*?\)/g, '')}</h2><small>7성 현현</small><div><button type="button" data-a="again">다시 보기</button> <button type="button" data-a="out">돌아가기</button></div>`; el.append(e);
    await new Promise(r => e.onclick = ev => { const a = ev.target.dataset.a; if (a === 'out') r(); else if (a === 'again') { v.currentTime = 0; v.play().catch(() => {}); sing(at.loud); } });
    hush(); e.remove(); URL.revokeObjectURL(v.src); v.remove(); Sc().free(); el.querySelector('.gw-art').innerHTML = `<img src="${c.img}" alt="${c.name}">`; el.className = 'open evolve seen';
    if (!pre) { at.busy = false; return; } shut(); const b = at.back; at.back = null; at.pre = false; b ? b() : K.route('cards');
  }
  /* 먹이 번지며 그림이 비고, 그 먹이 사람의 그림자로 모여 족자 앞으로 걸어 나온다 */
  async function stepOut(c, pre, flat) {
    if (!flat) sing(at.loud);
    if (!flat && HASVID[c.id]) return stepOutVideo(c, pre);
    at.busy = true; const col = rgb(c), s = sc(), m = window.HY_SCROLL.cut(c.id); el.classList.add('rite', 'out-of'); buzz(20); await wait(700); fx.gather(col, 70); await wait(600);
    const f = document.createElement('div'); f.className = 'gw-step'; f.style.setProperty('--m', `url("${new URL(m, document.baseURI)}")`); f.innerHTML = `<i></i><img src="${c.img}" alt="">`; el.append(f); await f.lastChild.decode?.().catch(() => {});
    const d = Sc().drain(s, c, 2100); await wait(900); f.classList.add('ink'); buzz([15, 120, 15, 120, 15]); await d; await wait(150);
    f.classList.add('walk'); el.classList.add('walked'); buzz([20, 60, 90]); await wait(900); fx.burst(col, 120, .5); await wait(900); el.classList.add('world'); await wait(1500);
    el.querySelector('.gw-art').innerHTML = `<img src="${c.img}" alt="${c.name}">`; Sc().free(); el.className = 'open evolve seen'; await wait(60); f.remove(); if (!pre) { K.unlock(c); at.busy = false; return; }
    const e = document.createElement('div'); e.className = 'gw-done'; e.innerHTML = `<h2>${c.name.replace(/\(.*?\)/g, '')}</h2><small>7성 현현</small><p>${K.final(c) ? '두루마리에서 걸어 나온 모습입니다' : '7성이 되면 이 모습으로 함께 걷습니다'}</p><i>눌러서 돌아가기</i>`; el.append(e); await new Promise(r => e.onclick = r); e.remove(); shut(); const b = at.back; at.back = null; at.pre = false; b ? b() : K.route('cards');
  }
  /* 미리보기: 재료도 상태도 건드리지 않고 장면만 보여 준다 */
  async function preview(id, back, loud) { ready(); const c = K.cards.find(x => x.id === id); if (!c) return; at = { id, tab: 'evolve', pick: 0, back, busy: true, pre: true, loud }; frame(c); el.className += ' rite'; await wait(60); await stepOut(c, true); }
  async function doManifest(c) {
    if (at.busy) return; if (sc()) return stepOut(c); sing(); at.busy = true; const col = rgb(c), fig = window.hyCompanion3D?.[c.id]; el.classList.add('rite', 'man'); await wait(300);
    const s = document.createElement('div'); s.className = 'gw-card'; s.innerHTML = `<div class="whole"><img src="${c.img}" alt=""></div>` + TRI.map(t => { const x = (t.reduce((n, i) => n + CRACK[i][0], 0) / 3 - 50), y = (t.reduce((n, i) => n + CRACK[i][1], 0) / 3 - 50); return `<div style="clip-path:polygon(${t.map(i => CRACK[i].map(v => v + '%').join(' ')).join(',')});--x:${(x * 7).toFixed(0)}px;--y:${(y * 7).toFixed(0)}px;--r:${(x * 1.6).toFixed(0)}deg;transform-origin:${x + 50}% ${y + 50}%"><img src="${c.img}" alt=""></div>`; }).join('') + `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${TRI.map(t => `<path pathLength="1" d="M${t.map(i => CRACK[i].join(' ')).join('L')}Z"/>`).join('')}</svg>`;
    el.append(s); await wait(1000); fx.gather(col, 120); await wait(700); s.classList.add('crack'); buzz([15, 90, 15, 90, 40]); await wait(1250);
    flash(); fx.burst(col, 170, .45); buzz(90); s.classList.add('break'); el.classList.add('out'); if (fig) { const f = document.createElement('img'); f.className = 'gw-fig'; f.src = fig; f.alt = ''; el.append(f); }
    await wait(2100); s.remove(); el.className = 'open evolve seen'; K.unlock(c); at.busy = false;
  }

  const shut = () => { hush(); el?.classList.remove('open'); at.busy = false; };
  async function close() { if (at.busy) return; at.busy = true; const s = el.querySelector('.gw-sheet'); s.style.transform = ''; el.classList.add('drop'); await wait(260); el.classList.remove('drop'); shut(); const b = at.back; at.back = null; b ? b() : K.route('cards'); }
  function ready() { K = window.hyGrowKit; if (!el) { el = document.createElement('div'); el.id = 'cardGrowLayer'; document.getElementById('game').append(el); } }
  function open(id, tab = 'enhance', back) { K = window.hyGrowKit; const c = K.cards.find(x => x.id === id); if (!c || !K.owned(c)) return; if (!el) { el = document.createElement('div'); el.id = 'cardGrowLayer'; document.getElementById('game').append(el); } const u = upOf(c); at = { id, tab, pick: G.offerings.reduce((n, o, i) => have(o.id) > 0 && u[o.stat] < G.each && n < 0 ? i : n, -1), back, busy: false }; if (at.pick < 0) at.pick = 0; frame(c); paint(); el.classList.add('lift'); }
  window.hyGrow = { open, preview, close: shut, refresh() { if (el?.classList.contains('open') && !at.busy) { el.querySelector('.gw-fig')?.remove(); paint(); } }, state: () => ({ ...at }) };
})();
