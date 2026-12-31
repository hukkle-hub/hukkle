/* 장단 받기: 카드를 내면 방울 둘레의 고리가 조여든다. 방울에 닿는 순간 누르면 신명이 찬다.
   신명이 가득 차면 다섯 카드가 함께 나서는 합굿을 할 수 있다. 놓쳐도 벌은 없다.
   바꿔 끼울 값은 HY_JANGDAN 에만 있다. */
window.HY_JANGDAN = {
  regions: ['yeoja'],                       // 장단을 받는 보스. 다른 지역도 넣으면 그곳에서도 열린다
  ms: 900, strongMs: 680,                   // 고리가 닿기까지. 강수일 때는 빠르다
  perfect: .085, good: .20,                 // 닿는 순간에서 벗어나도 되는 폭 (고리 시간의 비율)
  gain: { perfect: 25, good: 12, miss: 0 }, // 신명
  deal: { perfect: 1.10, good: 1.05 },      // 이긴 합의 피해
  take: { perfect: .72, good: .86 },        // 밀렸을 때 받는 피해
  together: .8,                             // 합굿 한 번의 피해 (매듭 한 겹의 비율)
  words: { perfect: '얼쑤', good: '좋다', miss: '' }, name: '합굿', gauge: '신명', hint: '고리가 방울에 닿을 때 화면을 누르세요'
};
(() => {
  'use strict';
  const C = window.HY_JANGDAN, TAU = Math.PI * 2, wait = ms => new Promise(r => setTimeout(r, ms));
  class Jangdan {
    constructor(battle) { this.b = battle; this.value = 0; }
    get on() { return !!(this.b.running && this.b.tall && !this.b.reduced && C.regions.includes(this.b.region)); }
    mount() {
      this.free(); this.value = 0; this.log = []; if (!this.on) return; const e = this.el = document.createElement('button'); e.type = 'button'; e.className = 'jd-gauge'; e.innerHTML = `<i><u></u></i><b>${C.gauge}</b>`; e.setAttribute('aria-label', `${C.gauge} 0%`); e.disabled = true;
      e.onclick = () => { if (this.value >= 100 && !this.playing) this.onfull?.(); }; this.b.root.append(e); this.b.game.classList.add('cb-jangdan'); this.show();
    }
    free() { this.el?.remove(); this.el = null; this.end?.('none'); this.cv?.remove(); this.cv = null; this.b.game.classList.remove('cb-jangdan'); }
    show() { const e = this.el; if (!e) return; const v = Math.min(100, this.value), full = v >= 100; e.style.setProperty('--v', v / 100); e.classList.toggle('full', full); e.disabled = !full || !!this.lock; e.querySelector('b').textContent = full ? C.name : C.gauge; e.setAttribute('aria-label', full ? `${C.name} 시작` : `${C.gauge} ${v}%`); }
    busy(v) { this.lock = v; this.show(); }
    /* 방울의 자리: 아인의 손 */
    bell() { const s = this.b.query('.cb-side').getBoundingClientRect(), o = this.b.board.getBoundingClientRect(); const h = this.b.hand(); return [s.left - o.left + s.width * h[0], s.top - o.top + s.height * h[1]]; }
    /* 고리가 조여드는 동안 한 번의 누름을 기다린다 → perfect · good · miss */
    listen(strong) {
      if (!this.on) return Promise.resolve(null);
      return new Promise(done => {
        const board = this.b.board, d = Math.min(2, devicePixelRatio || 1), W = board.clientWidth, H = board.clientHeight, cv = this.cv = document.createElement('canvas'); cv.className = 'jd-ring'; cv.width = W * d; cv.height = H * d; board.append(cv); const x = cv.getContext('2d'), ms = strong ? C.strongMs : C.ms, t0 = performance.now(), R0 = Math.min(W, 560) * .40, R1 = Math.min(W, 560) * .105; let hit = null, at = 0, over = false; this.p = 0; this.playing = true;
        const first = !this.seen; if (first) { const h = this.tip = document.createElement('p'); h.className = 'jd-tip'; h.textContent = C.hint; board.append(h); }
        const judge = p => { const off = Math.abs(p - 1); return off <= C.perfect ? 'perfect' : off <= C.good ? 'good' : 'miss'; };
        const finish = this.end = r => { if (over) return; over = true; this.end = null; this.playing = false; this.p = null; removeEventListener('pointerdown', tap, true); removeEventListener('keydown', key, true); cancelAnimationFrame(raf); cv.remove(); if (this.cv === cv) this.cv = null; this.tip?.remove(); this.tip = null; done(r === 'none' ? null : r); };
        const press = () => { if (hit) return; const p = (performance.now() - t0) / ms; if (p < .30) return; hit = judge(p); at = performance.now(); this.count(hit); };
        const tap = e => { if (e.target.closest?.('.cb-controls')) return; e.preventDefault(); e.stopPropagation(); press(); }, key = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); press(); } };
        addEventListener('pointerdown', tap, true); addEventListener('keydown', key, true); let raf = 0;
        /* 붓으로 그은 듯한 고리: 굵기가 조금씩 다르고 끝이 흐리다 */
        const ring = (cx, cy, r, w, a, rot) => { for (let i = 0; i < 40; i++) { const s = i / 40 * TAU + rot, k = .55 + .45 * Math.sin(s * 1.5 + rot * 2); x.globalAlpha = a * (.45 + .55 * k); x.lineWidth = Math.max(.6, w * k); x.beginPath(); x.arc(cx, cy, r, s, s + TAU / 40 + .02); x.stroke(); } };
        const draw = now => {
          if (over) return; raf = requestAnimationFrame(draw); const p = this.p = (now - t0) / ms, [bx, by] = this.bell(); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
          if (hit) { const q = (now - at) / 380; if (q >= 1) return finish(hit); if (hit !== 'miss') { const P = hit === 'perfect', g = x.createRadialGradient(bx, by, 0, bx, by, R1 * (2 + q * 3)); g.addColorStop(0, `rgba(255,236,190,${(P ? .75 : .4) * (1 - q)})`); g.addColorStop(1, 'rgba(255,190,90,0)'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffe9b8'; ring(bx, by, R1 * (1 + q * (P ? 2.6 : 1.5)), 5 * (1 - q), (1 - q) * .9, 1); if (P) for (let i = 0; i < 14; i++) { const s = i / 14 * TAU + i, r = R1 * (1 + q * (2 + (i % 4) * .7)); x.globalAlpha = 1 - q; x.fillStyle = ['#fff4d8', '#ff8f70', '#ffd36b', '#8fb8ff'][i % 4]; x.beginPath(); x.arc(bx + Math.cos(s) * r, by + Math.sin(s) * r - q * 14, 2.6 * (1 - q) + .5, 0, TAU); x.fill(); } } return; }
          if (p > 1 + C.good) { hit = 'miss'; at = now - 260; return; }
          const r = Math.max(R1 * .82, R0 + (R1 - R0) * p), near = Math.max(0, 1 - Math.abs(p - 1) / .3); x.strokeStyle = '#e8c078'; ring(bx, by, R1, 2.2, .55 + near * .4, 0); x.strokeStyle = strong ? '#ffb08a' : '#fff0cc'; ring(bx, by, r, 4.5 + near * 2, Math.min(1, p * 3), p * 1.4);
          const g = x.createRadialGradient(bx, by, 0, bx, by, R1 * 1.6); g.addColorStop(0, `rgba(255,214,140,${.10 + near * .35})`); g.addColorStop(1, 'rgba(255,190,90,0)'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(bx - R1 * 2, by - R1 * 2, R1 * 4, R1 * 4);
        }; raf = requestAnimationFrame(draw);
      });
    }
    count(r) {
      this.seen = true; this.log.push(r); const full = this.value >= 100; this.value = Math.min(100, this.value + (C.gain[r] || 0)); this.show(); const S = window.HYSfx;
      if (r === 'perfect') { S?.play('bell'); S?.play('rim', .8); this.b.lens?.push(1.4); } else if (r === 'good') S?.play('bell', .6);
      if (C.words[r]) { const e = document.createElement('output'), [x, y] = this.bell(); e.className = `jd-word ${r}`; e.textContent = C.words[r]; e.style.left = `${Math.min(this.b.board.clientWidth - 70, x)}px`; e.style.top = `${y - 66}px`; this.b.board.append(e); setTimeout(() => e.remove(), 900); }
      if (!full && this.value >= 100) S?.play('gong', .7);
    }
    /* 합굿: 다섯 두루마리가 아인 뒤로 펼쳐지고, 그림의 색이 차례로 보스에게 날아간다 */
    async together(cards) {
      const b = this.b; if (!this.on) { this.value = 0; return; } this.value = 0; this.playing = true; this.show(); const W = b.board.clientWidth, H = b.board.clientHeight, fx = b.query('.cb-clash'), n = cards.length, S = window.HYSfx, TI = { 당: [1, .80, .46], 물: [.50, .76, 1], 저승: [.80, .62, 1] };
      b.game.classList.add('cb-together'); const t = document.createElement('div'); t.className = 'jd-title'; t.textContent = C.name; b.board.append(t); S?.play('gong'); b.lens?.push(1.6);
      const put = (x, y, s, r) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, go = (e, k, ms, ease = 'cubic-bezier(.2,.8,.2,1)') => e.animate(k, { duration: ms, easing: ease, fill: 'forwards' }).finished.catch(() => {});
      const base = Math.min(W, 640), items = cards.map((c, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, x = W / 2 + u * base * .385, y = H * .50 + u * u * H * .055, r = u * 13, e = document.createElement('div'), roll = c.scroll; e.className = 'cb-champ' + (roll ? ' scr' : ''); e.innerHTML = roll ? `<div class="scr-open" style="--ms:420ms"><img class="p" src="${roll.pic}" alt=""><img class="m" src="${roll.mount}" alt=""></div><i style="--ms:420ms;background-image:url('${roll.half}')"></i>` : `<img src="${c.img}" alt="">`; fx.append(e); const from = document.querySelector(`#skillGrid [data-card="${c.id}"]`), p = from ? b.point(from) : { x: W / 2, y: H * .9 }; return { c, e, x, y, r, p, s: base / 640 * .62 + .06 }; });
      items.forEach((o, i) => { o.e.style.zIndex = 3 - Math.abs(i - (n - 1) / 2) | 0; go(o.e, [{ transform: put(o.p.x, o.p.y, .3, 0), opacity: 0 }, { transform: put(o.x, o.y, o.s, o.r), opacity: 1 }], 520); }); await wait(820); if (!b.running) return this.close(items, t);
      const bx = b.bossBox.x, by = H * .36, boss = b.query('.cb-bossfig');
      await Promise.all(items.map(async (o, i) => { await wait(i * 170); if (!b.running) return; const f = TI[o.c.faction] ? o.c.faction : '당', g = document.createElement('div'); g.className = 'cb-champ scr-soul'; g.innerHTML = `<img src="${o.c.scroll?.pic || o.c.img}" alt="">`; fx.append(g); o.e.animate([{ filter: 'brightness(1.7)' }, { filter: 'brightness(.75) saturate(.4)' }], { duration: 420, fill: 'forwards' }); await go(g, [{ transform: put(o.x, o.y, o.s, o.r), opacity: .95, filter: 'brightness(1.5)' }, { transform: put((o.x + bx) / 2, (o.y + by) / 2, o.s * .9, o.r / 2), opacity: .85, filter: 'brightness(1.9) blur(2px)', offset: .6 }, { transform: put(bx, by, .42, 0), opacity: 0, filter: 'brightness(3) blur(9px)' }], 360, 'cubic-bezier(.5,0,.9,.6)'); g.remove(); if (!b.running) return; b.rig?.hit(TI[f], .55 + i * .2); S?.play(i === n - 1 ? 'hit' : 'rim', .8); if (i === n - 1) { b.fxc?.drum(bx, by, f, true); b.fxc?.loosen(bx, by, f); b.lens?.hit('strike', bx, by, f, true); S?.play('gong'); } else b.fxc?.glow(bx, by, W * .5, f, 320, .35); if (!b.rig?.on) { boss.classList.remove('pulse'); void boss.offsetWidth; boss.classList.add('pulse'); } }));
      await wait(260); items.forEach(o => { o.e.classList.add('close'); go(o.e, [{ transform: put(o.x, o.y, o.s, o.r), opacity: 1 }, { transform: put(o.p.x, o.p.y, .3, 0), opacity: 0 }], 380, 'cubic-bezier(.6,0,.8,.5)'); }); await wait(400); this.close(items, t);
    }
    close(items, t) { items.forEach(o => o.e.remove()); t.remove(); this.playing = false; this.b.game.classList.remove('cb-together'); this.show(); }
  }
  window.HYJangdanPlay = Jangdan;
})();
